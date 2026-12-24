import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Badge,
  Button,
  Stack,
} from "react-bootstrap";
import { getAllBlog, deleteBlog, getCurrentUser } from "../services/BlogAxios";

const getCategoryVariant = (category) => {
  switch ((category || "").toLowerCase()) {
    case "sports":
      return "success";
    case "events":
      return "info";
    case "motivated":
      return "warning";
    case "fun":
      return "danger";
    default:
      return "primary";
  }
};

function Home() {
  const [blogs, setBlogs] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("All");

  const fetchBlogs = async () => {
    try {
      const res = await getAllBlog();
      setBlogs(res.data.blog || []);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchCurrentUser = async () => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const res = await getCurrentUser();
        setCurrentUser(res.data.user);
      } catch (error) {
        console.log(error);
        setCurrentUser(null);
      }
    } else {
      setCurrentUser(null);
    }
  };

  useEffect(() => {
    fetchBlogs();
    fetchCurrentUser();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteBlog(id);
      fetchBlogs();
    } catch (error) {
      console.log("Delete failed", error);
    }
  };

  const isOwner = (blog) =>
    currentUser &&
    (blog.Author?._id === currentUser._id || blog.Author === currentUser._id);

  const categories = [
    "All",
    ...new Set(blogs.map((b) => b.Category).filter(Boolean)),
  ];

  const uniqueAuthors = new Set(
    blogs.map((b) => b.Author?._id || b.Author?.Name).filter(Boolean)
  ).size;

  const filteredBlogs =
    selectedCategory === "All"
      ? blogs
      : blogs.filter((b) => b.Category === selectedCategory);

  const featuredBlog = filteredBlogs[0];
  const remainingBlogs = filteredBlogs.slice(1);

  return (
    <div className="d-flex flex-column min-vh-100">
      {/* Full-width Dark Hero Section */}
      <div className="bg-dark bg-gradient text-white py-5 mb-5 border-bottom border-secondary border-opacity-25">
        <Container className="py-lg-4">
          <Row className="align-items-center g-4">
            <Col lg={7}>
              <Badge bg="primary" pill className="px-3 py-2 mb-3 fw-semibold">
                Community Editorial Platform
              </Badge>

              <h1 className="display-4 fw-bold lh-sm mb-3">
                Discover Stories That{" "}
                <span className="text-primary">Inspire &amp; Inform</span>
              </h1>

              <p className="lead text-white-50 mb-4">
                Read fresh articles across sports, events, motivation, and fun —
                written by creators in the MyBlog community.
              </p>

              <Stack direction="horizontal" gap={3} className="flex-wrap">
                {currentUser ? (
                  <>
                    <Button
                      as={Link}
                      to="/create"
                      variant="primary"
                      size="lg"
                      className="rounded-pill px-4 fw-semibold shadow"
                    >
                      + Write a Blog
                    </Button>
                    <Button
                      as={Link}
                      to="/my-blogs"
                      variant="outline-light"
                      size="lg"
                      className="rounded-pill px-4 fw-semibold"
                    >
                      My Blogs
                    </Button>
                  </>
                ) : (
                  <>
                    <Button
                      as={Link}
                      to="/register"
                      variant="primary"
                      size="lg"
                      className="rounded-pill px-4 fw-semibold shadow"
                    >
                      Get Started
                    </Button>
                    <Button
                      as={Link}
                      to="/login"
                      variant="outline-light"
                      size="lg"
                      className="rounded-pill px-4 fw-semibold"
                    >
                      Sign In
                    </Button>
                  </>
                )}
              </Stack>
            </Col>

            <Col lg={5}>
              <Card
                bg="secondary"
                text="white"
                className="bg-opacity-10 border border-secondary border-opacity-25 rounded-4 shadow-lg p-3 p-md-4"
              >
                <Card.Body>
                  <p className="text-uppercase small fw-semibold text-white-50 mb-3">
                    Live Community Snapshot
                  </p>
                  <Row className="g-3 text-center">
                    <Col xs={4}>
                      <div className="bg-dark bg-opacity-50 rounded-3 p-3 h-100 border border-secondary border-opacity-25">
                        <div className="display-6 fw-bold text-primary">
                          {blogs.length}
                        </div>
                        <div className="small text-white-50">Posts</div>
                      </div>
                    </Col>
                    <Col xs={4}>
                      <div className="bg-dark bg-opacity-50 rounded-3 p-3 h-100 border border-secondary border-opacity-25">
                        <div className="display-6 fw-bold text-info">
                          {Math.max(categories.length - 1, 0)}
                        </div>
                        <div className="small text-white-50">Topics</div>
                      </div>
                    </Col>
                    <Col xs={4}>
                      <div className="bg-dark bg-opacity-50 rounded-3 p-3 h-100 border border-secondary border-opacity-25">
                        <div className="display-6 fw-bold text-warning">
                          {uniqueAuthors}
                        </div>
                        <div className="small text-white-50">Authors</div>
                      </div>
                    </Col>
                  </Row>
                </Card.Body>
              </Card>
            </Col>
          </Row>
        </Container>
      </div>

      {/* Main Content */}
      <Container className="flex-grow-1 pb-5">
        {/* Section Header & Category Filter Pills */}
        <div className="d-flex flex-column flex-md-row justify-content-between align-items-md-center gap-3 mb-4 pb-3 border-bottom">
          <div>
            <h2 className="fw-bold mb-1">Latest Articles</h2>
            <p className="text-body-secondary mb-0 small">
              Showing {filteredBlogs.length}{" "}
              {filteredBlogs.length === 1 ? "article" : "articles"}
            </p>
          </div>

          {categories.length > 1 && (
            <Stack direction="horizontal" gap={2} className="flex-wrap">
              {categories.map((cat) => (
                <Button
                  key={cat}
                  size="sm"
                  variant={
                    selectedCategory === cat ? "dark" : "outline-secondary"
                  }
                  className="rounded-pill px-3 fw-semibold text-capitalize"
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </Stack>
          )}
        </div>

        {/* Featured Blog Card */}
        {featuredBlog && (
          <Card className="border-0 shadow-lg rounded-4 overflow-hidden mb-5">
            <Row className="g-0 align-items-stretch">
              {featuredBlog.BlogImg && (
                <Col md={6} className="position-relative">
                  <Card.Img
                    src={featuredBlog.BlogImg}
                    alt={featuredBlog.title}
                    className="h-100 w-100 object-fit-cover"
                    height={360}
                  />
                  <Badge
                    bg="dark"
                    pill
                    className="position-absolute top-0 start-0 m-3 px-3 py-2 bg-opacity-75"
                  >
                    Featured Post
                  </Badge>
                </Col>
              )}

              <Col
                md={featuredBlog.BlogImg ? 6 : 12}
                className="d-flex flex-column justify-content-center bg-white"
              >
                <Card.Body className="p-4 p-lg-5 d-flex flex-column h-100">
                  <div className="mb-3">
                    <Badge
                      bg={getCategoryVariant(featuredBlog.Category)}
                      text={
                        getCategoryVariant(featuredBlog.Category) === "warning"
                          ? "dark"
                          : "white"
                      }
                      pill
                      className="px-3 py-2 text-uppercase"
                    >
                      {featuredBlog.Category}
                    </Badge>
                  </div>

                  <Card.Title as="h2" className="fw-bold mb-3">
                    {featuredBlog.title}
                  </Card.Title>

                  <Card.Text className="text-body-secondary fs-6 lh-lg mb-4">
                    {featuredBlog.Discription}
                  </Card.Text>

                  <div className="mt-auto pt-3 border-top d-flex justify-content-between align-items-center flex-wrap gap-3">
                    <div className="d-flex align-items-center gap-2">
                      <Badge
                        bg="primary"
                        pill
                        className="d-inline-flex align-items-center justify-content-center fs-6 px-2 py-1"
                      >
                        {(featuredBlog.Author?.Name || "U")
                          .charAt(0)
                          .toUpperCase()}
                      </Badge>
                      <div>
                        <div className="fw-semibold small text-dark">
                          {featuredBlog.Author?.Name || "Unknown"}
                        </div>
                        <div className="text-body-secondary small">Author</div>
                      </div>
                    </div>

                    {isOwner(featuredBlog) && (
                      <Stack direction="horizontal" gap={2}>
                        <Button
                          as={Link}
                          to={`/edit/${featuredBlog._id}`}
                          variant="outline-warning"
                          size="sm"
                          className="rounded-pill px-3 fw-semibold"
                        >
                          Edit
                        </Button>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="rounded-pill px-3 fw-semibold"
                          onClick={() => handleDelete(featuredBlog._id)}
                        >
                          Delete
                        </Button>
                      </Stack>
                    )}
                  </div>
                </Card.Body>
              </Col>
            </Row>
          </Card>
        )}

        {/* Remaining Blogs Grid */}
        {remainingBlogs.length > 0 && (
          <Row className="g-4">
            {remainingBlogs.map((blog) => (
              <Col md={6} lg={4} key={blog._id}>
                <Card className="h-100 border-0 shadow rounded-4 overflow-hidden">
                  {blog.BlogImg && (
                    <div className="position-relative">
                      <Card.Img
                        variant="top"
                        src={blog.BlogImg}
                        alt={blog.title}
                        height={220}
                        className="object-fit-cover"
                      />
                      <Badge
                        bg={getCategoryVariant(blog.Category)}
                        text={
                          getCategoryVariant(blog.Category) === "warning"
                            ? "dark"
                            : "white"
                        }
                        pill
                        className="position-absolute top-0 start-0 m-3 px-3 py-2 text-uppercase shadow-sm"
                      >
                        {blog.Category}
                      </Badge>
                    </div>
                  )}

                  <Card.Body className="p-4 d-flex flex-column bg-white">
                    {!blog.BlogImg && (
                      <div className="mb-2">
                        <Badge
                          bg={getCategoryVariant(blog.Category)}
                          text={
                            getCategoryVariant(blog.Category) === "warning"
                              ? "dark"
                              : "white"
                          }
                          pill
                          className="px-3 py-2 text-uppercase"
                        >
                          {blog.Category}
                        </Badge>
                      </div>
                    )}

                    <Card.Title as="h5" className="fw-bold mb-2">
                      {blog.title}
                    </Card.Title>

                    <Card.Text className="text-body-secondary small lh-base">
                      {blog.Discription}
                    </Card.Text>
                  </Card.Body>

                  <Card.Footer className="bg-white border-top px-4 py-3 d-flex justify-content-between align-items-center flex-wrap gap-2">
                    <div className="d-flex align-items-center gap-2">
                      <Badge
                        bg="dark"
                        pill
                        className="px-2 py-1 text-uppercase"
                      >
                        {(blog.Author?.Name || "U").charAt(0)}
                      </Badge>
                      <span className="small fw-semibold text-body-secondary">
                        {blog.Author?.Name || "Unknown"}
                      </span>
                    </div>

                    {isOwner(blog) && (
                      <Stack direction="horizontal" gap={2}>
                        <Button
                          as={Link}
                          to={`/edit/${blog._id}`}
                          variant="outline-warning"
                          size="sm"
                          className="rounded-pill px-3 fw-semibold"
                        >
                          Edit
                        </Button>

                        <Button
                          variant="outline-danger"
                          size="sm"
                          className="rounded-pill px-3 fw-semibold"
                          onClick={() => handleDelete(blog._id)}
                        >
                          Delete
                        </Button>
                      </Stack>
                    )}
                  </Card.Footer>
                </Card>
              </Col>
            ))}
          </Row>
        )}

        {/* Empty State */}
        {filteredBlogs.length === 0 && (
          <Card className="border-0 shadow-sm rounded-4 text-center py-5 px-3 bg-white">
            <Card.Body>
              <Badge bg="secondary" pill className="mb-3 px-3 py-2">
                Nothing here yet
              </Badge>
              <h4 className="fw-bold mb-2">No blogs available</h4>
              <p className="text-body-secondary mb-4">
                {selectedCategory === "All"
                  ? "Be the first one to publish an article on MyBlog."
                  : `No articles found under "${selectedCategory}".`}
              </p>
              {selectedCategory !== "All" ? (
                <Button
                  variant="dark"
                  className="rounded-pill px-4"
                  onClick={() => setSelectedCategory("All")}
                >
                  Show All Blogs
                </Button>
              ) : (
                currentUser && (
                  <Button
                    as={Link}
                    to="/create"
                    variant="primary"
                    className="rounded-pill px-4"
                  >
                    + Create First Blog
                  </Button>
                )
              )}
            </Card.Body>
          </Card>
        )}
      </Container>

      {/* Modern Dark Footer */}
      <footer className="bg-dark text-white-50 py-4 mt-auto border-top border-secondary border-opacity-25">
        <Container className="d-flex flex-column flex-md-row justify-content-between align-items-center gap-2">
          <div className="fw-bold text-white">
            My<span className="text-primary">Blog</span>
          </div>
          <p className="mb-0 small">© 2026 MyBlog. All rights reserved.</p>
          <Stack direction="horizontal" gap={3} className="small">
            <Link to="/" className="text-white-50 text-decoration-none">
              Home
            </Link>
            {currentUser ? (
              <Link
                to="/my-blogs"
                className="text-white-50 text-decoration-none"
              >
                My Blogs
              </Link>
            ) : (
              <Link to="/login" className="text-white-50 text-decoration-none">
                Login
              </Link>
            )}
          </Stack>
        </Container>
      </footer>
    </div>
  );
}

export default Home;
