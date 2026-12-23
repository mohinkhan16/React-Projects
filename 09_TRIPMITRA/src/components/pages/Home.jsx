import Carousel from "react-bootstrap/Carousel";
import Button from "react-bootstrap/Button";

const SLIDES = [
  {
    type: "video",
    src: "https://www.pexels.com/download/video/33804118/",
    tag: "EXPLORE THE WORLD",
    title: "Your Journey Begins Here",
    desc: "Discover beautiful destinations and unforgettable experiences.",
    cta: "Explore Trips →",
  },
  {
    type: "image",
    src: "https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=90",
    alt: "Mountain landscape",
    tag: "MOUNTAIN ADVENTURES",
    title: "Find Your Mountain Escape",
    desc: "Breathe fresh air and discover breathtaking mountain views.",
    cta: "Explore Destinations →",
  },
  {
    type: "video",
    src: "https://www.pexels.com/download/video/5566133/",
    tag: "TRAVEL MORE",
    title: "Adventure Is Calling",
    desc: "Take the scenic route and make every moment unforgettable.",
    cta: "Start Exploring →",
  },
  {
    type: "video",
    src: "https://www.pexels.com/download/video/9432066/",
    tag: "MAKE MEMORIES",
    title: "Escape Into Nature",
    desc: "Explore hidden valleys and peaceful destinations.",
    cta: "Discover More →",
  },
];

function CarouselComponent() {
  return (
    <Carousel fade interval={6000} pause={false}>
      {SLIDES.map((slide, idx) => (
        <Carousel.Item key={idx}>
          {slide.type === "video" ? (
            <video
              autoPlay
              muted
              loop
              playsInline
              className="d-block w-100"
              src={slide.src}
              style={{ height: "90vh", objectFit: "cover" }}
            />
          ) : (
            <img
              src={slide.src}
              alt={slide.alt}
              className="d-block w-100"
              style={{ height: "90vh", objectFit: "cover" }}
            />
          )}

          <Carousel.Caption className="top-50 translate-middle-y bottom-auto text-start">
            <h6 className="text-warning fw-bold">{slide.tag}</h6>
            <h1 className="display-3 fw-bold">{slide.title}</h1>
            <p className="fs-5">{slide.desc}</p>
            <Button variant="warning" size="lg" className="rounded-pill px-4">
              {slide.cta}
            </Button>
          </Carousel.Caption>
        </Carousel.Item>
      ))}
    </Carousel>
  );
}

export default CarouselComponent;
