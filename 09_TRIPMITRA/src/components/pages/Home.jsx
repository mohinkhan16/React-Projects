
import Carousel from "react-bootstrap/Carousel";
import Button from "react-bootstrap/Button";

import Video1 from "../../assets/Video-1.mp4";
import Video2 from "../../assets/Video-2.mp4";
import Video3 from "../../assets/Video-3.mp4";

function CarouselComponent() {
  return (
    <Carousel fade interval={6000} pause={false}>

      {/* Slide 1 */}
      <Carousel.Item>
        <video
          autoPlay
          muted
          loop
          playsInline
          className="d-block w-100"
          src={Video1}
          style={{ height: "90vh", objectFit: "cover" }}
        />

        <Carousel.Caption className="top-50 translate-middle-y bottom-auto text-start">
          <h6 className="text-warning fw-bold">EXPLORE THE WORLD</h6>
          <h1 className="display-3 fw-bold">
            Your Journey Begins Here
          </h1>
          <p className="fs-5">
            Discover beautiful destinations and unforgettable experiences.
          </p>
          <Button variant="warning" size="lg" className="rounded-pill px-4">
            Explore Trips →
          </Button>
        </Carousel.Caption>
      </Carousel.Item>

      {/* Slide 2 */}
      <Carousel.Item>
        <img
          src="https://images.unsplash.com/photo-1464822759023-fed622ff2c3b?auto=format&fit=crop&w=2000&q=90"
          alt="Mountain landscape"
          className="d-block w-100"
          style={{ height: "90vh", objectFit: "cover" }}
        />

        <Carousel.Caption className="top-50 translate-middle-y bottom-auto text-start">
          <h6 className="text-warning fw-bold">MOUNTAIN ADVENTURES</h6>
          <h1 className="display-3 fw-bold">
            Find Your Mountain Escape
          </h1>
          <p className="fs-5">
            Breathe fresh air and discover breathtaking mountain views.
          </p>
          <Button variant="warning" size="lg" className="rounded-pill px-4">
            Explore Destinations →
          </Button>
        </Carousel.Caption>
      </Carousel.Item>

      {/* Slide 3 */}
      <Carousel.Item>
        <video
          autoPlay
          muted
          loop
          playsInline
          className="d-block w-100"
          src={Video2}
          style={{ height: "90vh", objectFit: "cover" }}
        />

        <Carousel.Caption className="top-50 translate-middle-y bottom-auto text-start">
          <h6 className="text-warning fw-bold">TRAVEL MORE</h6>
          <h1 className="display-3 fw-bold">
            Adventure Is Calling
          </h1>
          <p className="fs-5">
            Take the scenic route and make every moment unforgettable.
          </p>
          <Button variant="warning" size="lg" className="rounded-pill px-4">
            Start Exploring →
          </Button>
        </Carousel.Caption>
      </Carousel.Item>

      {/* Slide 4 */}
      <Carousel.Item>
        <video
          autoPlay
          muted
          loop
          playsInline
          className="d-block w-100"
          src={Video3}
          style={{ height: "90vh", objectFit: "cover" }}
        />

        <Carousel.Caption className="top-50 translate-middle-y bottom-auto text-start">
          <h6 className="text-warning fw-bold">MAKE MEMORIES</h6>
          <h1 className="display-3 fw-bold">
            Escape Into Nature
          </h1>
          <p className="fs-5">
            Explore hidden valleys and peaceful destinations.
          </p>
          <Button variant="warning" size="lg" className="rounded-pill px-4">
            Discover More →
          </Button>
        </Carousel.Caption>
      </Carousel.Item>

    </Carousel>
  );
}

export default CarouselComponent;
