import React from "react";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import { HouseholdGoalDto } from "../../api/households/householdGoalsApi";
import { CategoryDto } from "../../api/categories/categoriesApi";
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
  incomeCategories: CategoryDto[];
  plannerGoalId: string;
  plannerAccountId: string;
  plannerCategoryId: string;
  plannerAmount: string;
  plannerCron: string;
  setPlannerGoalId: (v: string) => void;
  setPlannerAccountId: (v: string) => void;
  setPlannerCategoryId: (v: string) => void;
  setPlannerAmount: (v: string) => void;
  setPlannerCron: (v: string) => void;
  onSubmit: () => void;
  submitDisabled: boolean;
}

const HouseholdFundPagePlannerModal: React.FC<Props> = ({
  show,
  onHide,
  goals,
  accounts,
  incomeCategories,
  plannerGoalId,
  plannerAccountId,
  plannerCategoryId,
  plannerAmount,
  plannerCron,
  setPlannerGoalId,
  setPlannerAccountId,
  setPlannerCategoryId,
  setPlannerAmount,
  setPlannerCron,
  onSubmit,
  submitDisabled,
}) => {
  return (
    <Modal show={show} onHide={onHide}>
      <Modal.Header closeButton>
        <Modal.Title>План поповнення</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Form.Group className="mb-2">
            <Form.Label>Ціль</Form.Label>
            <Form.Select value={plannerGoalId} onChange={(e) => setPlannerGoalId(e.target.value)}>
              <option value="">Оберіть ціль</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Row>
            <Col>
              <Form.Group className="mb-2">
                <Form.Label>Рахунок</Form.Label>
                <Form.Select value={plannerAccountId} onChange={(e) => setPlannerAccountId(e.target.value)}>
                  <option value="">Оберіть рахунок</option>
                  {accounts.map((a) => (
                    <option key={a.id} value={a.id}>
                      {a.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col>
              <Form.Group className="mb-2">
                <Form.Label>Категорія</Form.Label>
                <Form.Select value={plannerCategoryId} onChange={(e) => setPlannerCategoryId(e.target.value)}>
                  <option value="">Оберіть категорію</option>
                  {incomeCategories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row>
            <Col>
              <Form.Group className="mb-2">
                <Form.Label>Сума</Form.Label>
                <Form.Control type="number" step="0.01" value={plannerAmount} onChange={(e) => setPlannerAmount(e.target.value)} />
              </Form.Group>
            </Col>
            <Col>
              <Form.Group className="mb-2">
                <Form.Label>CRON</Form.Label>
                <Form.Control type="text" value={plannerCron} onChange={(e) => setPlannerCron(e.target.value)} />
                <Form.Text muted>Напр.: 0 0 1 * * (щомісяця 1-го)</Form.Text>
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
          Створити правило
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default HouseholdFundPagePlannerModal;

