import React from "react";
import { Card, Row, Col, Form, Table } from "react-bootstrap";
import { HouseholdGoalDto } from "../../api/households/householdGoalsApi";
import { TransactionDto } from "../../api/transactions/transactionsModels";

interface Props {
  goals: HouseholdGoalDto[];
  selectedGoalId: string;
  onChangeSelectedGoal: (id: string) => void;
  filteredRecent: TransactionDto[];
}

const HouseholdFundPageRecentCard: React.FC<Props> = ({ goals, selectedGoalId, onChangeSelectedGoal, filteredRecent }) => {
  return (
    <Card className="shadow-sm border-0">
      <Card.Body>
        <Card.Title>Останні внески</Card.Title>
        <Row className="mb-2">
          <Col md={8}>
            <Form.Select value={selectedGoalId} onChange={(e) => onChangeSelectedGoal(e.target.value)}>
              <option value="">Всі цілі</option>
              {goals.map((g) => (
                <option key={g.id} value={g.id}>
                  {g.name}
                </option>
              ))}
            </Form.Select>
          </Col>
        </Row>
        <div style={{ maxHeight: 250, overflowY: "auto" }}>
          <Table size="sm" hover>
            <thead>
              <tr>
                <th>Дата</th>
                <th>Сума</th>
                <th>Нотатка</th>
              </tr>
            </thead>
            <tbody>
              {filteredRecent.map((t) => (
                <tr key={t.id}>
                  <td>{t.date}</td>
                  <td>{t.amount}</td>
                  <td>{t.note || ""}</td>
                </tr>
              ))}
              {filteredRecent.length === 0 && (
                <tr>
                  <td colSpan={3} className="text-center text-muted">
                    Немає даних
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Card.Body>
    </Card>
  );
};

export default HouseholdFundPageRecentCard;

