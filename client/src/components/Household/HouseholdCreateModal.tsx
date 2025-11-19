import React from "react";
import { Button, Modal, Form } from "react-bootstrap";

export const HouseholdCreateModal: React.FC<{
  show: boolean;
  name: string;
  setName: (v: string) => void;
  onClose: () => void;
  onCreate: () => Promise<void> | void;
}> = ({ show, name, setName, onClose, onCreate }) => (
  <Modal show={show} onHide={onClose} backdrop="static" keyboard={false}>
    <Modal.Header closeButton>
      <Modal.Title>Додати спільне накопичення</Modal.Title>
    </Modal.Header>
    <Modal.Body>
      <Form>
        <Form.Group className="mb-2">
          <Form.Label>Назва</Form.Label>
          <Form.Control
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ремонт квартири"
            autoFocus
          />
        </Form.Group>
      </Form>
    </Modal.Body>
    <Modal.Footer>
      <Button variant="secondary" onClick={onClose}>
        Скасувати
      </Button>
      <Button variant="primary" onClick={onCreate} disabled={!name.trim()}>
        Створити
      </Button>
    </Modal.Footer>
  </Modal>
);
