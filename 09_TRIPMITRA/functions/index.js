/* eslint-disable */
/**
 * TripMitra Trusted Backend Blueprint (Firebase Cloud Functions v2 + Express)
 *
 * REQUIRED SERVER-SIDE SECRETS (NEVER place in frontend .env):
 *   firebase functions:secrets:set RAZORPAY_KEY_ID
 *   firebase functions:secrets:set RAZORPAY_KEY_SECRET
 *   firebase functions:secrets:set AI_API_KEY
 *   firebase functions:secrets:set EMAIL_API_KEY
 *
 * After deploying:
 *   Copy your function URL into the frontend `.env` as VITE_API_BASE_URL
 *   and add <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
 *   to index.html when going live with Razorpay.
 */

const crypto = require("crypto");
const express = require("express");
const cors = require("cors");
const admin = require("firebase-admin");
const { onRequest } = require("firebase-functions/v2/https");
const Razorpay = require("razorpay");

admin.initializeApp();
const db = admin.firestore();

const app = express();
app.use(cors({ origin: true }));
app.use(express.json());

// Middleware: verify Firebase Auth ID Token
async function verifyAuth(req, res, next) {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer (.+)$/);
  if (!match) {
    return res.status(401).json({ error: "Missing Authorization Bearer token." });
  }
  try {
    req.user = await admin.auth().verifyIdToken(match[1]);
    return next();
  } catch {
    return res.status(401).json({ error: "Invalid or expired auth token." });
  }
}

// 1. Secure Razorpay Order Creation (recomputes price strictly from Firestore)
app.post("/api/payments/create-order", verifyAuth, async (req, res) => {
  try {
    const { bookingId } = req.body;
    if (!bookingId) return res.status(400).json({ error: "bookingId is required." });

    const bookingRef = db.collection("bookings").doc(bookingId);
    const snap = await bookingRef.get();
    if (!snap.exists) return res.status(404).json({ error: "Booking not found." });

    const booking = snap.data();
    if (booking.userId !== req.user.uid) {
      return res.status(403).json({ error: "Forbidden." });
    }
    if (booking.paymentStatus === "paid") {
      return res.status(409).json({ error: "Booking is already paid." });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(503).json({ error: "Razorpay keys are not configured on backend." });
    }

    // Validate amount from authoritative trip doc when available
    let unitPrice = Number(booking.price);
    const tripSnap = await db.collection("trips").doc(String(booking.tripId)).get();
    if (tripSnap.exists && tripSnap.data().price) {
      unitPrice = Number(tripSnap.data().price);
    }
    const verifiedTotalInr = unitPrice * Number(booking.members || 1);
    const amountPaise = Math.round(verifiedTotalInr * 100);

    const razorpay = new Razorpay({ key_id: keyId, key_secret: keySecret });
    const order = await razorpay.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: `tm_${bookingId.slice(0, 16)}`,
      notes: { bookingId, userId: req.user.uid },
    });

    await bookingRef.update({
      razorpayOrderId: order.id,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });

    return res.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId, // Public key ID only
    });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Order creation failed." });
  }
});

// 2. Secure Razorpay Signature Verification (HMAC-SHA256)
app.post("/api/payments/verify", verifyAuth, async (req, res) => {
  try {
    const {
      bookingId,
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(503).json({ error: "Razorpay secret not configured." });
    }

    const expected = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expected !== razorpay_signature) {
      return res.status(400).json({ error: "Invalid payment signature." });
    }

    const bookingRef = db.collection("bookings").doc(bookingId);
    await db.runTransaction(async (tx) => {
      const snap = await tx.get(bookingRef);
      if (!snap.exists) throw new Error("Booking not found.");
      const data = snap.data();
      if (data.userId !== req.user.uid) throw new Error("Forbidden.");
      if (data.paymentStatus === "paid") return; // Prevent duplicate processing

      tx.update(bookingRef, {
        paymentStatus: "paid",
        status: "Confirmed",
        paymentId: razorpay_payment_id,
        razorpayOrderId: razorpay_order_id,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
      });

      tx.set(db.collection("transactions").doc(razorpay_payment_id), {
        bookingId,
        userId: req.user.uid,
        orderId: razorpay_order_id,
        paymentId: razorpay_payment_id,
        amount: Number(data.totalPrice),
        currency: "INR",
        status: "verified",
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
      });
    });

    return res.json({ verified: true });
  } catch (err) {
    return res.status(500).json({ error: err.message || "Verification failed." });
  }
});

// 3. Secure AI Travel Assistant Proxy (Gemini API key stored server-side only)
app.post("/api/assistant/plan", async (req, res) => {
  const apiKey = process.env.AI_API_KEY;
  if (!apiKey) {
    return res.status(503).json({ error: "AI_API_KEY is not configured on backend." });
  }
  try {
    const { prompt, budget, durationDays, category } = req.body;
    const response = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                {
                  text: `You are TripMitra's helpful travel planner. Budget: ₹${budget}/person, Duration: ${durationDays} days, Region: ${category}. User request: ${prompt}. Provide a concise, practical itinerary suggestion.`,
                },
              ],
            },
          ],
        }),
      }
    );
    const data = await response.json();
    const reply =
      data?.candidates?.[0]?.content?.parts?.[0]?.text ||
      "Unable to generate a response right now.";
    return res.json({ reply });
  } catch (err) {
    return res.status(500).json({ error: err.message || "AI request failed." });
  }
});

// 4. Secure Notification Email Dispatch Endpoint
app.post("/api/notifications/send", async (req, res) => {
  if (!process.env.EMAIL_API_KEY) {
    return res.status(503).json({ error: "EMAIL_API_KEY is not configured on backend." });
  }
  // Connect your chosen email provider SDK (Resend / SendGrid / Nodemailer SMTP) here
  return res.status(501).json({
    error: "Configure your preferred email provider SDK inside functions/index.js.",
  });
});

exports.api = onRequest({ region: "asia-south1" }, app);
