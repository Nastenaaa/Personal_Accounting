import React, { useMemo, useState } from "react";
import {
  Badge,
  Dropdown,
  ListGroup,
  OverlayTrigger,
  Tooltip,
} from "react-bootstrap";
import { TransactionDto } from "../../api/transactions/transactionsModels";
import {
  FiTrash2,
  FiMoreVertical,
  FiArrowDownCircle,
  FiArrowUpCircle,
  FiEdit2,
} from "react-icons/fi";
import { ConfirmModal } from "../ConfirmModal/ConfirmModal";
import {
  isExpense,
  groupBy,
  formatISODate,
  formatCurrency,
} from "../../utils/FormatUtils";

type Props = {
  transactions: TransactionDto[];
  onDelete?: (id: number) => void;
  onEdit?: (t: TransactionDto) => void;
  getAccountNameById?: (id: number) => string | undefined;
  getCategoryNameById?: (id: number) => string | undefined;
};

const TypeIcon: React.FC<{ amount: number }> = ({ amount }) => {
  return isExpense(amount) ? (
    <FiArrowDownCircle className="me-1" />
  ) : (
    <FiArrowUpCircle className="me-1" />
  );
};

const TransactionList: React.FC<Props> = ({
  transactions,
  onDelete,
  onEdit,
  getAccountNameById,
  getCategoryNameById,
}) => {
  const [toDelete, setToDelete] = useState<number | null>(null);

  const grouped = useMemo(() => {
    const g = groupBy(transactions, (t) => t.date);
    return Object.entries(g).sort(([a], [b]) => (a > b ? -1 : 1));
  }, [transactions]);

  if (!transactions.length)
    return <div className="text-center text-muted py-5">Немає записів</div>;

  return (
    <>
      {grouped.map(([date, items]) => (
        <div key={date} className="mb-3">
          <div className="text-uppercase small text-muted mb-2 fw-semibold">
            {formatISODate(date)}
          </div>
          <ListGroup className="txn-list">
            {items.map((t) => {
              const amountVariant = isExpense(t.amount) ? "danger" : "success";
              const accountBadge =
                t.accountId && getAccountNameById?.(t.accountId);
              const categoryBadge =
                t.categoryId && getCategoryNameById?.(t.categoryId);

              return (
                <ListGroup.Item
                  key={t.id}
                  className="txn-item d-flex align-items-center justify-content-between"
                >
                  <div className="d-flex align-items-center gap-3">
                    <div className={`txn-type-dot bg-${amountVariant}`} />
                    <div>
                      <div className="fw-semibold d-flex align-items-center">
                        <TypeIcon amount={t.amount} />
                        <span className="me-2">{t.categoryTypeCode}</span>
                        {categoryBadge && (
                          <Badge bg="light" text="dark" className="border me-2">
                            {categoryBadge}
                          </Badge>
                        )}
                        {accountBadge && (
                          <Badge bg="light" text="dark" className="border">
                            {accountBadge}
                          </Badge>
                        )}
                      </div>
                      {t.note && (
                        <OverlayTrigger
                          placement="top"
                          overlay={
                            <Tooltip id={`tt-${t.id}`}>{t.note}</Tooltip>
                          }
                        >
                          <div
                            className="text-muted small text-truncate"
                            style={{ maxWidth: 420 }}
                          >
                            {t.note}
                          </div>
                        </OverlayTrigger>
                      )}
                    </div>
                  </div>

                  <div className="d-flex align-items-center gap-3">
                    <Badge bg={amountVariant} className="fs-6">
                      {formatCurrency(t.amount, t.currency)}
                    </Badge>

                    <Dropdown align="end">
                      <Dropdown.Toggle variant="light" className="border-0 p-1">
                        <FiMoreVertical />
                      </Dropdown.Toggle>
                      <Dropdown.Menu>
                        {onEdit && (
                          <Dropdown.Item
                            className="d-flex align-items-center gap-2"
                            onClick={() => onEdit(t)}
                          >
                            <FiEdit2 /> Редагувати
                          </Dropdown.Item>
                        )}
                        {onDelete && (
                          <Dropdown.Item
                            className="text-danger d-flex align-items-center gap-2"
                            onClick={() => setToDelete(t.id)}
                          >
                            <FiTrash2 /> Видалити
                          </Dropdown.Item>
                        )}
                      </Dropdown.Menu>
                    </Dropdown>
                  </div>
                </ListGroup.Item>
              );
            })}
          </ListGroup>
        </div>
      ))}

      <ConfirmModal
        show={toDelete !== null}
        title="Видалити транзакцію?"
        message="Дію не можна буде скасувати."
        confirmText="Видалити"
        onClose={() => setToDelete(null)}
        onConfirm={() => {
          if (toDelete && onDelete) onDelete(toDelete);
          setToDelete(null);
        }}
        confirmVariant="danger"
      />
    </>
  );
};

export default TransactionList;
