import { useEffect, useState } from "react";
import { Container } from "react-bootstrap";

const places = ["SPITI", "GOA", "JAIPUR", "MANALI", "BALI", "PARIS"];
const size = 6;
const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const Loading = () => {
  const [index, setIndex] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setTick((t) => {
        if (t >= 22) {
          setIndex((i) => (i + 1) % places.length);
          return 0;
        }
        return t + 1;
      });
    }, 80);
    return () => clearInterval(timer);
  }, []);

  const word = places[index].padEnd(size, " ").split("");

  return (
    <Container
      fluid
      role="status"
      aria-label="Loading"
      className="min-vh-100 d-flex flex-column justify-content-center align-items-center text-white"
      style={{ background: "linear-gradient(135deg, #0f172a 0%, #134e4a 100%)" }}
    >
      <style>{`
        @keyframes flip { from { transform: rotateX(90deg); } to { transform: rotateX(0); } }
        @keyframes fly { from { left: 0; } to { left: calc(100% - 2rem); } }
        .flap { animation: flip .12s ease-out; }
        .plane { animation: fly 2s ease-in-out infinite alternate; }
        @media (prefers-reduced-motion: reduce) { .flap, .plane { animation: none; } }
      `}</style>

      <div className="mb-3 text-uppercase small fw-semibold" style={{ letterSpacing: "0.14em", color: "#99f6e4" }}>
        Now boarding for
      </div>

      <div className="d-flex gap-2" aria-hidden="true">
        {word.map((char, i) => {
          const settled = tick > i * 2 + 4;
          const shown = settled ? char : letters[(tick * 3 + i * 7) % 26];
          return (
            <div
              key={i}
              className="position-relative rounded-3 d-flex justify-content-center align-items-center fw-bold fs-1 font-monospace shadow"
              style={{
                width: "13vw",
                maxWidth: 64,
                height: 84,
                backgroundColor: "#0f172a",
                border: "1px solid rgba(94,234,212,0.28)",
                color: "#2dd4bf",
              }}
            >
              <span key={shown} className="flap">
                {shown}
              </span>
              <div
                className="position-absolute start-0 end-0 top-50"
                style={{ height: 2, backgroundColor: "rgba(15,23,42,0.9)" }}
              />
            </div>
          );
        })}
      </div>

      <div
        className="position-relative mt-5 w-75"
        style={{ maxWidth: 420, height: 40 }}
      >
        <div
          className="position-absolute w-100 top-50"
          style={{ borderTop: "2px dashed #14b8a6" }}
        />
        <span className="plane position-absolute fs-3" style={{ color: "#5eead4" }}>
          ✈
        </span>
      </div>

      <div className="mt-2 small opacity-75">Packing your TripMitra experience...</div>
    </Container>
  );
};

export default Loading;
