import React, { useEffect, useState } from "react";
import { Container } from "react-bootstrap";

const places = ["SPITI", "HAMPI", "JAIPUR", "MANALI", "AGRA", "GOA"];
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
      style={{ backgroundColor: "#12343b" }}
    >
      <style>{`
        @keyframes flip { from { transform: rotateX(90deg); } to { transform: rotateX(0); } }
        @keyframes fly { from { left: 0; } to { left: calc(100% - 2rem); } }
        .flap { animation: flip .12s ease-out; }
        .plane { animation: fly 2s ease-in-out infinite alternate; }
        @media (prefers-reduced-motion: reduce) { .flap, .plane { animation: none; } }
      `}</style>

      <div className="mb-3 opacity-75">Now boarding for</div>

      <div className="d-flex gap-2" aria-hidden="true">
        {word.map((char, i) => {
          const settled = tick > i * 2 + 4;
          const shown = settled ? char : letters[(tick * 3 + i * 7) % 26];
          return (
            <div
              key={i}
              className="position-relative bg-black rounded-2 d-flex justify-content-center align-items-center fw-bold fs-1 font-monospace"
              style={{ width: "13vw", maxWidth: 64, height: 84, color: "#f2a93b" }}
            >
              <span key={shown} className="flap">
                {shown}
              </span>
              <div
                className="position-absolute start-0 end-0 top-50"
                style={{ height: 2, backgroundColor: "#12343b" }}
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
          style={{ borderTop: "2px dashed #f2a93b" }}
        />
        <span className="plane position-absolute fs-3">✈</span>
      </div>

      <div className="mt-2 small opacity-75">Packing your trips...</div>
    </Container>
  );
};

export default Loading;