import React, { memo } from "react";
import { Badge } from "react-bootstrap";

export const HouseholdBadges: React.FC<{
  accountsCount: number;
  membersCount: number;
}> = memo(({ accountsCount, membersCount }) => (
  <div className="d-flex flex-wrap gap-2 mb-3">
    <Badge bg="secondary" className="hh-badge">
      Рахунків: <span className="ms-1 fw-semibold">{accountsCount}</span>
    </Badge>
    <Badge bg="secondary" className="hh-badge">
      Учасників: <span className="ms-1 fw-semibold">{membersCount}</span>
    </Badge>
  </div>
));
