import React, { useMemo, useState } from "react";
import { Button, Card, Col, Collapse, Form, Row } from "react-bootstrap";
import {
  CategoryDto,
  CategoryTypeDto,
} from "../../api/categories/categoriesApi";
import { AccountDto } from "../../api/accounts/accountsApi";

type Props = {
  accounts: AccountDto[];
  categories: CategoryDto[];
  categoryTypes: CategoryTypeDto[];

  accountId: string;
  setAccountId: (v: string) => void;
  categoryId: string;
  setCategoryId: (v: string) => void;
  categoryType: string;
  setCategoryType: (v: string) => void;
  dateFrom: string;
  setDateFrom: (v: string) => void;
  dateTo: string;
  setDateTo: (v: string) => void;
  amountMin: string;
  setAmountMin: (v: string) => void;
  amountMax: string;
  setAmountMax: (v: string) => void;
  onClear?: () => void;
};

const pill = "btn btn-sm btn-outline-secondary rounded-pill me-2 mb-2";

function formatLocalISO(d: Date) {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

const TransactionsFilters: React.FC<Props> = ({
  accounts,
  categories,
  categoryTypes,
  accountId,
  setAccountId,
  categoryId,
  setCategoryId,
  categoryType,
  setCategoryType,
  dateFrom,
  setDateFrom,
  dateTo,
  setDateTo,
  amountMin,
  setAmountMin,
  amountMax,
  setAmountMax,
  onClear,
}) => {
  const [showMore, setShowMore] = useState(false);

  const quickTypes = useMemo(() => categoryTypes.slice(0, 3), [categoryTypes]);

  const { todayISO, monthStartISO, monthEndISO } = useMemo(() => {
    const now = new Date();
    const todayISO = formatLocalISO(now);
    const monthStartISO = formatLocalISO(
      new Date(now.getFullYear(), now.getMonth(), 1)
    );
    const monthEndISO = formatLocalISO(
      new Date(now.getFullYear(), now.getMonth() + 1, 0)
    );
    return { todayISO, monthStartISO, monthEndISO };
  }, []);

  const isToday = dateFrom === todayISO && dateTo === todayISO;
  const isThisMonth = dateFrom === monthStartISO && dateTo === monthEndISO;
  const setRange = (from: string, to: string) => {
    setDateFrom(from);
    setDateTo(to);
  };

  return (
    <Card className="shadow-sm sticky-top" style={{ top: 16, zIndex: 1 }}>
      <Card.Body>
        <div className="d-flex align-items-center justify-content-between mb-2">
          <Card.Title className="mb-0">Фільтри</Card.Title>
          {onClear && (
            <Button size="sm" variant="link" onClick={onClear}>
              Очистити
            </Button>
          )}
        </div>

        <div className="mb-3">
          <small className="text-muted d-block mb-2">Швидкі фільтри</small>
          <div>
            {quickTypes.map((t) => (
              <button
                key={t.code}
                className={`${pill} ${categoryType === t.code ? "active" : ""}`}
                onClick={() =>
                  setCategoryType(categoryType === t.code ? "" : t.code)
                }
                type="button"
                aria-pressed={categoryType === t.code}
              >
                {t.name}
              </button>
            ))}
            <button
              className={`${pill} ${isToday ? "active" : ""}`}
              onClick={() => {
                if (isToday) {
                  setRange("", "");
                } else {
                  const iso = todayISO;
                  setRange(iso, iso);
                }
              }}
              type="button"
              aria-pressed={isToday}
            >
              Сьогодні
            </button>

            <button
              className={`${pill} ${isThisMonth ? "active" : ""}`}
              onClick={() => {
                if (isThisMonth) {
                  setRange("", "");
                } else {
                  setRange(monthStartISO, monthEndISO);
                }
              }}
              type="button"
              aria-pressed={isThisMonth}
            >
              Поточний місяць
            </button>
          </div>
        </div>

        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Рахунок</Form.Label>
            <Form.Select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
            >
              <option value="">Всі</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} {a.currency ? `• ${a.currency}` : ""}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <Row className="g-2 mb-3">
            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Тип категорії</Form.Label>
                <Form.Select
                  value={categoryType}
                  onChange={(e) => setCategoryType(e.target.value)}
                >
                  <option value="">Всі</option>
                  {categoryTypes.map((t) => (
                    <option key={t.code} value={t.code}>
                      {t.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col xs={12} md={6}>
              <Form.Group>
                <Form.Label>Категорія</Form.Label>
                <Form.Select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                >
                  <option value="">Всі</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Button
            variant="outline-secondary"
            size="sm"
            className="mb-2"
            onClick={() => setShowMore((s) => !s)}
          >
            Додаткові параметри {showMore ? "▲" : "▼"}
          </Button>

          <Collapse in={showMore}>
            <div>
              <Row>
                <Col>
                  <Form.Group className="mb-3">
                    <Form.Label>Дата від</Form.Label>
                    <Form.Control
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col>
                  <Form.Group className="mb-3">
                    <Form.Label>Дата до</Form.Label>
                    <Form.Control
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </Row>

              <Row>
                <Col>
                  <Form.Group className="mb-3">
                    <Form.Label>Сума від</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      value={amountMin}
                      onChange={(e) => setAmountMin(e.target.value)}
                    />
                  </Form.Group>
                </Col>
                <Col>
                  <Form.Group className="mb-3">
                    <Form.Label>Сума до</Form.Label>
                    <Form.Control
                      type="number"
                      step="0.01"
                      value={amountMax}
                      onChange={(e) => setAmountMax(e.target.value)}
                    />
                  </Form.Group>
                </Col>
              </Row>
            </div>
          </Collapse>
        </Form>
      </Card.Body>
    </Card>
  );
};

export default TransactionsFilters;
