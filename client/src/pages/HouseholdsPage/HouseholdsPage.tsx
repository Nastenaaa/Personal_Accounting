import { useMemo, useState, useEffect } from "react";
import { Container } from "react-bootstrap";
import { useSelector } from "react-redux";
import { HouseholdDto, listHouseholds, createHousehold, deleteHousehold } from "../../api/households/householdsApi";
import { ConfirmModal } from "../../components/ConfirmModal/ConfirmModal";
import { HouseholdCreateModal } from "../../components/Household/HouseholdCreateModal";
import { HouseholdsList } from "../../components/Household/HouseholdsList";
import { RootState } from "../../redux/store";
import { hasEditableRights } from "../../utils/RightsUtils";
import { HouseholdsPageHeader } from "./HouseholdsPageHeader";
import { useNavigate } from "react-router";

export const HouseholdsPage: React.FC = () => {
  const userIdStr = useSelector((s: RootState) => s.auth.user?.id);
  const userId = useMemo(() => (userIdStr ? Number(userIdStr) : null), [userIdStr]);
  const navigate = useNavigate();

  const [loading, setLoading] = useState<boolean>(true);
  const [items, setItems] = useState<HouseholdDto[]>([]);

  const [hhModalOpen, setHhModalOpen] = useState<boolean>(false);
  const [hhName, setHhName] = useState<string>("");

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [pendingDelete, setPendingDelete] = useState<HouseholdDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const load = async () => {
      if (!userId) return;
      setLoading(true);
      try {
        const hhPage = await listHouseholds({ page: 0, size: 200, sort: "name,asc" });
        setItems(hhPage.items as HouseholdDto[]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [userId]);

  const reloadHouseholds = async () => {
    setLoading(true);
    try {
      const hhPage = await listHouseholds({ page: 0, size: 200, sort: "name,asc" });
      setItems(hhPage.items as HouseholdDto[]);
    } finally {
      setLoading(false);
    }
  };

  const askDelete = (h: HouseholdDto) => {
    if (!hasEditableRights(h.role)) return;
    setPendingDelete(h);
    setConfirmOpen(true);
  };

  const confirmDelete = async () => {
    if (!pendingDelete) return;
    setDeleting(true);
    try {
      await deleteHousehold(pendingDelete.id);
      await reloadHouseholds();
    } finally {
      setDeleting(false);
      setConfirmOpen(false);
      setPendingDelete(null);
    }
  };

  return (
    <Container>
      <HouseholdsPageHeader
        onOpenCreate={() => {
          setHhName("");
          setHhModalOpen(true);
        }}
      />

      <HouseholdsList
        items={items}
        loading={loading}
        onDelete={askDelete}
        onOpen={(h) => {
          navigate(`/households/${h.id}/fund`);
        }}
      />

      {loading && <div className="mt-3 text-muted">Завантаження...</div>}

      <HouseholdCreateModal
        show={hhModalOpen}
        name={hhName}
        setName={setHhName}
        onClose={() => setHhModalOpen(false)}
        onCreate={async () => {
          if (!hhName) return;
          await createHousehold({ name: hhName });
          setHhModalOpen(false);
          await reloadHouseholds();
        }}
      />

      <ConfirmModal
        show={confirmOpen}
        title="Видалити спільне накопичення?"
        message={
          <>
            Дію неможливо скасувати. <strong>{pendingDelete?.name}</strong> буде видалено
          </>
        }
        confirmText="Так, видалити"
        confirmVariant="danger"
        onConfirm={confirmDelete}
        onClose={() => {
          if (deleting) return;
          setConfirmOpen(false);
          setPendingDelete(null);
        }}
        loading={deleting}
      />
    </Container>
  );
};

export default HouseholdsPage;
