import { useCallback, useEffect, useMemo, useState } from "react";
import { Container } from "react-bootstrap";
import { useSelector } from "react-redux";
import {
  AccountDto,
  CreateAccountRequest,
  UpdateAccountRequest,
  createAccount,
  listAccounts,
  updateAccount,
} from "../../api/accounts/accountsApi";
import { PageResponse } from "../../api/pageResponse";
import AccountsList from "../../components/Account/AccountsList";
import AccountUpsertModal from "../../components/Account/AccountUpsertModal";
import { RootState } from "../../redux/store";
import AccountsPageHeader from "./AccountsPageHeader";

const AccountsPage: React.FC = () => {
  const userIdStr = useSelector((s: RootState) => s.auth.user?.id);
  const userId = useMemo(() => (userIdStr ? Number(userIdStr) : null), [userIdStr]);

  const [loading, setLoading] = useState<boolean>(true);
  const [items, setItems] = useState<AccountDto[]>([]);

  const [upsertOpen, setUpsertOpen] = useState(false);
  const [editing, setEditing] = useState<AccountDto | null>(null);

  const loadAccounts = useCallback(async () => {
    setLoading(true);
    try {
      const resp: PageResponse<AccountDto> = await listAccounts({ page: 0, size: 500, sort: "name,asc" });
      setItems(resp.items);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!userId) return;
    loadAccounts();
  }, [userId, loadAccounts]);

  const handleCreate = async (req: CreateAccountRequest) => {
    await createAccount(req);
    setUpsertOpen(false);
    await loadAccounts();
  };

  const handleUpdate = async (id: number, req: UpdateAccountRequest) => {
    await updateAccount(id, req);
    setUpsertOpen(false);
    setEditing(null);
    await loadAccounts();
  };

  return (
    <Container>
      <AccountsPageHeader
        onOpenCreate={() => {
          setEditing(null);
          setUpsertOpen(true);
        }}
      />

      <AccountsList
        items={items}
        loading={loading}
        onEdit={(a) => {
          setEditing(a);
          setUpsertOpen(true);
        }}
      />

      {userId && (
        <AccountUpsertModal
          show={upsertOpen}
          onClose={() => {
            setUpsertOpen(false);
            setEditing(null);
          }}
          onCreate={handleCreate}
          onUpdate={handleUpdate}
          initial={editing}
          userId={userId}
        />
      )}
    </Container>
  );
};

export default AccountsPage;

