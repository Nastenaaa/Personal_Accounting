import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Card,
  Col,
  Container,
  Form,
  Row,
  Spinner,
  Button,
  Badge,
} from "react-bootstrap";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import {
  getByAccount,
  getByCategory,
  getCashflow,
  getForecast,
} from "../../api/reports/reportsApi";
import { AccountDto, listAccounts } from "../../api/accounts/accountsApi";
import {
  CategoryTypeDto,
  listCategoryTypes,
} from "../../api/categories/categoriesApi";

/** ---- ВИГЛЯД/КОЛЬОРИ ---- */
const CHART_COLORS = {
  income: "#00b894",
  expense: "#e17055",
  balance: "#6c5ce7",
  primary: "#0984e3",
};
const PIE_COLORS = [
  "#6c5ce7",
  "#00b894",
  "#ffeaa7",
  "#e17055",
  "#00cec9",
  "#0984e3",
  "#fd79a8",
  "#a29bfe",
];

const formatterUAH = new Intl.NumberFormat("uk-UA", {
  style: "currency",
  currency: "UAH",
  maximumFractionDigits: 0,
});

const EmptyState: React.FC<{ text: string }> = ({ text }) => (
  <div className="d-flex flex-column align-items-center justify-content-center py-4 text-muted">
    <div className="mb-2">¯\_(ツ)_/¯</div>
    <div>{text}</div>
  </div>
);

