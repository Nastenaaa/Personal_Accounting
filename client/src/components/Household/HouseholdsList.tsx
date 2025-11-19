import React from "react";
import { Row, Col, Placeholder } from "react-bootstrap";
import { HouseholdDto } from "../../api/households/householdsApi";
import { HouseholdCard } from "./HouseholdCard/HouseholdCard";

type Props = {
  items: HouseholdDto[];
  loading?: boolean;
  onDelete?: (h: HouseholdDto) => void;
  onOpen?: (h: HouseholdDto) => void;
};

export const HouseholdsList: React.FC<Props> = ({
  items,
  loading,
  onDelete,
  onOpen,
}) => {
  if (loading) {
    return (
      <Row xs={1} md={2} lg={3} className="g-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <Col key={i}>
            <div className="p-3 border rounded-4">
              <Placeholder as="p" animation="glow" className="mb-2">
                <Placeholder xs={6} />
              </Placeholder>
              <Placeholder as="p" animation="glow">
                <Placeholder xs={4} /> <Placeholder xs={2} />
              </Placeholder>
            </div>
          </Col>
        ))}
      </Row>
    );
  }

  if (!items?.length) {
    return <div className="text-muted">Поки що немає спільних накопичень.</div>;
  }

  return (
    <Row xs={1} md={2} lg={3} className="g-3">
      {items.map((it) => (
        <Col key={it.id}>
          <HouseholdCard item={it} onDelete={onDelete} onOpen={onOpen} />
        </Col>
      ))}
    </Row>
  );
};
