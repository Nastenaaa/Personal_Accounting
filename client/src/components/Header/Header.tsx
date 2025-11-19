import React from "react";
import {
  Navbar,
  Nav,
  Container,
  Button,
  Image,
  NavDropdown,
} from "react-bootstrap";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { clearAuth } from "../../redux/slices/authSlice";
import { RootState } from "../../redux/store";
import { FiHome } from "react-icons/fi";

export const Header: React.FC = () => {
  const dispatch = useDispatch();
  const token = useSelector((state: RootState) => state.auth.token);
  const email = useSelector((state: RootState) => state.auth.user?.email);
  const picture = useSelector((state: RootState) => state.auth.user?.picture);
  const navigate = useNavigate();

  const isLoggedIn = !!token;

  const signOut = () => {
    dispatch(clearAuth());
    navigate("/", { replace: true });
  };

  return (
    <header className="mb-3">
      <Navbar
        expand="lg"
        bg="white"
        variant="light"
        sticky="top"
        className="shadow-sm border-bottom"
      >
        <Container fluid>
          <Navbar.Brand
            as={Link}
            to={isLoggedIn ? "/" : "/login"}
            className="fw-semibold d-flex align-items-center"
          >
            <FiHome></FiHome>
          </Navbar.Brand>

          <Navbar.Toggle aria-controls="main-nav" />

          <Navbar.Collapse id="main-nav">
            {isLoggedIn ? (
              <Nav className="me-auto">
                <Nav.Link as={NavLink} to="/transactions" end>
                  <i className="bi bi-card-checklist me-1" />
                  Транзакції
                </Nav.Link>
                <Nav.Link as={NavLink} to="/accounts" end>
                  <i className="bi bi-wallet me-1" />
                  Рахунки
                </Nav.Link>
                <Nav.Link as={NavLink} to="/analytics" end>
                  <i className="bi bi-bar-chart me-1" />
                  Аналітика
                </Nav.Link>
                <Nav.Link as={NavLink} to="/households" end>
                  <i className="bi bi-piggy-bank me-1" />
                  Спільні накопичення
                </Nav.Link>
                <Nav.Link as={NavLink} to="/loans" end>
                  <i className="bi bi-bank2 me-1" />
                  Кредити та вклади
                </Nav.Link>
                <Nav.Link as={NavLink} to="/about" end>
                  <i className="bi bi-person me-1" />
                  Про нас
                </Nav.Link>
              </Nav>
            ) : (
              <div className="me-auto" />
            )}

            {isLoggedIn ? (
              <div className="d-flex align-items-center gap-2">
                {picture && (
                  <Image
                    src={picture}
                    alt="user"
                    roundedCircle
                    width={36}
                    height={36}
                    className="border"
                  />
                )}
                <Nav>
                  <NavDropdown
                    align="end"
                    title={
                      <span className="d-inline-flex align-items-center">
                        <i className="bi bi-person-circle me-2" />
                        <span className="fw-semibold">{email}</span>
                      </span>
                    }
                    id="user-menu"
                  >
                    <NavDropdown.Item onClick={signOut} className="text-danger">
                      <i className="bi bi-box-arrow-right me-2" />
                      Вийти
                    </NavDropdown.Item>
                  </NavDropdown>
                </Nav>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-2">
                <Link to="/login">
                  <Button variant="primary">Вхід</Button>
                </Link>

                <Link to="/register">
                  <Button variant="outline-primary">Реєстрація</Button>
                </Link>
              </div>
            )}
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  );
};
