import React, { useMemo } from "react";
import { Card, Col, Row, Badge } from "react-bootstrap";

type TotalsItem = { currency: string; income: string; expense: string; net: string };

const formatNumber = (n: number) =>
  n.toLocaleString("uk-UA", { maximumFractionDigits: 2 });

export const TransactionTotalsGrid: React.FC<{ totals: TotalsItem[] }> = ({ totals }) => {
  const totalsByCurrency = useMemo(() => {
    const acc: Record<string, { income: number; expense: number; net: number }> = {};
    for (const t of totals) {
      const cur = t.currency || "UAH";
      acc[cur] = {
        income: parseFloat(t.income || "0") || 0,
        expense: parseFloat(t.expense || "0") || 0,
        net: parseFloat(t.net || "0") || 0,
      };
    }
    return acc;
  }, [totals]);

  const currencies = Object.keys(totalsByCurrency);

  if (!currencies.length) return null;

  return (
    <Row className="g-3 mb-3">
      {currencies.map((cur) => {
        const v = totalsByCurrency[cur];
        const isPositive = v.net >= 0;
        return (
          <Col md={4} key={cur}>
            <Card className="shadow-sm border-0 totals-card">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <div className="text-muted small">ВАЛЮТА</div>
                  <Badge bg="light" text="dark" className="border">
                    {cur}
                  </Badge>
                </div>

                {/* робимо адаптивну, що не «ламається», сітку */}
                <Row className="gy-2">
                  <Col xs={12} md={4} className="min-w-0">
                    <div className="text-muted small">ДОХІД</div>
                    <span className="totals-amount text-success" title={formatNumber(v.income)}>
                      {formatNumber(v.income)}
                    </span>
                  </Col>
                  <Col xs={12} md={4} className="min-w-0">
                    <div className="text-muted small">ВИТРАТИ</div>
                    <span className="totals-amount text-danger" title={formatNumber(v.expense)}>
                      {formatNumber(v.expense)}
                    </span>
                  </Col>
                  <Col xs={12} md={4} className="min-w-0">
                    <div className="text-muted small">САЛЬДО</div>
                    <span
                      className={`totals-amount ${isPositive ? "text-success" : "text-danger"}`}
                      title={formatNumber(v.net)}
                    >
                      {formatNumber(v.net)}
                    </span>
                  </Col>
                </Row>
              </Card.Body>
            </Card>
          </Col>
        );
      })}
    </Row>
  );
};
