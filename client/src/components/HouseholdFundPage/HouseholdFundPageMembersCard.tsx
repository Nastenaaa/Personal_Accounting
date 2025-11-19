import React, { useMemo } from "react";
import { Card, Table, Button, OverlayTrigger, Tooltip, Badge } from "react-bootstrap";
import { HouseholdMemberDto } from "../../api/households/householdMembersApi";
import { FiTrash, FiPlus } from "react-icons/fi";
import { UserDto } from "../../api/auth/models/login";

interface Props {
  members: HouseholdMemberDto[];
  users: UserDto[];
  isOwner: boolean;            
  currentUserId: number;       
  onOpenAdd: () => void;
  onRemove: (userId: number) => void;
}

const HouseholdFundPageMembersCard: React.FC<Props> = ({
  members,
  users,
  isOwner,
  currentUserId,
  onOpenAdd,
  onRemove
}) => {
  const userMap = useMemo(() => {
    const m = new Map<string, UserDto>();
    users.forEach((u) => m.set(String(u.id), u));
    return m;
  }, [users]);

  return (
    <Card className="shadow-sm border-0">
      <Card.Body>
        <Card.Title className="d-flex justify-content-between align-items-center">
          <span>Учасники</span>
          {isOwner && (
            <OverlayTrigger placement="left" overlay={<Tooltip id="tt-add-member">Додати учасника</Tooltip>}>
              <span>
                <Button
                  size="sm"
                  variant="primary"
                  className="d-inline-flex align-items-center gap-1"
                  onClick={onOpenAdd}
                >
                  <FiPlus /> Додати
                </Button>
              </span>
            </OverlayTrigger>
          )}
        </Card.Title>

        <div style={{ maxHeight: 300, overflowY: "auto" }}>
          <Table size="sm" hover>
            <thead style={{ position: "sticky", top: 0, background: "var(--bs-body-bg)", zIndex: 1 }}>
              <tr>
                <th>Користувач</th>
                <th>Роль</th>
                {isOwner && <th className="text-end">Дії</th>}
              </tr>
            </thead>
            <tbody>
              {members.map((m) => {
                const u = userMap.get(String(m.userId));
                const label = u?.name || u?.email || m.userId;
                const isSelf = m.userId === currentUserId;

                const canRemove = isOwner && !isSelf;
                const removeBtn = (
                  <Button
                    size="sm"
                    variant="outline-danger"
                    className="d-inline-flex align-items-center gap-1"
                    onClick={() => onRemove(m.userId)}
                    disabled={!canRemove}
                  >
                    <FiTrash />
                    Видалити
                  </Button>
                );

                return (
                  <tr key={`${m.householdId}-${m.userId}`}>
                    <td>
                      {label} {isSelf && <Badge bg="secondary" className="ms-2">Ви</Badge>}
                    </td>
                    <td>{m.role}</td>
                    {isOwner && (
                      <td className="text-end">
                        {canRemove && (
                          removeBtn
                        ) }
                      </td>
                    )}
                  </tr>
                );
              })}

              {members.length === 0 && (
                <tr>
                  <td colSpan={isOwner ? 3 : 2} className="text-muted text-center">
                    Немає учасників
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>
      </Card.Body>
    </Card>
  );
};

export default HouseholdFundPageMembersCard;
