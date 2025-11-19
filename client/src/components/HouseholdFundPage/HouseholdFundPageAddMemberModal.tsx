import React from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { UserDto } from "../../api/auth/models/login";

interface Props {
  show: boolean;
  onHide: () => void;
  users: UserDto[];
  selectedUserId: string;
  setSelectedUserId: (v: string) => void;
  selectedRole: string;
  setSelectedRole: (v: string) => void;
  onSubmit: () => void;
  submitDisabled: boolean;
  /** якщо у фонді вже є власник і ти не хочеш дозволяти додавати ще одного */
  ownerExists?: boolean;
}

const HouseholdFundPageAddMemberModal: React.FC<Props> = ({
  show,
  onHide,
  users,
  selectedUserId,
  setSelectedUserId,
  selectedRole,
  setSelectedRole,
  onSubmit,
  submitDisabled,
  ownerExists = true,
}) => {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Додати учасника</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Користувач</Form.Label>
            <Form.Select
              value={selectedUserId}
              onChange={(e) => setSelectedUserId(e.target.value)}
            >
              <option value="">— Оберіть користувача —</option>
              {users.length === 0 && (
                <option value="" disabled>
                  Список користувачів недоступний
                </option>
              )}
              {users.map((u) => (
                <option key={String(u.id)} value={String(u.id)}>
                  {(u.name || u.email) ?? u.id}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Form.Group>
            <Form.Label>Роль</Form.Label>
            <Form.Select
              value={selectedRole}
              onChange={(e) => setSelectedRole(e.target.value)}
            >
              <option value="VIEWER">Переглядач</option>
              <option value="MEMBER">Учасник</option>
              {!ownerExists && (
                <option value="OWNER" disabled={ownerExists}>
                  Власник
                </option>
              )}
            </Form.Select>
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Скасувати
        </Button>
        <Button
          variant="primary"
          onClick={onSubmit}
          disabled={submitDisabled || !selectedUserId}
        >
          Додати
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default HouseholdFundPageAddMemberModal;
