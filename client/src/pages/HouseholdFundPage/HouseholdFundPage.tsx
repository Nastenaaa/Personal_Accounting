import React, { useEffect, useMemo, useState, useCallback } from "react";
import { useParams } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Tabs,
  Tab,
  Button,
  ButtonGroup,
  Spinner,
  Badge,
} from "react-bootstrap";
import { getHousehold } from "../../api/households/householdsApi";
import {
  listHouseholdGoals,
  HouseholdGoalDto,
} from "../../api/households/householdGoalsApi";
import {
  listAccounts,
  AccountDto as BaseAccountDto,
  attachAccountToHousehold,
  detachAccountFromHousehold,
} from "../../api/accounts/accountsApi";
import {
  listTransactions,
  createTransaction,
} from "../../api/transactions/transactionsApi";
import { TransactionDto } from "../../api/transactions/transactionsModels";
import { listCategories, CategoryDto } from "../../api/categories/categoriesApi";
import { createRecurringRule } from "../../api/recurring/recurringApi";
import {
  listHouseholdMembers,
  HouseholdMemberDto,
} from "../../api/households/householdMembersApi";
import { useAppSelector } from "../../redux/hooks";
import show from "../../utils/SnackbarUtils";

import HouseholdFundPageHeader from "../../components/HouseholdFundPage/HouseholdFundPageHeader";
import HouseholdFundPageMembersCard from "../../components/HouseholdFundPage/HouseholdFundPageMembersCard";
import HouseholdFundPageAddMemberModal from "../../components/HouseholdFundPage/HouseholdFundPageAddMemberModal";
import HouseholdFundPageAccountsCard from "../../components/HouseholdFundPage/HouseholdFundPageAccountsCard";
import HouseholdFundPageGoalsGrid from "../../components/HouseholdFundPage/HouseholdFundPageGoalsGrid";
import HouseholdFundPageDonutCard from "../../components/HouseholdFundPage/HouseholdFundPageDonutCard";
import HouseholdFundPageRecentCard from "../../components/HouseholdFundPage/HouseholdFundPageRecentCard";
import HouseholdFundPagePlannerModal from "../../components/HouseholdFundPage/HouseholdFundPagePlannerModal";
import HouseholdFundPageAttachModal from "../../components/HouseholdFundPage/HouseholdFundPageAttachModal";
import HouseholdFundPageDetachModal from "../../components/HouseholdFundPage/HouseholdFundPageDetachModal";
import HouseholdFundPageFundModal from "../../components/HouseholdFundPage/HouseholdFundPageFundModal";
import { listUsers } from "../../api/users/usersApi";
import {
  addHouseholdMember,
  removeHouseholdMember,
} from "../../api/households/householdMembersApi";
import { UserDto } from "../../api/auth/models/login";

type AccountDto = BaseAccountDto & {
  state?: { code: string };
  type?: { code: string };
};

