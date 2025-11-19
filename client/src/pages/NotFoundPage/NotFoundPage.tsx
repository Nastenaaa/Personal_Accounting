import React from "react";
import { Container, Row, Col, Button } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const NotFoundPage: React.FC = () => {
  const navigate = useNavigate();

  const handleGoHome = () => {
    navigate("/");
  };

  return (
    <Container className="text-center mt-5">
      <Row className="justify-content-center">
        <Col md={6}>
          <h1>404</h1>
          <p>Сторінку, що ви шукаєте, не знайдено.</p>
          <Button variant="primary" onClick={handleGoHome}>
            Повернутись на Домашню сторінку
          </Button>
        </Col>
      </Row>
    </Container>
  );
};

export default NotFoundPage;
