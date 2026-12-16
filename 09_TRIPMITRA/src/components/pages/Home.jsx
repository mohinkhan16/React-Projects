import Carousel from "react-bootstrap/Carousel";

function CarouselComponent() {
  return (
    <Carousel fade interval={5000}>
      {/* First Video */}
      <Carousel.Item style={{ height: "95vh", backgroundColor: "#000" }}>
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-100 h-100"
          poster="https://images.pexels.com/photos/338515/pexels-photo-338515.jpeg"
          src="https://videos.pexels.com/video-files/3129671/3129671-hd_1920_1080_25fps.mp4"
          style={{ objectFit: "cover", opacity: 0.8 }}
        />

        <Carousel.Caption>
          <h3 className="fs-1 fst-italic">Explore the World Beyond Limits</h3>
          <p className="fs-5">
            Discover breathtaking destinations, hidden gems, and unforgettable
            experiences.
          </p>
        </Carousel.Caption>
      </Carousel.Item>

      {/* Second Video */}
      <Carousel.Item style={{ height: "95vh", backgroundColor: "#000" }}>
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-100 h-100"
          poster="https://images.pexels.com/photos/753626/pexels-photo-753626.jpeg"
          src="https://videos.pexels.com/video-files/856857/856857-hd_1920_1080_30fps.mp4"
          style={{ objectFit: "cover", opacity: 0.8 }}
        />

        <Carousel.Caption>
          <h3 className="fs-1 fst-italic">Discover Beautiful Destinations</h3>
          <p className="fs-5">
            From beautiful beaches to majestic mountains, explore places that
            inspire your soul.
          </p>
        </Carousel.Caption>
      </Carousel.Item>

      {/* Third Video */}
      <Carousel.Item style={{ height: "95vh", backgroundColor: "#000" }}>
        <video
          autoPlay
          muted
          loop
          playsInline
          className="w-100 h-100"
          poster="https://images.pexels.com/photos/417173/pexels-photo-417173.jpeg"
          src="https://videos.pexels.com/video-files/3130284/3130284-hd_1920_1080_25fps.mp4"
          style={{ objectFit: "cover", opacity: 0.8 }}
        />

        <Carousel.Caption>
          <h3 className="fs-1 fst-italic">Travel. Experience. Remember.</h3>
          <p className="fs-5">
            Explore vibrant cultures, beautiful landscapes, and unforgettable
            adventures.
          </p>
        </Carousel.Caption>
      </Carousel.Item>
    </Carousel>
  );
}

export default CarouselComponent;
