import React, { memo } from "react";
import { Card, Badge } from "react-bootstrap";
import { HouseholdDto } from "../../../api/households/householdsApi";
import { FiEye, FiTrash2 } from "react-icons/fi";
import { HouseholdBadges } from "../HouseholdBadges";
import { hasEditableRights } from "../../../utils/RightsUtils";
import IconButtonWithOverlay from "../../IconButtonWithOverlay/IconButtonWithOverlay";
import './HouseholdCard.css'

type Props = {
  item: HouseholdDto;
  onDelete?: (h: HouseholdDto) => void;
  onOpen?: (h: HouseholdDto) => void;
};

export const HouseholdCard: React.FC<Props> = memo(
  ({ item, onDelete, onOpen }) => {
    const accountsCount = item.accountsCount ?? 0;
    const membersCount = item.membersCount ?? 0;

    return (
      <Card className="shadow-sm border-0 hh-card">
        <Card.Body>
          <div className="d-flex justify-content-between align-items-start mb-2">
            <div>
              <Card.Title className="mb-1">{item.name}</Card.Title>
              {item.role && (
                <Badge bg="light" text="dark" className="border">
                  Роль: <strong className="ms-1">{item.role}</strong>
                </Badge>
              )}
            </div>

            <div className="d-flex align-items-center gap-2">
              {onOpen && (
                <IconButtonWithOverlay
                  id={`tt-open-${item.id}`}
                  title="Переглянути"
                  onClick={() => onOpen(item)}
                  variant="outline-secondary"
                  placement="top"
                >
                  <FiEye />
                </IconButtonWithOverlay>
              )}

              {onDelete && hasEditableRights(item.role) && (
                <IconButtonWithOverlay
                  id={`tt-del-${item.id}`}
                  title="Видалити"
                  onClick={() => onDelete(item)}
                  variant="outline-danger"
                  placement="top"
                >
                  <FiTrash2 />
                </IconButtonWithOverlay>
              )}
            </div>
          </div>

          <HouseholdBadges
            accountsCount={accountsCount}
            membersCount={membersCount}
          />
        </Card.Body>
      </Card>
    );
  }
);
