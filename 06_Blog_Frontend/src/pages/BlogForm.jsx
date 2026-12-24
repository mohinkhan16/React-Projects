import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Spinner,
  FloatingLabel,
  Badge,
  ListGroup,
  Stack,
} from "react-bootstrap";
import { addBlog, updateBlog, getBlogById } from "../services/BlogAxios";

function BlogForm() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: "",
    Category: "sports",
    Discription: "",
  });

  const [image, setImage] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (id) {
      const loadBlog = async () => {
        try {
          const res = await getBlogById(id);
          const blog = res.data.blog;
          if (blog) {
            setForm({
              title: blog.title || "",
              Category: blog.Category || "sports",
              Discription: blog.Discription || "",
            });
          }
        } catch (error) {
          console.log(error);
        }
      };
      loadBlog();
    }
  }, [id]);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const data = new FormData();
      data.append("title", form.title);
      data.append("Category", form.Category);
      data.append("Discription", form.Discription);

      if (image) {
        data.append("BlogImg", image);
      }

      if (id) {
        await updateBlog(id, data);
      } else {
        await addBlog(data);
      }

      navigate("/");
    } catch (err) {
      console.log("Operation failed:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container className="py-5">
      <Row className="justify-content-center">
        <Col lg={10} xl={9}>
          <Card className="border-0 shadow-lg rounded-4 overflow-hidden">
            <Row className="g-0">
              {/* Left Info Panel */}
              <Col
                md={4}
                className="bg-dark bg-gradient text-white p-4 p-lg-5 d-flex flex-column justify-content-between"
              >
                <div>
                  <Badge bg="primary" pill className="mb-3 px-3 py-2">
                    {id ? "Editor Mode" : "New Story"}
                  </Badge>
                  <h2 className="fw-bold mb-3">
                    {id ? "Update your blog post" : "Publish a new article"}
                  </h2>
                  <p className="text-white-50 small mb-4">
                    Write clearly, pick the right category, and add a crisp
                    cover image to stand out on the home feed.
                  </p>

                  <ListGroup variant="flush" className="small">
                    <ListGroup.Item className="bg-transparent text-white-50 border-secondary border-opacity-25 px-0">
                      • Keep the title short &amp; catchy
                    </ListGroup.Item>
                    <ListGroup.Item className="bg-transparent text-white-50 border-secondary border-opacity-25 px-0">
                      • Choose a matching category badge
                    </ListGroup.Item>
                    <ListGroup.Item className="bg-transparent text-white-50 border-secondary border-opacity-25 px-0">
                      • Upload a clear landscape image
                    </ListGroup.Item>
                  </ListGroup>
                </div>

                <Card
                  bg="secondary"
                  text="white"
                  className="bg-opacity-25 border border-secondary border-opacity-25 rounded-3 mt-4"
                >
                  <Card.Body className="p-3">
                    <div className="small text-white-50 mb-1">Live Tag</div>
                    <Badge bg="light" text="dark" pill className="mb-2">
                      {form.Category}
                    </Badge>
                    <div className="fw-semibold small text-truncate">
                      {form.title || "Your title preview..."}
                    </div>
                  </Card.Body>
                </Card>
              </Col>

              {/* Right Form Panel */}
              <Col md={8} className="bg-white p-4 p-lg-5">
                <h3 className="fw-bold mb-1">
                  {id ? "Edit Blog" : "Create Blog"}
                </h3>
                <p className="text-body-secondary small mb-4">
                  Fill in the details below and hit submit.
                </p>

                <Form onSubmit={handleSubmit}>
                  <FloatingLabel
                    controlId="blogTitle"
                    label="Blog Title"
                    className="mb-3"
                  >
                    <Form.Control
                      type="text"
                      name="title"
                      placeholder="Blog Title"
                      value={form.title}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>

                  <FloatingLabel
                    controlId="blogCategory"
                    label="Category"
                    className="mb-3"
                  >
                    <Form.Select
                      name="Category"
                      value={form.Category}
                      onChange={handleChange}
                      required
                    >
                      <option value="sports">sports</option>
                      <option value="Events">Events</option>
                      <option value="Motivated">Motivated</option>
                      <option value="fun">fun</option>
                    </Form.Select>
                  </FloatingLabel>

                  <FloatingLabel
                    controlId="blogDescription"
                    label="Description"
                    className="mb-3"
                  >
                    <Form.Control
                      as="textarea"
                      name="Discription"
                      placeholder="Description"
                      className="h-auto"
                      rows={5}
                      value={form.Discription}
                      onChange={handleChange}
                      required
                    />
                  </FloatingLabel>

                  <Form.Group className="mb-4" controlId="blogImage">
                    <Form.Label className="fw-semibold small">
                      Cover Image
                    </Form.Label>
                    <Form.Control
                      type="file"
                      accept="image/*"
                      onChange={(e) => setImage(e.target.files[0])}
                    />
                    <Form.Text className="text-body-secondary">
                      PNG, JPG, or WEBP recommended.
                    </Form.Text>
                  </Form.Group>

                  <Stack direction="horizontal" gap={3} className="flex-wrap">
                    <Button
                      type="submit"
                      variant="primary"
                      size="lg"
                      className="rounded-pill px-4 fw-semibold flex-grow-1 shadow-sm"
                      disabled={loading}
                    >
                      {loading && (
                        <Spinner
                          animation="border"
                          size="sm"
                          role="status"
                          className="me-2"
                        />
                      )}
                      {loading
                        ? "Please wait..."
                        : id
                        ? "Update Blog"
                        : "Publish Blog"}
                    </Button>

                    <Button
                      as={Link}
                      to="/"
                      variant="outline-secondary"
                      size="lg"
                      className="rounded-pill px-4"
                    >
                      Cancel
                    </Button>
                  </Stack>
                </Form>
              </Col>
            </Row>
          </Card>
        </Col>
      </Row>
    </Container>
  );
}

export default BlogForm;
