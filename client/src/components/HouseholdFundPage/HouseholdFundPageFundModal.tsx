import React from "react";
import { Modal, Button, Form, Row, Col, InputGroup } from "react-bootstrap";
import { HouseholdGoalDto } from "../../api/households/householdGoalsApi";
import { AccountDto as BaseAccountDto } from "../../api/accounts/accountsApi";

export type AccountDto = BaseAccountDto & {
  state?: { code: string };
  type?: { code: string };
};

interface Props {
  show: boolean;
  onHide: () => void;
  goals: HouseholdGoalDto[];
  accounts: AccountDto[];
  fundGoalId: string;
  fundAccountId: string;
  fundAmount: string;
  fundDate: string;
  fundNote: string;
  setFundGoalId: (v: string) => void;
  setFundAccountId: (v: string) => void;
  setFundAmount: (v: string) => void;
  setFundDate: (v: string) => void;
  setFundNote: (v: string) => void;
  onSubmit: () => void;
  submitDisabled: boolean;
}

const HouseholdFundPageFundModal: React.FC<Props> = ({
  show,
  onHide,
  goals,
  accounts,
  fundGoalId,
  fundAccountId,
  fundAmount,
  fundDate,
  fundNote,
  setFundGoalId,
  setFundAccountId,
  setFundAmount,
  setFundDate,
  setFundNote,
  onSubmit,
  submitDisabled,
}) => {
  return (
    <Modal show={show} onHide={onHide} centered>
      <Modal.Header closeButton>
        <Modal.Title>Поповнити ціль</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Row className="g-3">
            <Col md={12}>
              <Form.Group className="mb-1">
                <Form.Label>Ціль</Form.Label>
                <Form.Select value={fundGoalId} onChange={(e) => setFundGoalId(e.target.value)}>
                  <option value="">Оберіть ціль</option>
                  {goals.map((g) => (
                    <option key={g.id} value={g.id}>
                      {g.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={12}>
              <Form.Group className="mb-1">
                <Form.Label>Рахунок (з household)</Form.Label>
                <Form.Select value={fundAccountId} onChange={(e) => setFundAccountId(e.target.value)}>
                  <option value="">Оберіть рахунок</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Сума</Form.Label>
                <InputGroup>
                  <Form.Control
                    type="number"
                    step="0.01"
                    min="0"
                    value={fundAmount}
                    onChange={(e) => setFundAmount(e.target.value)}
                    placeholder="0.00"
                  />
                </InputGroup>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Дата</Form.Label>
                <Form.Control type="date" value={fundDate} onChange={(e) => setFundDate(e.target.value)} />
              </Form.Group>
            </Col>

            <Col md={12}>
              <Form.Group>
                <Form.Label>Нотатка</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={2}
                  value={fundNote}
                  onChange={(e) => setFundNote(e.target.value)}
                  placeholder="За бажанням"
                />
              </Form.Group>
            </Col>
          </Row>
        </Form>
      </Modal.Body>
      <Modal.Footer>
        <Button variant="secondary" onClick={onHide}>
          Скасувати
        </Button>
        <Button variant="primary" onClick={onSubmit} disabled={submitDisabled}>
          Поповнити
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default HouseholdFundPageFundModal;

