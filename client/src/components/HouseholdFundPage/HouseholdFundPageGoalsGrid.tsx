import React, { useState } from "react";
import { Card, Button, Form, Row, Col, ProgressBar, OverlayTrigger, Tooltip } from "react-bootstrap";
import { FiEdit2, FiCheck, FiX, FiTrash2, FiPlus } from "react-icons/fi";
import { HouseholdGoalDto, listHouseholdGoals, updateHouseholdGoal, createHouseholdGoal, deleteHouseholdGoal } from "../../api/households/householdGoalsApi";
import { TransactionDto } from "../../api/transactions/transactionsModels";
import show from "../../utils/SnackbarUtils";

interface Props {
  goals: HouseholdGoalDto[];
  canEdit: boolean;
  recent: TransactionDto[];
  hid: number;
  onGoalsUpdated: (items: HouseholdGoalDto[]) => void;
  onOpenPlanner: (goalId: number, preset?: { amount?: string; cron?: string }) => void;
  onSelectGoal: (goalId: string) => void;
  isOwner?: boolean;
}

const HouseholdFundPageGoalsGrid: React.FC<Props> = ({ goals, canEdit, recent, hid, onGoalsUpdated, onOpenPlanner, onSelectGoal, isOwner }) => {
  const [editingGoalId, setEditingGoalId] = useState<number | null>(null);
  const [draftName, setDraftName] = useState<string>("");
  const [draftTarget, setDraftTarget] = useState<string>("0");
  const [draftDue, setDraftDue] = useState<string>("");

  const [newName, setNewName] = useState<string>("");
  const [newTarget, setNewTarget] = useState<string>("");
  const [newDue, setNewDue] = useState<string>("");
  const [creating, setCreating] = useState<boolean>(false);

  const progressPct = (g: HouseholdGoalDto) => {
    const saved = parseFloat(g.savedAmount || "0");
    const target = parseFloat(g.targetAmount || "0");
    if (target <= 0) return 0;
    return Math.min(100, Math.round((saved / target) * 100));
  };

  const etaText = (g: HouseholdGoalDto) => {
    const remain = Math.max(0, parseFloat(g.targetAmount || "0") - parseFloat(g.savedAmount || "0"));
    if (remain <= 0) return "Готово";

    const last90 = recent.filter(
      (t) => t.date >= new Date(Date.now() - 90 * 24 * 3600 * 1000).toISOString().slice(0, 10)
    );

    const token = `goalid:${g.id}`;
    const name = (g.name || "").toLowerCase();
    const goalTx = last90.filter((t) => {
      if ((t as any).goalId && String((t as any).goalId) === String(g.id)) return true;
      const note = (t.note || "").toLowerCase();
      return note.includes(token) || note.includes(name);
    });

    const sum = goalTx.reduce((s, t) => s + (t.amount || 0), 0);
    const daily = sum / 90;
    if (daily <= 0.1) return "-";

    const days = Math.ceil(remain / daily);
    const eta = new Date(Date.now() + days * 24 * 3600 * 1000);
    return eta.toISOString().slice(0, 10);
  };

  const beginEdit = (g: HouseholdGoalDto) => {
    if (!canEdit) return;
    setEditingGoalId(g.id as number);
    setDraftName(g.name || "");
    setDraftTarget(g.targetAmount || "0");
    setDraftDue((g.dueDate || "").slice(0, 10));
  };

  const cancelEdit = () => {
    setEditingGoalId(null);
    setDraftName("");
    setDraftTarget("0");
    setDraftDue("");
  };

  const saveEdit = async (g: HouseholdGoalDto) => {
    if (!canEdit || editingGoalId == null) return;
    try {
      await updateHouseholdGoal(hid, g.id as number, {
        name: draftName || undefined,
        targetAmount: draftTarget || undefined,
        dueDate: draftDue || null,
      });
      const goalsResp = await listHouseholdGoals(hid, {
        page: 0,
        size: 200,
        sort: "dueDate,asc",
      });
      onGoalsUpdated(goalsResp.items);
      cancelEdit();
      show.success("Ціль оновлено");
    } catch {
      show.error("Не вдалося оновити ціль");
    }
  };

  const handleCreate = async () => {
    if (!isOwner) return;
    const amt = parseFloat(newTarget);
    if (!newName || !Number.isFinite(amt) || amt <= 0) return;
    try {
      setCreating(true);
      await createHouseholdGoal(hid, {
        name: newName,
        targetAmount: newTarget,
        dueDate: newDue || null,
      });
      const goalsResp = await listHouseholdGoals(hid, { page: 0, size: 200, sort: "dueDate,asc" });
      onGoalsUpdated(goalsResp.items);
      setNewName("");
      setNewTarget("");
      setNewDue("");
      show.success("Ціль створено");
    } catch {
      show.error("Не вдалося створити ціль");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (g: HouseholdGoalDto) => {
    if (!isOwner) return;
    const ok = window.confirm(`Видалити ціль "${g.name}"? Цю дію неможливо скасувати.`);
    if (!ok) return;
    try {
      await deleteHouseholdGoal(hid, g.id as number);
      const goalsResp = await listHouseholdGoals(hid, { page: 0, size: 200, sort: "dueDate,asc" });
      onGoalsUpdated(goalsResp.items);
      show.success("Ціль видалено");
    } catch {
      show.error("Не вдалося видалити ціль");
    }
  };

  return (
    <Row className="g-3">
      {goals.map((g) => {
        const isEditing = editingGoalId === g.id;
        return (
          <Col key={g.id} md={6} lg={4}>
            <Card className="shadow-sm border-0">
              <Card.Body>
                <div className="d-flex justify-content-between align-items-start mb-2">
                  {!isEditing ? (
                    <Card.Title className="mb-1">{g.name}</Card.Title>
                  ) : (
                    <Form.Control
                      size="sm"
                      value={draftName}
                      onChange={(e) => setDraftName(e.target.value)}
                      disabled={!canEdit}
                      placeholder="Назва цілі"
                      className="fw-semibold"
                    />
                  )}

                  <div className="d-flex gap-2">
                    {!isEditing ? (
                      <OverlayTrigger placement="top" overlay={<Tooltip>{canEdit ? "Редагувати" : "Без прав"}</Tooltip>}>
                        <span>
                          <Button size="sm" variant="outline-dark" onClick={() => beginEdit(g)} disabled={!canEdit} className="d-flex align-items-center">
                            <FiEdit2 />
                          </Button>
                        </span>
                      </OverlayTrigger>
                    ) : (
                      <>
                        <OverlayTrigger placement="top" overlay={<Tooltip>Зберегти</Tooltip>}>
                          <Button size="sm" variant="success" onClick={() => saveEdit(g)} className="d-flex align-items-center ms-2">
                            <FiCheck />
                          </Button>
                        </OverlayTrigger>
                        <OverlayTrigger placement="top" overlay={<Tooltip>Скасувати</Tooltip>}>
                          <Button size="sm" variant="outline-secondary" onClick={cancelEdit} className="d-flex align-items-center">
                            <FiX />
                          </Button>
                        </OverlayTrigger>
                      </>
                    )}
                    {isOwner && !isEditing && (
                      <OverlayTrigger placement="top" overlay={<Tooltip>Видалити</Tooltip>}>
                        <Button size="sm" variant="outline-danger" onClick={() => handleDelete(g)} className="d-flex align-items-center">
                          <FiTrash2 />
                        </Button>
                      </OverlayTrigger>
                    )}
                  </div>
                </div>

                <Row className="mb-2">
                  <Col xs={6}>
                    <small className="text-muted d-block">Ціль</small>
                    {!isEditing ? (
                      <strong>{parseFloat(g.targetAmount || "0").toFixed(2)}</strong>
                    ) : (
                      <Form.Control
                        size="sm"
                        type="number"
                        step="0.01"
                        value={draftTarget}
                        onChange={(e) => setDraftTarget(e.target.value)}
                        disabled={!canEdit}
                      />
                    )}
                  </Col>
                  <Col xs={6}>
                    <small className="text-muted d-block">Дедлайн</small>
                    {!isEditing ? (
                      <strong>{g.dueDate || "-"}</strong>
                    ) : (
                      <Form.Control size="sm" type="date" value={draftDue} onChange={(e) => setDraftDue(e.target.value)} disabled={!canEdit} />
                    )}
                  </Col>
                </Row>

                <div className="mb-2">
                  <small>Накопичено:</small> <strong>{parseFloat(g.savedAmount || "0").toFixed(2)}</strong>
                </div>

                <ProgressBar now={progressPct(g)} label={`${progressPct(g)}%`} className="mb-2" />
                <div className="mb-3">
                  <small>Орієнтовно завершення:</small> <strong>{etaText(g)}</strong>
                </div>

                <div className="d-flex gap-2">
                  <Button variant="outline-primary" size="sm" onClick={() => onOpenPlanner(g.id, { amount: "5000", cron: "0 0 1 * *" })}>
                    План поповнення
                  </Button>
                  <Button variant="outline-secondary" size="sm" onClick={() => onSelectGoal(String(g.id))}>
                    Переглянути внески
                  </Button>
                </div>
              </Card.Body>
            </Card>
          </Col>
        );
      })}

      {isOwner && (
        <Col md={6} lg={4}>
          <Card className="shadow-sm border-0 h-100">
            <Card.Body>
              <div className="d-flex justify-content-between align-items-center mb-2">
                <Card.Title className="mb-0">Нова ціль</Card.Title>
              </div>
              <Form.Group className="mb-2">
                <Form.Label className="small text-muted">Назва</Form.Label>
                <Form.Control size="sm" value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Наприклад: Нова кухня" />
              </Form.Group>
              <Row className="mb-2">
                <Col xs={6}>
                  <Form.Label className="small text-muted">Цільова сума</Form.Label>
                  <Form.Control size="sm" type="number" step="0.01" value={newTarget} onChange={(e) => setNewTarget(e.target.value)} placeholder="0.00" />
                </Col>
                <Col xs={6}>
                  <Form.Label className="small text-muted">Кінцева дата</Form.Label>
                  <Form.Control size="sm" type="date" value={newDue} onChange={(e) => setNewDue(e.target.value)} />
                </Col>
              </Row>
              <Button size="sm" variant="primary" className="d-flex align-items-center gap-1" onClick={handleCreate} disabled={creating || !newName || !newTarget}>
                <FiPlus /> Створити
              </Button>
            </Card.Body>
          </Card>
        </Col>
      )}
    </Row>
  );
};

export default HouseholdFundPageGoalsGrid;
