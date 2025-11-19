import React from "react";
import { Modal, Button, Form } from "react-bootstrap";
import { AccountDto as BaseAccountDto } from "../../api/accounts/accountsApi";

export type AccountDto = BaseAccountDto & {
  state?: { code: string };
  type?: { code: string };
};

interface Props {
  show: boolean;
  onHide: () => void;
  householdName: string;
  availableAccounts: AccountDto[];
  selectedAccountToAttach: string;
  setSelectedAccountToAttach: (v: string) => void;
  onSubmit: () => void;
  submitDisabled: boolean;
}

const HouseholdFundPageAttachModal: React.FC<Props> = ({
  show,
  onHide,
  householdName,
  availableAccounts,
  selectedAccountToAttach,
  setSelectedAccountToAttach,
  onSubmit,
  submitDisabled,
}) => {
  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>Додати рахунок до фонду</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group>
            <Form.Label>Ваш рахунок</Form.Label>
            <Form.Select value={selectedAccountToAttach} onChange={(e) => setSelectedAccountToAttach(e.target.value)}>
              {availableAccounts.length === 0 && <option value="">Немає доступних рахунків</option>}
              {availableAccounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} — {a.currency}
                </option>
              ))}
            </Form.Select>
            <Form.Text muted>Буде прив’язано до господарства «{householdName}»</Form.Text>
          </Form.Group>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Скасувати
        </Button>
        <Button variant="primary" onClick={onSubmit} disabled={submitDisabled}>
          Додати
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default HouseholdFundPageAttachModal;

