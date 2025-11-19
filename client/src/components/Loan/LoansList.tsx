import React from "react";
import { Table, Button, Spinner } from "react-bootstrap";
import { FiEdit2, FiTrash2 } from "react-icons/fi";
import { LoanDto } from "../../api/loans/loansApi";

type Props = {
  items: LoanDto[];
  loading?: boolean;
  onEdit: (l: LoanDto) => void;
  onDelete: (l: LoanDto) => void;
  getAccountNameById?: (id: number) => string | undefined;
  getLoanKindNameByCode?: (code: string) => string | undefined;
};

export const LoansList: React.FC<Props> = ({ items, loading = false, onEdit, onDelete, getAccountNameById, getLoanKindNameByCode }) => {
  return (
    <div className="mt-2">
      <div style={{ overflowX: "auto" }}>
        <Table hover size="sm" className="align-middle">
          <thead>
            <tr>
              <th>Рахунок</th>
              <th>Тип</th>
              <th className="text-end">Сума</th>
              <th className="text-end">Ставка</th>
              <th>Початок</th>
              <th>Кінець</th>
              <th className="text-end">Дії</th>
            </tr>
          </thead>
          <tbody>
            {items.map(l => (
              <tr key={l.id}>
                <td>{getAccountNameById?.(l.accountId) ?? l.accountId}</td>
                <td>{getLoanKindNameByCode?.(l.loanKindCode) ?? l.loanKindCode}</td>
                <td className="text-end">{(parseFloat(l.principal) || 0).toFixed(2)}</td>
                <td className="text-end">{l.interestRate}</td>
                <td>{l.startDate}</td>
                <td>{l.endDate || "-"}</td>
                <td className="text-end d-flex gap-2 justify-content-end">
                  <Button variant="outline-secondary" size="sm" onClick={() => onEdit(l)} className="d-inline-flex align-items-center gap-1">
                    <FiEdit2 /> Редагувати
                  </Button>
                  <Button variant="outline-danger" size="sm" onClick={() => onDelete(l)} className="d-inline-flex align-items-center gap-1">
                    <FiTrash2 /> Видалити
                  </Button>
                </td>
              </tr>
            ))}
            {items.length === 0 && !loading && (
              <tr>
                <td colSpan={7} className="text-center text-muted">Немає записів</td>
              </tr>
            )}
          </tbody>
        </Table>
      </div>
      {loading && (
        <div className="d-flex align-items-center gap-2 text-muted">
          <Spinner animation="border" size="sm" /> Завантаження...
        </div>
      )}
    </div>
  );
};

export default LoansList;

