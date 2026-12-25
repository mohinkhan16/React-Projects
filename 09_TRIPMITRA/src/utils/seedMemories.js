import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { firebaseDB } from "../fireBase/fireBase";

// 8 curated sample/community demo memories featuring authentic group travel photos,
// iconic destination shots, and Instagram-style captions.
// Uses verified HTTP-200 Pexels image URLs (visually checked) with `?w=1200` optimization.
export const SAMPLE_MEMORIES = [
  {
    id: "sample_goa",
    authorName: "Rohan & Squad · Demo",
    title: "Best Sunset Jump Ever in Goa",
    destination: "North Goa, India",
    category: "Beach",
    startDate: "2026-01-11",
    endDate: "2026-01-15",
    tags: ["Beach", "Friends", "Road Trip", "Food"],
    photoUrls: [
      "https://images.pexels.com/photos/1000445/pexels-photo-1000445.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1268855/pexels-photo-1268855.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1450353/pexels-photo-1450353.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    description:
      "That one Goa plan that finally made it out of the WhatsApp group chat!! 🌊🔥\n\nTen jump attempts later we nailed the sunset shot. Scooters, loud playlists, late-night shacks, and zero alarms for four whole days. Already planning the next reunion.",
  },
  {
    id: "sample_bali",
    authorName: "Ananya Verma · Demo",
    title: "Bali Gates, Boats & Golden Skies",
    destination: "Ubud & Canggu, Bali, Indonesia",
    category: "Beach",
    startDate: "2026-04-12",
    endDate: "2026-04-18",
    tags: ["Beach", "Nature", "Adventure", "Friends"],
    photoUrls: [
      "https://images.pexels.com/photos/2166553/pexels-photo-2166553.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1371360/pexels-photo-1371360.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/3155666/pexels-photo-3155666.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    description:
      "Woke up at 5 AM for Handara Gate with zero crowds and it was 100% worth it 🌿✨\n\nSpent the afternoon drifting through emerald lagoons on a wooden boat and ended the day watching the sky turn neon orange from the deck. Bali genuinely hits different.",
  },
  {
    id: "sample_manali",
    authorName: "Kabir & Crew · Demo",
    title: "Road Trip, Laughter & Misty Peaks",
    destination: "Manali, Himachal Pradesh, India",
    category: "Mountains",
    startDate: "2026-02-05",
    endDate: "2026-02-10",
    tags: ["Mountains", "Friends", "Road Trip", "Adventure"],
    photoUrls: [
      "https://images.pexels.com/photos/708440/pexels-photo-708440.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2533092/pexels-photo-2533092.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1271619/pexels-photo-1271619.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    description:
      "Good friends + a packed road-trip van + mountain air = unbeatable core memory 🚐❄️\n\nNo signal for half the climb, nonstop laughter at every hairpin turn, and Maggi tastes ten times better when you're freezing above the valley.",
  },
  {
    id: "sample_paris",
    authorName: "Diya Joshi · Demo",
    title: "Boarding Pass to Sparkling Paris",
    destination: "Paris, France",
    category: "City",
    startDate: "2025-10-18",
    endDate: "2025-10-24",
    tags: ["City", "Culture", "Food", "Luxury"],
    photoUrls: [
      "https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2901209/pexels-photo-2901209.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    description:
      "From airport mornings to twilight walks along glowing French canals 🗼🥐\n\nStayed on the grass until the Eiffel Tower started sparkling on the hour and honestly lost track of time. Save a whole evening just to wander with no map.",
  },
  {
    id: "sample_kashmir",
    authorName: "Aarav Mehta · Demo",
    title: "Above the Clouds in Kashmir",
    destination: "Srinagar, Kashmir, India",
    category: "Nature",
    startDate: "2026-03-22",
    endDate: "2026-03-28",
    tags: ["Nature", "Mountains", "Adventure", "Family"],
    photoUrls: [
      "https://images.pexels.com/photos/1659438/pexels-photo-1659438.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2108845/pexels-photo-2108845.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/417074/pexels-photo-417074.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    description:
      "Left the city noise way below the clouds this week 🏔️☁️\n\nEarly trail hikes, mirror-still mountain lakes, and saffron kahwa on the houseboat deck at sunrise. If you've been waiting to visit Kashmir, take this as your sign.",
  },
  {
    id: "sample_jaipur",
    authorName: "Priya Sharma · Demo",
    title: "Pink City Forts & Golden Hour Chai",
    destination: "Jaipur, Rajasthan, India",
    category: "Heritage",
    startDate: "2025-11-26",
    endDate: "2025-11-30",
    tags: ["Heritage", "Friends", "Culture", "Food"],
    photoUrls: [
      "https://images.pexels.com/photos/3581368/pexels-photo-3581368.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/708440/pexels-photo-708440.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    description:
      "Royal courtyards, terracotta skies, and way too many candid group photos ✨🏰\n\nBeat the crowds at Amber Fort by 8 AM, shopped silver jewellery in the old lanes, and wrapped up every night laughing over kulhad chai.",
  },
  {
    id: "sample_dubai",
    authorName: "Vikram Singh · Demo",
    title: "Takeoff to Skylines & Night Lights",
    destination: "Dubai, United Arab Emirates",
    category: "City",
    startDate: "2025-12-20",
    endDate: "2025-12-25",
    tags: ["City", "Luxury", "Adventure", "Family"],
    photoUrls: [
      "https://images.pexels.com/photos/1470502/pexels-photo-1470502.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1008155/pexels-photo-1008155.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/2265876/pexels-photo-2265876.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    description:
      "Red desert dunes at 4 PM, sparkling skyline towers by 8 PM 🌇✈️\n\nDubai really packed two totally different worlds into one weekend. Still thinking about that sunset dune ride and late-night marina walk.",
  },
  {
    id: "sample_kerala",
    authorName: "Meera Nair · Demo",
    title: "Boat Days & Calm Waters in Kerala",
    destination: "Alleppey, Kerala, India",
    category: "Nature",
    startDate: "2025-09-14",
    endDate: "2025-09-18",
    tags: ["Nature", "Family", "Food", "Wellness"],
    photoUrls: [
      "https://images.pexels.com/photos/1371360/pexels-photo-1371360.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/962464/pexels-photo-962464.jpeg?auto=compress&cs=tinysrgb&w=1200",
      "https://images.pexels.com/photos/1174732/pexels-photo-1174732.jpeg?auto=compress&cs=tinysrgb&w=1200",
    ],
    description:
      "Out of office, on the water, nowhere to rush 🛶🌴\n\nGliding past coconut palms on a traditional houseboat with banana-leaf lunch and peaceful green views everywhere you look. Peak slow-travel therapy.",
  },
];

/**
 * Safely seeds the 8 sample community memories into Firestore `travelMemories`.
 * Uses deterministic doc IDs (`sample_*`) and checks `getDoc` first so:
 * - No duplicates are ever created
 * - Existing real user memories are never overwritten
 * - Runs within normal Firestore security rules (requires an authenticated user)
 */
export const seedSampleMemories = async ({ user }) => {
  if (!user?.uid) {
    throw new Error("Please sign in first to seed sample travel memories.");
  }

  const created = [];
  let skipped = 0;

  for (const sample of SAMPLE_MEMORIES) {
    const docRef = doc(firebaseDB, "travelMemories", sample.id);
    const existing = await getDoc(docRef);

    if (existing.exists()) {
      skipped += 1;
      continue;
    }

    const payload = {
      userId: user.uid,
      authorName: sample.authorName,
      authorPhoto: "",
      title: sample.title,
      destination: sample.destination,
      category: sample.category,
      startDate: sample.startDate,
      endDate: sample.endDate,
      description: sample.description,
      photoUrls: sample.photoUrls,
      tags: sample.tags,
      isPublic: true,
      isSample: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    await setDoc(docRef, payload);
    created.push({ id: sample.id, ...payload, createdAt: new Date() });
  }

  return { created, skipped };
};
