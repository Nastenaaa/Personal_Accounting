import React from "react";
import { Table, Button, Spinner } from "react-bootstrap";
import { FiEdit2 } from "react-icons/fi";
import { AccountDto } from "../../api/accounts/accountsApi";

type Props = {
  items: AccountDto[];
  loading?: boolean;
  onEdit: (a: AccountDto) => void;
};

export const AccountsList: React.FC<Props> = ({ items, loading = false, onEdit }) => {
  return (
    <div className="mt-2">
      <div style={{ overflowX: "auto" }}>
        <Table hover size="sm" className="align-middle">
          <thead>
            <tr>
              <th>Назва</th>
              <th className="text-end">Баланс</th>
              <th>Валюта</th>
              <th>Тип</th>
              <th>Статус</th>
              <th>Номер рахунку</th>
              <th className="text-end">Дії</th>
            </tr>
          </thead>
          <tbody>
            {items.map((a) => (
              <tr key={a.id}>
                <td>{a.name}</td>
                <td className="text-end">{(parseFloat(a.balance) || 0).toFixed(2)}</td>
                <td>{a.currency}</td>
                <td>{a.type?.code || "-"}</td>
                <td>{a.state?.code || "-"}</td>
                <td>{a.accountNumber}</td>
                <td className="text-end">
                  <Button variant="outline-secondary" size="sm" onClick={() => onEdit(a)} className="d-inline-flex align-items-center gap-1">
                    <FiEdit2 /> Редагувати
                  </Button>
                </td>
              </tr>
            ))}
            {items.length === 0 && !loading && (
              <tr>
                <td colSpan={7} className="text-center text-muted">
                  Немає рахунків
                </td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>
      {loading && (
        <div className="d-flex align-items-center gap-2 text-muted">
          <Spinner animation="border" size="sm" /> Завантаження рахунків...
        </div>
      )}
    </div>
  );
};

export default AccountsList;