const HouseholdFundPage: React.FC = () => {
  const { householdId } = useParams<{ householdId: string }>();
  const hid = Number(householdId);
  const currentUserId = useAppSelector((s) => s.auth.user?.id);

  const [householdName, setHouseholdName] = useState<string>("");
  const [householdRole, setHouseholdRole] = useState<string | null>(null);
  const canEdit = householdRole === "OWNER" || householdRole === "MEMBER";

  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [goals, setGoals] = useState<HouseholdGoalDto[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [members, setMembers] = useState<HouseholdMemberDto[]>([]);
  const [users, setUsers] = useState<UserDto[]>([]);
  const [activeTab, setActiveTab] = useState<string>("overview");

  const [addOpen, setAddOpen] = useState<boolean>(false);
  const [addSelectedUserId, setAddSelectedUserId] = useState<string>("");
  const [addTypedUserId, setAddTypedUserId] = useState<string>("");
  const [addSelectedRole, setAddSelectedRole] = useState<string>("MEMBER");

  const [recent, setRecent] = useState<TransactionDto[]>([]);
  const [selectedGoalId, setSelectedGoalId] = useState<string>("");

  const [plannerOpen, setPlannerOpen] = useState<boolean>(false);
  const [plannerGoalId, setPlannerGoalId] = useState<string>("");
  const [plannerAmount, setPlannerAmount] = useState<string>("5000");
  const [plannerCron, setPlannerCron] = useState<string>("0 0 1 * *");
  const [plannerAccountId, setPlannerAccountId] = useState<string>("");
  const [plannerCategoryId, setPlannerCategoryId] = useState<string>("");
  const [incomeCategories, setIncomeCategories] = useState<CategoryDto[]>([]);

  const [fundOpen, setFundOpen] = useState<boolean>(false);
  const [fundGoalId, setFundGoalId] = useState<string>("");
  const [fundAccountId, setFundAccountId] = useState<string>("");
  const [fundAmount, setFundAmount] = useState<string>("");
  const [fundDate, setFundDate] = useState<string>(
    new Date().toISOString().slice(0, 10)
  );
  const [fundNote, setFundNote] = useState<string>("");

  const [attachOpen, setAttachOpen] = useState<boolean>(false);
  const [availableAccounts, setAvailableAccounts] = useState<AccountDto[]>([]);
  const [selectedAccountToAttach, setSelectedAccountToAttach] =
    useState<string>("");

  const [detachOpen, setDetachOpen] = useState<boolean>(false);
  const [detachingId, setDetachingId] = useState<number | null>(null);
  const [detaching, setDetaching] = useState<boolean>(false);

  const refreshHouseholdAccounts = useCallback(
    async (withFilterActive = true) => {
      const accResp = await listAccounts({ page: 0, size: 500 });
      const items = accResp.items as AccountDto[];
      const filtered = items.filter(
        (a) =>
          a.householdId === hid &&
          (!withFilterActive ||
            (a.state?.code ? a.state.code === "ACTIVE" : true))
      );
      setAccounts(filtered);
      return filtered;
    },
    [hid]
  );

  useEffect(() => {
    const load = async () => {
      if (!hid) return;
      setLoading(true);
      try {
        const hh = await getHousehold(hid);
        setHouseholdName(hh.name);
        setHouseholdRole(hh.role ?? null);

        const householdAccs = await refreshHouseholdAccounts();

        const goalsResp = await listHouseholdGoals(hid, {
          page: 0,
          size: 200,
          sort: "dueDate,asc",
        });
        setGoals(goalsResp.items);

        const membersResp = await listHouseholdMembers(hid, {
          page: 0,
          size: 200,
        });
        setMembers(membersResp.items);

        try {
          const u = await listUsers({ page: 0, size: 500, sort: "name,asc" });
          setUsers(u.items);
        } catch {}

        const recentAll: TransactionDto[] = [];
        await Promise.all(
          householdAccs.map(async (a) => {
            try {
              const tx = await listTransactions({
                page: 0,
                size: 20,
                sort: "date,desc",
                accountId: a.id,
                amountMin: "0.01",
              });
              recentAll.push(...tx.items);
            } catch {
            }
          })
        );
        const seen = new Set<number>();
        const dedup = recentAll.filter((t) =>
          seen.has(t.id) ? false : (seen.add(t.id), true)
        );
        dedup.sort((x, y) => y.date.localeCompare(x.date));
        const onlyContributions = dedup.filter((t) => t.goalId != null);
        setRecent(onlyContributions.slice(0, 20));

        const catResp = await listCategories({
          page: 0,
          size: 200,
          categoryType: "INCOME",
        });
        setIncomeCategories(catResp.items);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [hid, refreshHouseholdAccounts]);

  useEffect(() => {
    const loadAvailable = async () => {
      if (!attachOpen) return;
      const resp = await listAccounts({ page: 0, size: 500 });
      const items = resp.items as AccountDto[];
      const mine = currentUserId
        ? items.filter((a) => String(a.userId) === String(currentUserId))
        : items;
      const notInHousehold = mine.filter((a) => a.householdId == null);
      setAvailableAccounts(notInHousehold);
      if (notInHousehold.length > 0)
        setSelectedAccountToAttach(String(notInHousehold[0].id));
      else setSelectedAccountToAttach("");
    };
    loadAvailable();
  }, [attachOpen, hid, currentUserId]);

  const attachAccount = async () => {
    if (!selectedAccountToAttach) return;
    const id = Number(selectedAccountToAttach);
    try {
      await attachAccountToHousehold(id, hid);
      await refreshHouseholdAccounts();
      setAttachOpen(false);
      show.success("Рахунок додано до фонду");
      setActiveTab("accounts");
    } catch (e) {
      show.error("Не вдалося додати рахунок. Спробуйте ще раз.");
    }
  };

  const openDetach = (accountId: number) => {
    setDetachingId(accountId);
    setDetachOpen(true);
  };

  const confirmDetach = async () => {
    if (!detachingId) return;
    try {
      setDetaching(true);
      await detachAccountFromHousehold(detachingId);
      await refreshHouseholdAccounts();
      show.success("Рахунок від’єднано від фонду");
    } catch (e) {
      show.error("Помилка від’єднання рахунку");
    } finally {
      setDetaching(false);
      setDetachOpen(false);
      setDetachingId(null);
    }
  };

  const refreshMembers = useCallback(async () => {
    try {
      const membersResp = await listHouseholdMembers(hid, {
        page: 0,
        size: 200,
      });
      setMembers(membersResp.items);
    } catch {}
  }, [hid]);

  const handleAddMember = async (userId: number, role: string) => {
    try {
      await addHouseholdMember(hid, { userId, role });
      await refreshMembers();
      show.success("Учасника додано");
    } catch {
      show.error("Не вдалося додати учасника");
    }
  };

  const handleRemoveMember = async (userId: number) => {
    try {
      await removeHouseholdMember(hid, userId);
      await refreshMembers();
      show.success("Учасника видалено");
    } catch {
      show.error("Не вдалося видалити учасника");
    }
  };

  const balancesByCurrency = useMemo(() => {
    const map = new Map<string, number>();
    for (const a of accounts) {
      const v = parseFloat(a.balance);
      if (!Number.isFinite(v)) continue;
      map.set(a.currency, (map.get(a.currency) || 0) + v);
    }
    return Array.from(map.entries()).map(([currency, total]) => ({
      currency,
      total,
    }));
  }, [accounts]);

  const donutData = useMemo(() => {
    const sum = accounts.reduce(
      (acc, a) => acc + (parseFloat(a.balance) || 0),
      0
    );
    if (sum <= 0) return [] as { name: string; value: number }[];
    return accounts.map((a) => ({
      name: a.name,
      value: Math.max(0, parseFloat(a.balance) || 0),
    }));
  }, [accounts]);

  const filteredRecent = useMemo(() => {
    if (!selectedGoalId) return recent;
    return recent.filter((t) => String(t.goalId || "") === selectedGoalId);
  }, [recent, selectedGoalId]);

  const openPlanner = (
    goalId: number,
    preset?: { amount?: string; cron?: string }
  ) => {
    setPlannerGoalId(String(goalId));
    setPlannerAmount(preset?.amount || "5000");
    setPlannerCron(preset?.cron || "0 0 1 * *");
    setPlannerAccountId("");
    setPlannerCategoryId("");
    setPlannerOpen(true);
    setActiveTab("goals");
  };

  const submitPlanner = async () => {
    const g = goals.find((x) => String(x.id) === plannerGoalId);
    if (
      !g ||
      !plannerAccountId ||
      !plannerCategoryId ||
      !plannerAmount ||
      !plannerCron
    )
      return;
    try {
      await createRecurringRule({
        accountId: Number(plannerAccountId),
        categoryId: Number(plannerCategoryId),
        amount: plannerAmount,
        note: `GoalId:${g.id} Goal: ${g.name}`,
        cron: plannerCron,
        timezone: "Europe/Kyiv",
        active: true,
      });
      setPlannerOpen(false);
      show.success("Правило створено");
    } catch {
      show.error("Не вдалося створити правило");
    }
  };

  const openFund = (presetGoalId?: number) => {
    if (presetGoalId) setFundGoalId(String(presetGoalId));
    else setFundGoalId("");
    setFundAccountId(accounts[0]?.id ? String(accounts[0].id) : "");
    setFundAmount("");
    setFundDate(new Date().toISOString().slice(0, 10));
    setFundNote("");
    setFundOpen(true);
  };

  const submitFund = async () => {
    const gid = Number(fundGoalId);
    const aid = Number(fundAccountId);
    const amt = parseFloat(fundAmount);
    if (
      !Number.isFinite(gid) ||
      !Number.isFinite(aid) ||
      !Number.isFinite(amt) ||
      amt <= 0 ||
      !fundDate
    )
      return;
    try {
      const goal = goals.find((g) => String(g.id) === String(gid));
      const noteTag = goal?.name;
      const goalTag = `GoalId:${gid}`;
      const baseNote = fundNote ? `${fundNote} | ${noteTag}` : noteTag;
      const commonNote = baseNote ? `${goalTag} ${baseNote}` : goalTag;

      await createTransaction({
        accountId: aid,
        amount: -amt,
        date: fundDate,
        note: `Зняття - ${commonNote}`,
      });

      await createTransaction({
        accountId: aid,
        amount: amt,
        date: fundDate,
        note: `Поповнення - ${commonNote}`,
        goalId: gid,
      });

      const goalsResp = await listHouseholdGoals(hid, {
        page: 0,
        size: 200,
        sort: "dueDate,asc",
      });
      setGoals(goalsResp.items);
      setFundOpen(false);
      show.success("Поповнення цілі виконано");
      setActiveTab("goals");
    } catch {
      show.error("Не вдалося поповнити ціль");
    }
  };

  const counts = useMemo(
    () => ({
      goals: goals.length,
      accounts: accounts.length,
      members: members.length,
      recent: filteredRecent.length,
    }),
    [goals.length, accounts.length, members.length, filteredRecent.length]
  );

  if (!hid)
    return <Container className="mt-4">Невірний ідентифікатор фонду</Container>;

  return (
    <Container className="mt-4">
      {/* Хедер + панель дій */}
      <Row className="align-items-end mb-3 gy-2">
        <Col>
          <HouseholdFundPageHeader
            householdName={householdName}
            householdRole={householdRole}
            balancesByCurrency={balancesByCurrency}
          />
        </Col>
        {canEdit && (
          <Col xs="auto" className="d-flex justify-content-end">
            <ButtonGroup>
              <Button variant="outline-secondary" onClick={() => setAttachOpen(true)}>
                Приєднати рахунок
              </Button>
              <Button variant="primary" onClick={() => openFund()}>
                Поповнити ціль
              </Button>
            </ButtonGroup>
          </Col>
        )}
      </Row>

      {/* Вкладки для спрощення навігації */}
      <Tabs
        id="household-fund-tabs"
        activeKey={activeTab}
        onSelect={(k) => k && setActiveTab(k)}
        className="mb-3"
      >
        <Tab
          eventKey="overview"
          title={
            <>
              Огляд
            </>
          }
        >
          <Row className="g-3">
            <Col md={7}>
              <HouseholdFundPageGoalsGrid
                goals={goals}
                canEdit={canEdit}
                recent={recent}
                hid={hid}
                isOwner={householdRole === "OWNER"}
                onGoalsUpdated={(items) => setGoals(items)}
                onOpenPlanner={openPlanner}
                onSelectGoal={(id) => setSelectedGoalId(id)}
              />
            </Col>
            <Col md={5}>
              <HouseholdFundPageDonutCard donutData={donutData} />
              <div className="mt-3">
                <HouseholdFundPageRecentCard
                  goals={goals}
                  selectedGoalId={selectedGoalId}
                  onChangeSelectedGoal={(id) => setSelectedGoalId(id)}
                  filteredRecent={filteredRecent}
                />
              </div>
            </Col>
          </Row>
        </Tab>

        <Tab
          eventKey="goals"
          title={
            <>
              Цілі{" "}
              <Badge bg="secondary" pill>
                {counts.goals}
              </Badge>
            </>
          }
        >
          <Row className="g-3">
            <Col>
              <HouseholdFundPageGoalsGrid
                goals={goals}
                canEdit={canEdit}
                recent={recent}
                hid={hid}
                isOwner={householdRole === "OWNER"}
                onGoalsUpdated={(items) => setGoals(items)}
                onOpenPlanner={openPlanner}
                onSelectGoal={(id) => setSelectedGoalId(id)}
              />
            </Col>
          </Row>
        </Tab>

        <Tab
          eventKey="accounts"
          title={
            <>
              Рахунки{" "}
              <Badge bg="secondary" pill>
                {counts.accounts}
              </Badge>
            </>
          }
        >
          <Row className="g-3">
            <Col>
              <HouseholdFundPageAccountsCard
                accounts={accounts}
                canEdit={canEdit}
                loading={loading}
                onAttachClick={() => setAttachOpen(true)}
                onRequestDetach={openDetach}
              />
            </Col>
          </Row>
        </Tab>

        <Tab
          eventKey="members"
          title={
            <>
              Учасники{" "}
              <Badge bg="secondary" pill>
                {counts.members}
              </Badge>
            </>
          }
        >
          <Row className="g-3">
            <Col md={7}>
              <HouseholdFundPageMembersCard
                members={members}
                users={users}
                isOwner={householdRole === "OWNER"}
                onOpenAdd={() => setAddOpen(true)}
                onRemove={handleRemoveMember}
                currentUserId={Number(currentUserId)}
              />
            </Col>
            <Col md={5}>
              <HouseholdFundPageDonutCard donutData={donutData} />
            </Col>
          </Row>
        </Tab>

        <Tab
          eventKey="activity"
          title={
            <>
              Активність{" "}
              <Badge bg="secondary" pill>
                {counts.recent}
              </Badge>
            </>
          }
        >
          <Row className="g-3">
            <Col md={7}>
              <HouseholdFundPageRecentCard
                goals={goals}
                selectedGoalId={selectedGoalId}
                onChangeSelectedGoal={(id) => setSelectedGoalId(id)}
                filteredRecent={filteredRecent}
              />
            </Col>
            <Col md={5}>
              <HouseholdFundPageDonutCard donutData={donutData} />
            </Col>
          </Row>
        </Tab>
      </Tabs>

      {/* Модалки */}
      <HouseholdFundPagePlannerModal
        show={plannerOpen}
        onHide={() => setPlannerOpen(false)}
        goals={goals}
        accounts={accounts}
        incomeCategories={incomeCategories}
        plannerGoalId={plannerGoalId}
        plannerAccountId={plannerAccountId}
        plannerCategoryId={plannerCategoryId}
        plannerAmount={plannerAmount}
        plannerCron={plannerCron}
        setPlannerGoalId={setPlannerGoalId}
        setPlannerAccountId={setPlannerAccountId}
        setPlannerCategoryId={setPlannerCategoryId}
        setPlannerAmount={setPlannerAmount}
        setPlannerCron={setPlannerCron}
        onSubmit={submitPlanner}
        submitDisabled={
          !plannerGoalId ||
          !plannerAccountId ||
          !plannerCategoryId ||
          !plannerAmount ||
          !plannerCron
        }
      />

      <HouseholdFundPageFundModal
        show={fundOpen}
        onHide={() => setFundOpen(false)}
        goals={goals}
        accounts={accounts}
        fundGoalId={fundGoalId}
        fundAccountId={fundAccountId}
        fundAmount={fundAmount}
        fundDate={fundDate}
        fundNote={fundNote}
        setFundGoalId={setFundGoalId}
        setFundAccountId={setFundAccountId}
        setFundAmount={setFundAmount}
        setFundDate={setFundDate}
        setFundNote={setFundNote}
        onSubmit={submitFund}
        submitDisabled={
          !fundGoalId ||
          !fundAccountId ||
          !fundAmount ||
          parseFloat(fundAmount) <= 0 ||
          !fundDate
        }
      />

      {householdRole === "OWNER" && (
        <HouseholdFundPageAddMemberModal
          show={addOpen}
          onHide={() => {
            setAddOpen(false);
            setAddSelectedUserId("");
            setAddSelectedRole("MEMBER");
          }}
          users={users.filter(
            (u) => !members.some((m) => String(m.userId) === String(u.id))
          )}
          selectedUserId={addSelectedUserId}
          setSelectedUserId={setAddSelectedUserId}
          selectedRole={addSelectedRole}
          setSelectedRole={setAddSelectedRole}
          onSubmit={async () => {
            const v = addSelectedUserId || addTypedUserId;
            const uid = Number(v);
            if (!v || !Number.isFinite(uid)) return;
            await handleAddMember(uid, addSelectedRole);
            setAddOpen(false);
            setAddSelectedUserId("");
            setAddTypedUserId("");
            setAddSelectedRole("MEMBER");
          }}
          submitDisabled={!addSelectedUserId && !addTypedUserId}
        />
      )}

      <HouseholdFundPageAttachModal
        show={attachOpen}
        onHide={() => setAttachOpen(false)}
        householdName={householdName}
        availableAccounts={availableAccounts}
        selectedAccountToAttach={selectedAccountToAttach}
        setSelectedAccountToAttach={setSelectedAccountToAttach}
        onSubmit={attachAccount}
        submitDisabled={!selectedAccountToAttach}
      />

      <HouseholdFundPageDetachModal
        show={detachOpen}
        onHide={() => setDetachOpen(false)}
        householdName={householdName}
        detaching={detaching}
        onConfirm={confirmDetach}
      />

      {loading && (
        <div className="mt-3 text-muted d-flex align-items-center">
          <Spinner animation="border" size="sm" className="me-2" />
          Завантаження...
        </div>
      )}
    </Container>
  );
};

export default HouseholdFundPage;
