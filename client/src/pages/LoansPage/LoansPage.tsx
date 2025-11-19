import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Container, Row, Col, Button, Form, Spinner } from "react-bootstrap";
import { AccountDto, listAccounts } from "../../api/accounts/accountsApi";
import { ConfirmModal } from "../../components/ConfirmModal/ConfirmModal";
import PaginationComponent from "../../components/PaginationComponent/PaginationComponent";
import LoansList from "../../components/Loan/LoansList";
import { CreateLoanRequest, LoanDto, LoanKindDto, UpdateLoanRequest, createLoan, deleteLoan, listLoanKinds, listLoans, updateLoan } from "../../api/loans/loansApi";
import LoanUpsertModal from "../../components/Loan/LoanUpsertModal";
import show from "../../utils/SnackbarUtils";

const PAGE_SIZE = 10;

const LoansPage: React.FC = () => {
  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [loanKinds, setLoanKinds] = useState<LoanKindDto[]>([]);
  const [loans, setLoans] = useState<LoanDto[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const [accountId, setAccountId] = useState<string>("");

  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<LoanDto | null>(null);

  const [confirmOpen, setConfirmOpen] = useState(false);
  const [toDelete, setToDelete] = useState<LoanDto | null>(null);
  const [deleting, setDeleting] = useState(false);

  const accountMap = useMemo(() => Object.fromEntries(accounts.map(a => [a.id, a.name])), [accounts]);
  const loanKindMap = useMemo(() => Object.fromEntries(loanKinds.map(k => [k.code, k.name])), [loanKinds]);

  const fetchLookups = useCallback(async () => {
    const [acc, kinds] = await Promise.all([
      listAccounts({ page: 0, size: 200 }),
      listLoanKinds(),
    ]);
    setAccounts(acc.items);
    setLoanKinds(kinds);
  }, []);

  const fetchLoans = useCallback(async () => {
    setLoading(true);
    try {
      const resp = await listLoans({ page: Math.max(0, currentPage - 1), size: PAGE_SIZE, accountId: accountId ? Number(accountId) : undefined });
      setLoans(resp.items);
      const pages = Math.ceil((resp.total || 0) / (resp.size || PAGE_SIZE));
      setTotalPages(pages);
    } finally {
      setLoading(false);
    }
  }, [currentPage, accountId]);

  useEffect(() => { fetchLookups(); }, [fetchLookups]);
  useEffect(() => { fetchLoans(); }, [fetchLoans]);

  const handlePageChange = (p: number) => { setCurrentPage(p); };

  const onAdd = () => { setEditing(null); setShowModal(true); };
  const onEdit = (l: LoanDto) => { setEditing(l); setShowModal(true); };
  const onDelete = (l: LoanDto) => { setToDelete(l); setConfirmOpen(true); };

  const handleCreate = async (req: CreateLoanRequest) => {
    try {
      await createLoan(req);
      show.success("Створено запис про позику/вклад");
      setShowModal(false);
      await fetchLoans();
    } catch { /* handled by interceptor */ }
  };

  const handleUpdate = async (id: number, req: UpdateLoanRequest) => {
    try {
      await updateLoan(id, req);
      show.success("Оновлено запис");
      setShowModal(false);
      setEditing(null);
      await fetchLoans();
    } catch {}
  };

  const confirmDelete = async () => {
    if (!toDelete) return;
    try {
      setDeleting(true);
      await deleteLoan(toDelete.id);
      show.success("Видалено запис");
      setConfirmOpen(false);
      setToDelete(null);
      await fetchLoans();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <Container>
      <div className="d-flex align-items-center justify-content-between mb-3">
        <h4 className="m-0">Кредити та Вклади</h4>
        <div className="d-flex align-items-center gap-2">
          <Form.Select
            size="sm"
            value={accountId}
            onChange={e => { setAccountId(e.target.value); setCurrentPage(1); }}
          >
            <option value="">Всі рахунки</option>
            {accounts.map(a => (
              <option key={a.id} value={a.id}>{a.name}</option>
            ))}
          </Form.Select>
          <Button variant="primary" onClick={onAdd}>Додати</Button>
        </div>
      </div>

      {loading ? (
        <Row className="justify-content-center mt-4"><Col xs="auto"><Spinner animation="border" /></Col></Row>
      ) : (
        <>
          <LoansList
            items={loans}
            onEdit={onEdit}
            onDelete={onDelete}
            getAccountNameById={(id) => accountMap[id]}
            getLoanKindNameByCode={(code) => loanKindMap[code]}
          />
          {totalPages > 1 && (
            <div className="mt-3">
              <PaginationComponent currentPage={currentPage} totalPages={totalPages} handlePageChange={handlePageChange} />
            </div>
          )}
          {!loans.length && (
            <div className="d-flex justify-content-center align-items-center mt-4">
              <h5 className="text-muted">Записів не знайдено</h5>
            </div>
          )}
        </>
      )}

      <LoanUpsertModal
        show={showModal}
        onClose={() => { setShowModal(false); setEditing(null); }}
        onCreate={handleCreate}
        onUpdate={handleUpdate}
        initial={editing}
        accounts={accounts}
      />

      <ConfirmModal
        show={confirmOpen}
        onClose={() => { setConfirmOpen(false); setToDelete(null); }}
        onConfirm={confirmDelete}
        title="Підтвердження"
        message={
          <div>
            Ви дійсно хочете видалити запис про позику/вклад?
          </div>
        }
        loading={deleting}
      />
    </Container>
  );
};

export default LoansPage;

