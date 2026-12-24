import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Table,
  Badge,
  Button,
  Stack,
} from "react-bootstrap";
import {
  getAllBlog,
  getCurrentUser,
  deleteBlog,
} from "../services/BlogAxios";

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

function MyBlogs() {
  const [blogs, setBlogs] = useState([]);

  const fetchData = async () => {
    try {
      const userRes = await getCurrentUser();
      const allRes = await getAllBlog();

      const user = userRes.data.user;

      const myBlogs = allRes.data.blog.filter(
        (blog) => blog.Author?._id === user._id
      );

      setBlogs(myBlogs);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleDelete = async (id) => {
    try {
      await deleteBlog(id);
      fetchData();
    } catch (error) {
      console.log("Delete failed", error);
    }
  };

  const uniqueCategories = new Set(blogs.map((b) => b.Category).filter(Boolean))
    .size;

  return (
    <div className="pb-5">
      {/* Dark Header Banner */}
      <div className="bg-dark bg-gradient text-white py-4 mb-4">
        <Container className="d-flex flex-column flex-sm-row justify-content-between align-items-sm-center gap-3">
          <div>
            <Badge bg="primary" pill className="mb-2 px-3 py-1">
              Creator Dashboard
            </Badge>
            <h2 className="fw-bold mb-1">My Blogs</h2>
            <p className="text-white-50 mb-0 small">
              Manage, edit, or delete all articles you have published.
            </p>
          </div>

          <Button
            as={Link}
            to="/create"
            variant="light"
            className="rounded-pill px-4 fw-semibold shadow-sm"
          >
            + Add Blog
          </Button>
        </Container>
      </div>

      <Container>
        {/* Stat Summary Strip */}
        <Row className="g-3 mb-4">
          <Col sm={6} md={4}>
            <Card className="border-0 shadow-sm rounded-4 bg-white">
              <Card.Body className="p-4 d-flex justify-content-between align-items-center">
                <div>
                  <div className="small text-body-secondary fw-semibold">
                    Total Published
                  </div>
                  <div className="display-6 fw-bold text-dark">
                    {blogs.length}
                  </div>
                </div>
                <Badge bg="primary" pill className="px-3 py-2">
                  Posts
                </Badge>
              </Card.Body>
            </Card>
          </Col>

          <Col sm={6} md={4}>
            <Card className="border-0 shadow-sm rounded-4 bg-white">
              <Card.Body className="p-4 d-flex justify-content-between align-items-center">
                <div>
                  <div className="small text-body-secondary fw-semibold">
                    Categories Covered
                  </div>
                  <div className="display-6 fw-bold text-dark">
                    {uniqueCategories}
                  </div>
                </div>
                <Badge bg="success" pill className="px-3 py-2">
                  Topics
                </Badge>
              </Card.Body>
            </Card>
          </Col>
        </Row>

        {/* Table Card */}
        {blogs.length > 0 ? (
          <Card className="border-0 shadow rounded-4 overflow-hidden bg-white">
            <Table hover responsive className="align-middle mb-0">
              <thead className="table-light">
                <tr>
                  <th className="ps-4 py-3 text-uppercase small text-body-secondary">
                    Article
                  </th>
                  <th className="py-3 text-uppercase small text-body-secondary">
                    Category
                  </th>
                  <th className="pe-4 py-3 text-uppercase small text-body-secondary text-end">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody>
                {blogs.map((blog) => (
                  <tr key={blog._id}>
                    <td className="ps-4 py-3">
                      <div className="d-flex align-items-center gap-3">
                        {blog.BlogImg && (
                          <img
                            src={blog.BlogImg}
                            alt={blog.title}
                            width={56}
                            height={40}
                            className="rounded-3 object-fit-cover border"
                          />
                        )}
                        <span className="fw-semibold text-dark">
                          {blog.title}
                        </span>
                      </div>
                    </td>
                    <td className="py-3">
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
                    </td>
                    <td className="pe-4 py-3 text-end">
                      <Stack
                        direction="horizontal"
                        gap={2}
                        className="justify-content-end"
                      >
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
                    </td>
                  </tr>
                ))}
              </tbody>
            </Table>
          </Card>
        ) : (
          <Card className="border-0 shadow-sm rounded-4 text-center py-5 px-3 bg-white">
            <Card.Body>
              <Badge bg="secondary" pill className="mb-3 px-3 py-2">
                Empty Dashboard
              </Badge>
              <h4 className="fw-bold mb-2">You haven't posted any blogs yet</h4>
              <p className="text-body-secondary mb-4">
                Start writing your first article and share it with the
                community.
              </p>
              <Button
                as={Link}
                to="/create"
                variant="primary"
                className="rounded-pill px-4 fw-semibold"
              >
                + Write Your First Blog
              </Button>
            </Card.Body>
          </Card>
        )}
      </Container>
    </div>
  );
}

export default MyBlogs;
