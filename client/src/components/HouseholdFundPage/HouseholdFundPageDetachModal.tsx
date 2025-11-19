import React from "react";
import { Modal, Button, Spinner } from "react-bootstrap";

interface Props {
  show: boolean;
  onHide: () => void;
  householdName: string;
  detaching: boolean;
  onConfirm: () => void;
}

const HouseholdFundPageDetachModal: React.FC<Props> = ({ show, onHide, householdName, detaching, onConfirm }) => {
  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>Від’єднати рахунок</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        Ви впевнені, що хочете від’єднати цей рахунок від спільного накопичення «{householdName}»? За потреби його можна буде знову додати.
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide} disabled={detaching}>
          Скасувати
        </Button>
        <Button variant="danger" onClick={onConfirm} disabled={detaching}>
          {detaching ? (
            <>
              <Spinner animation="border" size="sm" className="me-2" />
              Від’єднання…
            </>
          ) : (
            "Від’єднати"
          )}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default HouseholdFundPageDetachModal;

