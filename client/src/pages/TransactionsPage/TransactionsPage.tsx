import { useState, useEffect, useMemo, useCallback } from "react";
import { Container, Row, Col, Spinner } from "react-bootstrap";
import { AccountDto, listAccounts } from "../../api/accounts/accountsApi";
import {
  CategoryDto,
  CategoryTypeDto,
  listCategoryTypes,
  listCategories,
} from "../../api/categories/categoriesApi";
  import {
    listTransactions,
    createTransaction,
    deleteTransaction,
    updateTransaction,
    exportTransactionsExcel,
    importTransactionsExcel,
    uploadTransactionAttachments,
  } from "../../api/transactions/transactionsApi";
import {
  TransactionDto,
  FilterTransactionsRequest,
  CreateTransactionRequest,
  UpdateTransactionRequest,
} from "../../api/transactions/transactionsModels";
import PaginationComponent from "../../components/PaginationComponent/PaginationComponent";
import TransactionUpsertModal from "../../components/Transaction/TransactionUpsertModal";
import TransactionList from "../../components/Transaction/TransactionList";
import TransactionHeaderBar from "../../components/Transaction/TransactionHeaderBar";
import TransactionsFilters from "../../components/Transaction/TransactionsFilters";
import "./TransactionsPage.css";
import { TransactionTotalsGrid } from "../../components/Transaction/TransactionTotalsGrid";
import show from "../../utils/SnackbarUtils";

const PAGE_SIZE = 10;

function useDebounced<T>(value: T, delay = 400) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}

