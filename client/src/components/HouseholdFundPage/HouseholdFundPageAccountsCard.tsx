import React from "react";
import { Card, Table, Button, OverlayTrigger, Tooltip, Spinner } from "react-bootstrap";
import { FiPlus, FiTrash } from "react-icons/fi";
import { AccountDto as BaseAccountDto } from "../../api/accounts/accountsApi";

export type AccountDto = BaseAccountDto & {
  state?: { code: string };
  type?: { code: string };
};

interface Props {
  accounts: AccountDto[];
  canEdit: boolean;
  loading: boolean;
  onAttachClick: () => void;
  onRequestDetach: (accountId: number) => void;
}

const HouseholdFundPageAccountsCard: React.FC<Props> = ({ accounts, canEdit, loading, onAttachClick, onRequestDetach }) => {
  return (
    <Card className="shadow-sm border-0">
      <Card.Body>
        <Card.Title>
          <div className="d-flex justify-content-between align-items-center">
            <div>Приєднані рахунки</div>
            <OverlayTrigger placement="left" overlay={<Tooltip id="tt-attach">Додати рахунок до фонду</Tooltip>}>
              <span>
                <Button
                  variant="primary"
                  onClick={onAttachClick}
                  disabled={!canEdit}
                  size="sm"
                  className="d-inline-flex align-items-center gap-1"
                >
                  <FiPlus />
                  Додати
                </Button>
              </span>
            </OverlayTrigger>
          </div>
        </Card.Title>

        <div style={{ maxHeight: 320, overflowY: "auto" }}>
          <Table size="sm" hover>
            <thead>
              <tr>
                <th>Назва</th>
                <th className="text-end">Баланс</th>
                <th>Валюта</th>
                <th>Тип</th>
                <th>Статус</th>
                <th>Номер</th>
                <th className="text-end">Дії</th>
              </tr>
            </thead>
            <tbody>
              {accounts.map((a) => (
                <tr key={a.id}>
                  <td>{a.name}</td>
                  <td className="text-end">{(parseFloat(a.balance) || 0).toFixed(2)}</td>
                  <td>{a.currency}</td>
                  <td>{a.type?.code || "-"}</td>
                  <td>{a.state?.code || "-"}</td>
                  <td>{a.accountNumber}</td>
                  <td className="text-end">
                    <OverlayTrigger placement="top" overlay={<Tooltip id={`tt-detach-${a.id}`}>Від’єднати від фонду</Tooltip>}>
                      <span>
                        <Button
                          variant="outline-danger"
                          size="sm"
                          onClick={() => onRequestDetach(a.id)}
                          disabled={!canEdit}
                          className="d-inline-flex align-items-center gap-1"
                        >
                          <FiTrash />
                          Від’єднати
                        </Button>
                      </span>
                    </OverlayTrigger>
                  </td>
                </tr>
              ))}
              {accounts.length === 0 && (
                <tr>
                  <td colSpan={7} className="text-center text-muted">
                    Немає рахунків у господарстві
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
        {loading && (
          <div className="d-flex align-items-center gap-2 text-muted">
            <Spinner animation="border" size="sm" />
            Завантаження рахунків…
          </div>
        )}
      </Card.Body>
    </Card>
  );
};

export default HouseholdFundPageAccountsCard;

