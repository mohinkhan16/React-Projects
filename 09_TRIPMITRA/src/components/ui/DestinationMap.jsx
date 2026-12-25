import { Card, Badge, Button, Stack } from "react-bootstrap";

const DestinationMap = ({ trip }) => {
  const coords = trip?.coordinates;
  const lat = Number(coords?.lat);
  const lng = Number(coords?.lng);
  const hasCoords = Number.isFinite(lat) && Number.isFinite(lng);

  const delta = 0.08;
  const bbox = hasCoords
    ? `${lng - delta}%2C${lat - delta}%2C${lng + delta}%2C${lat + delta}`
    : "";

  const osmEmbedUrl = hasCoords
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${bbox}&layer=mapnik&marker=${lat}%2C${lng}`
    : "";

  const googleDirectionsUrl = hasCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`
    : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
        trip?.destination || ""
      )}`;

  const osmViewUrl = hasCoords
    ? `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=12/${lat}/${lng}`
    : `https://www.openstreetmap.org/search?query=${encodeURIComponent(
        trip?.destination || ""
      )}`;

  return (
    <div className="d-grid gap-4">
      <Card className="border-0 shadow-sm rounded-4 overflow-hidden">
        {hasCoords ? (
          <iframe
            title={`Map of ${trip.destination}`}
            src={osmEmbedUrl}
            style={{ width: "100%", height: "340px", border: 0 }}
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
          />
        ) : (
          <div className="p-5 text-center text-secondary bg-light">
            Map coordinates are not available for this destination yet.
          </div>
        )}

        <Card.Body className="p-4">
          <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3">
            <div>
              <h5 className="fw-bold mb-1" style={{ color: "var(--tm-ink)" }}>
                📍 {trip.destination}
              </h5>
              {hasCoords && (
                <small className="text-secondary">
                  Coordinates: {lat.toFixed(4)}° N, {lng.toFixed(4)}° E
                </small>
              )}
            </div>

            <div className="d-flex flex-wrap gap-2">
              <Button
                as="a"
                href={googleDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="tm-btn-accent border-0 rounded-pill px-4"
                size="sm"
              >
                Get Directions ↗
              </Button>
              <Button
                as="a"
                href={osmViewUrl}
                target="_blank"
                rel="noopener noreferrer"
                variant="outline-dark"
                className="rounded-pill px-3"
                size="sm"
              >
                Open Map
              </Button>
            </div>
          </div>
        </Card.Body>
      </Card>

      {trip.nearbyAttractions?.length > 0 && (
        <Card className="border-0 shadow-sm rounded-4 p-4">
          <h6 className="fw-bold mb-3" style={{ color: "var(--tm-ink)" }}>
            Nearby Attractions &amp; Landmarks
          </h6>
          <Stack direction="horizontal" gap={2} className="flex-wrap">
            {trip.nearbyAttractions.map((place) => (
              <Badge
                key={place}
                bg="light"
                text="dark"
                className="border rounded-pill px-3 py-2 fw-normal fs-6"
              >
                🗺 {place}
              </Badge>
            ))}
          </Stack>
        </Card>
      )}
    </div>
  );
};

export default DestinationMap;