const TransactionsAnalytics: React.FC = () => {
  /** ---- STATE ---- */
  const [loading, setLoading] = useState(false);
  const [accountId, setAccountId] = useState("");
  const [categoryType, setCategoryType] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");

  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [categoryTypes, setCategoryTypes] = useState<CategoryTypeDto[]>([]);

  const [cashflow, setCashflow] = useState<
    Array<{ month: string; income: number; expense: number; balance: number }>
  >([]);
  const [byCategory, setByCategory] = useState<
    Array<{ name: string; total: number }>
  >([]);
  const [byAccount, setByAccount] = useState<
    Array<{ name: string; income: number; expense: number }>
  >([]);
  const [forecast, setForecast] = useState<
    Array<{ date: string; expected: number }>
  >([]);

  /** ---- INIT LOOKUPS ---- */
  useEffect(() => {
    (async () => {
      const [accResp, types] = await Promise.all([
        listAccounts({ page: 0, size: 200 }),
        listCategoryTypes(),
      ]);
      setAccounts(accResp.items);
      setCategoryTypes(types);
    })();
  }, []);

  /** ---- DEBOUNCE ---- */
  const debounceTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      const base = {
        dateFrom: dateFrom || undefined,
        dateTo: dateTo || undefined,
      };
      const acc = accountId ? Number(accountId) : undefined;

      const [cf, bc, ba, fc] = await Promise.all([
        getCashflow({ ...base, accountId: acc }),
        getByCategory({
          ...base,
          accountId: acc,
          categoryType: categoryType || undefined,
        }),
        getByAccount(base),
        dateFrom && dateTo
          ? getForecast({ dateFrom, dateTo })
          : Promise.resolve({
              points: [] as Array<{ date: string; expectedBalance: string }>,
            }),
      ]);

      setCashflow(
        (cf || []).map((p: any) => ({
          month: p.month,
          income: parseFloat(p.income),
          expense: parseFloat(p.expense),
          balance: parseFloat(p.balance),
        }))
      );
      setByCategory(
        (bc || []).map((c: any) => ({
          name: c.categoryName,
          total: parseFloat(c.total),
        }))
      );
      setByAccount(
        (ba || []).map((a: any) => ({
          name: a.accountName,
          income: parseFloat(a.income),
          expense: parseFloat(a.expense),
        }))
      );
      setForecast(
        (fc?.points || []).map((pt: any) => ({
          date: pt.date,
          expected: parseFloat(pt.expectedBalance),
        }))
      );
    } finally {
      setLoading(false);
    }
  }, [accountId, categoryType, dateFrom, dateTo]);

  useEffect(() => {
    if (debounceTimer.current) clearTimeout(debounceTimer.current);
    debounceTimer.current = setTimeout(fetchData, 300);
    return () => {
      if (debounceTimer.current) clearTimeout(debounceTimer.current);
    };
  }, [fetchData]);

  const clearFilters = () => {
    setAccountId("");
    setCategoryType("");
    setDateFrom("");
    setDateTo("");
  };

  const hasForecast = forecast.length > 0;

  /** ---- RENDER ---- */
  return (
    <Container className="py-3">
      {/* Фільтри */}
      <Card className="mb-3 shadow-sm">
        <Card.Body>
          <div className="d-flex align-items-center justify-content-between flex-wrap gap-2 mb-2">
            <Card.Title className="mb-0">Аналітика транзакцій</Card.Title>
            <div className="d-flex align-items-center gap-2">
              {accountId || categoryType || dateFrom || dateTo ? (
                <Badge bg="primary" className="rounded-pill">
                  Фільтри застосовано
                </Badge>
              ) : (
                <Badge bg="secondary" className="rounded-pill">
                  Без фільтрів
                </Badge>
              )}
              <Button
                variant="outline-secondary"
                size="sm"
                onClick={clearFilters}
              >
                Очистити
              </Button>
            </div>
          </div>

          <Row className="g-3">
            <Col md={3}>
              <Form.Group>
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
            </Col>
            <Col md={3}>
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
            <Col md={3}>
              <Form.Group>
                <Form.Label>Дата від</Form.Label>
                <Form.Control
                  type="date"
                  value={dateFrom}
                  onChange={(e) => setDateFrom(e.target.value)}
                />
              </Form.Group>
            </Col>
            <Col md={3}>
              <Form.Group>
                <Form.Label>Дата до</Form.Label>
                <Form.Control
                  type="date"
                  value={dateTo}
                  onChange={(e) => setDateTo(e.target.value)}
                />
              </Form.Group>
            </Col>
          </Row>
        </Card.Body>
      </Card>

      {/* LOADING OVERLAY */}
      {loading && (
        <div
          className="position-fixed top-0 start-0 w-100 h-100 d-flex align-items-center justify-content-center"
          style={{ background: "rgba(255,255,255,0.6)", zIndex: 1040 }}
        >
          <Spinner animation="border" role="status" />
        </div>
      )}

      {/* CASHFLOW */}
      <Card className="mt-4 shadow-sm">
        <Card.Header className="fw-semibold">Динаміка по місяцях</Card.Header>
        <Card.Body style={{ height: 340 }}>
          {cashflow.length === 0 ? (
            <EmptyState text="Немає даних для відображення" />
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={cashflow}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip
                  formatter={(v: any) => formatterUAH.format(v as number)}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="income"
                  name="Дохід"
                  stroke={CHART_COLORS.income}
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  name="Витрати"
                  stroke={CHART_COLORS.expense}
                  strokeWidth={2}
                  dot={false}
                />
                <Line
                  type="monotone"
                  dataKey="balance"
                  name="Баланс"
                  stroke={CHART_COLORS.balance}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </Card.Body>
      </Card>

      {/* PIE + BAR */}
      <Row className="mt-4 g-3">
        <Col md={6}>
          <Card className="h-100 shadow-sm">
            <Card.Header className="fw-semibold">
              Розподіл за категоріями
            </Card.Header>
            <Card.Body style={{ height: 340 }}>
              {byCategory.length === 0 ? (
                <EmptyState text="Немає даних для категорій" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={byCategory}
                      dataKey="total"
                      nameKey="name"
                      outerRadius={110}
                      label
                    >
                      {byCategory.map((_, i) => (
                        <Cell
                          key={i}
                          fill={PIE_COLORS[i % PIE_COLORS.length]}
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(v: any) => formatterUAH.format(v as number)}
                    />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </Card.Body>
          </Card>
        </Col>

        <Col md={6}>
          <Card className="h-100 shadow-sm">
            <Card.Header className="fw-semibold">
              Доходи/витрати за рахунками
            </Card.Header>
            <Card.Body style={{ height: 340 }}>
              {byAccount.length === 0 ? (
                <EmptyState text="Немає даних по рахунках" />
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={byAccount}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip
                      formatter={(v: any) => formatterUAH.format(v as number)}
                    />
                    <Legend />
                    <Bar
                      dataKey="income"
                      name="Дохід"
                      fill={CHART_COLORS.income}
                    />
                    <Bar
                      dataKey="expense"
                      name="Витрати"
                      fill={CHART_COLORS.expense}
                    />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* FORECAST (лише якщо є точки) */}
      {hasForecast && (
        <Card className="mt-4 shadow-sm">
          <Card.Header className="fw-semibold">
            Прогнозований баланс
          </Card.Header>
          <Card.Body style={{ height: 340 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={forecast}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip
                  formatter={(v: any) => formatterUAH.format(v as number)}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="expected"
                  name="Очікуваний баланс"
                  stroke={CHART_COLORS.primary}
                  strokeWidth={2}
                  dot={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </Card.Body>
        </Card>
      )}
    </Container>
  );
};

export default TransactionsAnalytics;