const TransactionsPage: React.FC = () => {
  const [transactions, setTransactions] = useState<TransactionDto[]>([]);
  const [totals, setTotals] = useState<
    { currency: string; income: string; expense: string; net: string }[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(false);

  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearch = useDebounced(searchTerm);

  const [sort, setSort] = useState<string | undefined>(undefined);

  const [accountId, setAccountId] = useState("");
  const [categoryType, setCategoryType] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [amountMin, setAmountMin] = useState("");
  const [amountMax, setAmountMax] = useState("");

  const [accounts, setAccounts] = useState<AccountDto[]>([]);
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [categoryTypes, setCategoryTypes] = useState<CategoryTypeDto[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState<TransactionDto | null>(null);
  const [exporting, setExporting] = useState(false);
  const [importing, setImporting] = useState(false);

  const accountMap = useMemo(
    () => Object.fromEntries(accounts.map((a) => [a.id, a.name])),
    [accounts]
  );
  const categoryMap = useMemo(
    () => Object.fromEntries(categories.map((c) => [c.id, c.name])),
    [categories]
  );

  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    try {
      const req: FilterTransactionsRequest = {
        page: Math.max(0, currentPage - 1),
        size: PAGE_SIZE,
        sort,
        accountId: accountId ? Number(accountId) : undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        categoryType,
        dateFrom,
        dateTo,
        amountMin,
        amountMax,
        q: debouncedSearch,
      };
      const response = await listTransactions(req);
      setTransactions(response.items);
      setTotals(response.totals || []);
      const pages = Math.ceil(
        (response.total || 0) / (response.size || PAGE_SIZE)
      );
      setTotalPages(pages);
    } finally {
      setLoading(false);
    }
  }, [
    currentPage,
    accountId,
    categoryId,
    categoryType,
    dateFrom,
    dateTo,
    amountMin,
    amountMax,
    debouncedSearch,
    sort,
  ]);

  const handleExport = useCallback(async () => {
    try {
      setExporting(true);
      const req = {
        sort,
        accountId: accountId ? Number(accountId) : undefined,
        categoryId: categoryId ? Number(categoryId) : undefined,
        categoryType,
        dateFrom,
        dateTo,
        amountMin,
        amountMax,
        q: debouncedSearch,
      };
      const blob = await exportTransactionsExcel(req);
      const url = window.URL.createObjectURL(blob);
      const timestamp = new Date()
        .toISOString()
        .replace(/[:]/g, "-")
        .replace(/\..+/, "");

      const fileName = `transactions_${timestamp}.xlsx`;

      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch {
    } finally {
      setExporting(false);
    }
  }, [
    sort,
    accountId,
    categoryId,
    categoryType,
    dateFrom,
    dateTo,
    amountMin,
    amountMax,
    debouncedSearch,
  ]);

  const handleImport = useCallback(
    async (file: File) => {
      try {
        setImporting(true);
        const imported = await importTransactionsExcel(file);
        show.success(`Імпортовано записів: ${imported}`);
        await fetchTransactions();
      } catch {
        /* handled by interceptor */
      } finally {
        setImporting(false);
      }
    },
    [fetchTransactions]
  );

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const fetchLookups = useCallback(async () => {
    const [accResp, catTypes] = await Promise.all([
      listAccounts({ page: 0, size: 200 }),
      listCategoryTypes(),
    ]);
    setAccounts(accResp.items);
    setCategoryTypes(catTypes);
  }, []);

  const fetchCategories = useCallback(async () => {
    const resp = await listCategories({
      page: 0,
      size: 500,
      categoryType: categoryType,
    });
    setCategories(resp.items);
  }, [categoryType]);

  useEffect(() => {
    fetchLookups();
  }, [fetchLookups]);

  useEffect(() => {
    fetchCategories();
  }, [fetchCategories]);

  const handlePageChange = (page: number) => setCurrentPage(page);

  const handleClearFilters = () => {
    setAccountId("");
    setCategoryType("");
    setCategoryId("");
    setDateFrom("");
    setDateTo("");
    setAmountMin("");
    setAmountMax("");
    setSearchTerm("");
    setCurrentPage(1);
  };

  const handleCreateTransaction = async (
    req: CreateTransactionRequest,
    attachments?: File[]
  ) => {
    try {
      const created = await createTransaction(req);
      if (attachments && attachments.length) {
        try {
          await uploadTransactionAttachments(created.id, attachments);
        } catch {}
      }
      show.success("Транзакцію створено успішно");
      setShowModal(false);
      await fetchTransactions();
    } catch {
      /* handled by interceptor */
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await deleteTransaction(id);
      show.success("Транзакцію видалено");
      await fetchTransactions();
    } catch {
      /* handled by interceptor */
    }
  };

  return (
    <Container>
      <TransactionHeaderBar
        search={searchTerm}
        onSearch={setSearchTerm}
        sort={sort}
        onSortChange={(v) => {
          setSort(v);
          setCurrentPage(1);
        }}
        onAdd={() => {
          setEditing(null);
          setShowModal(true);
        }}
        onExport={handleExport}
        exporting={exporting}
        onImport={handleImport}
        importing={importing}
      />

      <TransactionTotalsGrid totals={totals} />

      <Row className="g-3">
        <Col md={3}>
          <TransactionsFilters
            accounts={accounts}
            categories={categories}
            categoryTypes={categoryTypes}
            accountId={accountId}
            setAccountId={setAccountId}
            categoryId={categoryId}
            setCategoryId={setCategoryId}
            categoryType={categoryType}
            setCategoryType={setCategoryType}
            dateFrom={dateFrom}
            setDateFrom={setDateFrom}
            dateTo={dateTo}
            setDateTo={setDateTo}
            amountMin={amountMin}
            setAmountMin={setAmountMin}
            amountMax={amountMax}
            setAmountMax={setAmountMax}
            onClear={handleClearFilters}
          />
        </Col>

        <Col md={9}>
          {loading ? (
            <Row className="justify-content-center mt-4">
              <Col xs="auto">
                <Spinner animation="border" />
              </Col>
            </Row>
          ) : (
            <>
              <TransactionList
                transactions={transactions}
                onDelete={handleDelete}
                onEdit={(t) => {
                  setEditing(t);
                  setShowModal(true);
                }}
                getAccountNameById={(id) => accountMap[id]}
                getCategoryNameById={(id) => categoryMap[id]}
              />

              {totalPages > 1 && (
                <div className="mt-3">
                  <PaginationComponent
                    currentPage={currentPage}
                    totalPages={totalPages}
                    handlePageChange={handlePageChange}
                  />
                </div>
              )}

              {!transactions.length && (
                <div className="d-flex justify-content-center align-items-center mt-4">
                  <h5 className="text-muted">
                    {accountId ||
                    categoryId ||
                    categoryType ||
                    dateFrom ||
                    dateTo ||
                    amountMin ||
                    amountMax ||
                    searchTerm
                      ? "За вибраними фільтрами записів немає"
                      : "Тут будуть відображатись ваші транзакції"}
                  </h5>
                </div>
              )}
            </>
          )}
        </Col>
      </Row>

      <TransactionUpsertModal
        showModal={showModal}
        handleCloseModal={() => {
          setShowModal(false);
          setEditing(null);
        }}
        handleCreate={handleCreateTransaction}
        accounts={accounts}
        categoryTypes={categoryTypes}
        initial={editing}
        handleUpdate={async (id: number, req: UpdateTransactionRequest) => {
          try {
            await updateTransaction(id, req);
            show.success("Транзакцію оновлено успішно");
            setShowModal(false);
            setEditing(null);
            await fetchTransactions();
          } catch {}
        }}
      />
    </Container>
  );
};

export default TransactionsPage;
