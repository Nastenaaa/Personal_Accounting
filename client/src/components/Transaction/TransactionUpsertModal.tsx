import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Modal,
  Button,
  Form,
  Row,
  Col,
  InputGroup,
  Badge,
  ButtonGroup,
  ToggleButton,
} from "react-bootstrap";
import { AccountDto } from "../../api/accounts/accountsApi";
import {
  CategoryDto,
  CategoryTypeDto,
  listCategories,
} from "../../api/categories/categoriesApi";
import {
  CreateTransactionRequest,
  TransactionDto,
  UpdateTransactionRequest,
  AttachmentDto,
} from "../../api/transactions/transactionsModels";
import { listLoans, LoanDto as LoanRefDto } from "../../api/loans/loansApi";
import {
  uploadTransactionAttachments,
  deleteTransactionAttachment,
  downloadTransactionAttachment,
} from "../../api/transactions/transactionsApi";

interface Props {
  showModal: boolean;
  handleCloseModal: () => void;
  handleCreate: (
    req: CreateTransactionRequest,
    attachments?: File[]
  ) => void | Promise<void>;
  accounts: AccountDto[];
  categoryTypes: CategoryTypeDto[];
  initial?: TransactionDto | null;
  handleUpdate?: (
    id: number,
    req: UpdateTransactionRequest
  ) => void | Promise<void>;
}

type CategoryTypeCode = CategoryTypeDto["code"];

const currencyOfAccount = (acc?: AccountDto) => acc?.currency ?? "UAH";
const todayISO = () => new Date().toISOString().slice(0, 10);

const TransactionUpsertModal: React.FC<Props> = ({
  showModal,
  handleCloseModal,
  handleCreate,
  accounts,
  categoryTypes,
  initial,
  handleUpdate,
}) => {
  const [accountId, setAccountId] = useState("");
  const [categoryTypeCode, setCategoryTypeCode] = useState<
    CategoryTypeCode | ""
  >("");
  const [categoryId, setCategoryId] = useState("");
  const [categories, setCategories] = useState<CategoryDto[]>([]);
  const [amountStr, setAmountStr] = useState<string>("");
  const [date, setDate] = useState<string>(todayISO());
  const [note, setNote] = useState("");
  const [loanId, setLoanId] = useState<string>("");
  const [loans, setLoans] = useState<LoanRefDto[]>([]);
  const [existingAttachments, setExistingAttachments] = useState<
    AttachmentDto[]
  >([]);
  const [attachmentPreviews, setAttachmentPreviews] = useState<
    Record<number, string>
  >({});
  const [uploading, setUploading] = useState(false);
  const [newFiles, setNewFiles] = useState<File[]>([]);
  const [newFilePreviews, setNewFilePreviews] = useState<string[]>([]);

  const newPreviewsRef = useRef<string[]>([]);
  useEffect(() => {
    newPreviewsRef.current = newFilePreviews;
  }, [newFilePreviews]);

  const selectedAccount = useMemo(
    () => accounts.find((a) => String(a.id) === accountId),
    [accounts, accountId]
  );
  const currency = currencyOfAccount(selectedAccount);

  useEffect(() => {
    const load = async () => {
      if (!categoryTypeCode) {
        setCategories([]);
        setCategoryId("");
        return;
      }
      const resp = await listCategories({
        page: 0,
        size: 200,
        categoryType: categoryTypeCode,
      });
      setCategories(resp.items);
      setCategoryId((prev) =>
        resp.items.some((c) => String(c.id) === prev) ? prev : ""
      );
    };
    load();
  }, [categoryTypeCode]);

  useEffect(() => {
    const loadLoans = async () => {
      if (!accountId) {
        setLoans([]);
        setLoanId("");
        return;
      }
      const resp = await listLoans({
        page: 0,
        size: 200,
        accountId: Number(accountId),
      });
      setLoans(resp.items);
      setLoanId((prev) =>
        resp.items.some((l) => String(l.id) === prev) ? prev : ""
      );
    };
    loadLoans();
  }, [accountId]);

  const AMOUNT_REGEX = /^-?\d{0,9}([.,]\d{0,2})?$/;
  const onAmountChange = (v: string) => {
    if (v === "") {
      setAmountStr("");
      return;
    }
    if (AMOUNT_REGEX.test(v)) {
      setAmountStr(v);
    }
  };

  const parsedAmount = useMemo(() => {
    if (amountStr.trim() === "") return NaN;
    const normalized = amountStr.replace(",", ".");
    const n = parseFloat(normalized);
    return Number.isFinite(n) ? n : NaN;
  }, [amountStr]);

  const isAmountValid = !Number.isNaN(parsedAmount);
  const canSubmit =
    !!accountId &&
    !!categoryTypeCode &&
    isAmountValid &&
    amountStr.trim() !== "" &&
    !!date;

  const quickAdd = (delta: number) => {
    const current = Number.isNaN(parsedAmount) ? 0 : parsedAmount;
    const next = (current + delta).toFixed(2);
    setAmountStr(next.replace(".", ","));
  };

  const resetForm = useCallback(() => {
    try {
      newPreviewsRef.current.forEach((u) => URL.revokeObjectURL(u));
    } catch {}
    setAccountId("");
    setCategoryTypeCode("");
    setCategoryId("");
    setAmountStr("");
    setDate(todayISO());
    setNote("");
    setLoanId("");
    setNewFilePreviews([]);
    setNewFiles([]);
  }, []);

  useEffect(() => {
    if (showModal && initial) {
      try {
        newPreviewsRef.current.forEach((u) => URL.revokeObjectURL(u));
      } catch {}
      setNewFilePreviews([]);
      setNewFiles([]);

      setAccountId(String(initial.accountId ?? ""));
      setCategoryTypeCode((initial.categoryTypeCode as CategoryTypeCode) ?? "");
      setCategoryId(initial.categoryId ? String(initial.categoryId) : "");
      const amt = Number(initial.amount ?? 0)
        .toFixed(2)
        .replace(".", ",");
      setAmountStr(amt);
      setDate(initial.date?.slice(0, 10) || todayISO());
      setNote(initial.note || "");
      setLoanId(initial.loanId ? String(initial.loanId) : "");
      setExistingAttachments(initial.attachments || []);
    }
    if (showModal && !initial) {
      resetForm();
      setExistingAttachments([]);
      setAttachmentPreviews({});
    }
  }, [showModal, initial, resetForm]);

  useEffect(() => {
    if (!showModal || !initial) return;

    let isCancelled = false;
    const createdUrls: string[] = [];

    (async () => {
      const previews: Record<number, string> = {};
      for (const a of initial.attachments || []) {
        try {
          const blob = await downloadTransactionAttachment(initial.id, a.id);
          const url = URL.createObjectURL(blob);
          createdUrls.push(url);
          previews[a.id] = url;
        } catch (e: any) {
          console.log(e.error);
        }
      }
      if (!isCancelled) setAttachmentPreviews(previews);
    })();

    return () => {
      isCancelled = true;
      createdUrls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [showModal, initial]);

  const onSubmit = async () => {
    if (!canSubmit) return;

    const amount = parseFloat(amountStr.replace(",", "."));

    const baseReq = {
      accountId: Number(accountId),
      categoryId: categoryId ? Number(categoryId) : undefined,
      categoryTypeCode: categoryTypeCode as string,
      amount,
      date,
      note: note || undefined,
      loanId: loanId ? Number(loanId) : undefined,
    };

    if (initial && handleUpdate) {
      const req: UpdateTransactionRequest = baseReq;
      await handleUpdate(initial.id, req);
    } else {
      const req: CreateTransactionRequest = baseReq;
      await handleCreate(req, newFiles);
    }
    resetForm();
  };

  const onFilesSelected = async (files: FileList | null) => {
    if (!files) return;
    if (!initial) {
      const added = Array.from(files);
      const previews = added.map((f) => URL.createObjectURL(f));
      setNewFiles((prev) => [...added, ...prev]);
      setNewFilePreviews((prev) => [...previews, ...prev]);
      return;
    }
    try {
      setUploading(true);
      const toUpload = Array.from(files);
      const uploaded = await uploadTransactionAttachments(initial.id, toUpload);
      setExistingAttachments((prev) => [...uploaded, ...prev]);
      const newPreviews: Record<number, string> = {};
      for (const a of uploaded) {
        try {
          const blob = await downloadTransactionAttachment(initial.id, a.id);
          const url = URL.createObjectURL(blob);
          newPreviews[a.id] = url;
        } catch {}
      }
      setAttachmentPreviews((prev) => ({ ...newPreviews, ...prev }));
    } finally {
      setUploading(false);
    }
  };

  const removeNewFile = (idx: number) => {
    const url = newFilePreviews[idx];
    if (url) URL.revokeObjectURL(url);
    setNewFiles((prev) => prev.filter((_, i) => i !== idx));
    setNewFilePreviews((prev) => prev.filter((_, i) => i !== idx));
  };

  const onDeleteAttachment = async (attId: number) => {
    if (!initial) return;
    await deleteTransactionAttachment(initial.id, attId);
    setExistingAttachments((prev) => prev.filter((a) => a.id !== attId));
    const url = attachmentPreviews[attId];
    if (url) URL.revokeObjectURL(url);
    setAttachmentPreviews((prev) => {
      const copy = { ...prev } as Record<number, string>;
      delete copy[attId];
      return copy;
    });
  };

  const typeOptions = useMemo(
    () => categoryTypes.map((t) => ({ code: t.code, name: t.name })),
    [categoryTypes]
  );

  const onFileInputChange: React.ChangeEventHandler<HTMLInputElement> = (e) => {
    onFilesSelected(e.currentTarget.files);
  };

  return (
    <Modal show={showModal} onHide={handleCloseModal} size="lg" centered>
      <Modal.Header closeButton className="border-0">
        <Modal.Title>
          {initial ? "Редагувати транзакцію" : "Додати транзакцію"}
        </Modal.Title>
      </Modal.Header>

      <Modal.Body>
        <Form>
          <Form.Group className="mb-3">
            <Form.Label>Рахунок</Form.Label>
            <Form.Select
              value={accountId}
              onChange={(e) => setAccountId(e.target.value)}
            >
              <option value="">Оберіть рахунок</option>
              {accounts.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.name} {a.currency ? `• ${a.currency}` : ""}
                </option>
              ))}
            </Form.Select>
          </Form.Group>

          <div className="mb-3">
            <div className="d-flex align-items-center justify-content-between">
              <Form.Label className="mb-0">Тип</Form.Label>
              {!!categoryTypeCode && (
                <Badge
                  bg={
                    categoryTypeCode === "INCOME"
                      ? "success"
                      : categoryTypeCode === "EXPENSE"
                      ? "danger"
                      : "secondary"
                  }
                >
                  {typeOptions.find((x) => x.code === categoryTypeCode)?.name ??
                    categoryTypeCode}
                </Badge>
              )}
            </div>
            <div className="mt-2">
              <ButtonGroup>
                {typeOptions.map((opt) => (
                  <ToggleButton
                    key={opt.code}
                    id={`type-${opt.code}`}
                    type="radio"
                    variant={
                      categoryTypeCode === opt.code
                        ? "primary"
                        : "outline-primary"
                    }
                    name="type"
                    value={opt.code}
                    checked={categoryTypeCode === opt.code}
                    onChange={(e) =>
                      setCategoryTypeCode(
                        e.currentTarget.value as CategoryTypeCode
                      )
                    }
                  >
                    {opt.name}
                  </ToggleButton>
                ))}
              </ButtonGroup>
            </div>
          </div>

          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Категорія</Form.Label>
                <Form.Select
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  disabled={!categoryTypeCode}
                >
                  <option value="">Не вказано</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Сума</Form.Label>
                <InputGroup hasValidation>
                  <InputGroup.Text>{currency}</InputGroup.Text>
                  <Form.Control
                    type="text"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={amountStr}
                    onChange={(e) => onAmountChange(e.target.value)}
                    isInvalid={amountStr !== "" && !isAmountValid}
                  />
                  <Form.Control.Feedback type="invalid">
                    Некоректний формат суми (до 2 знаків після коми)
                  </Form.Control.Feedback>
                </InputGroup>
                <div className="d-flex gap-2 mt-2 flex-wrap">
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => quickAdd(50)}
                  >
                    +50
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => quickAdd(100)}
                  >
                    +100
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => quickAdd(500)}
                  >
                    +500
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => quickAdd(1000)}
                  >
                    +1000
                  </Button>
                </div>
              </Form.Group>
            </Col>
          </Row>

          <Row className="g-3 mt-1">
            <Col md={12}>
              <Form.Group>
                <Form.Label>Позика/Вклад (опційно)</Form.Label>
                <Form.Select
                  value={loanId}
                  onChange={(e) => setLoanId(e.target.value)}
                  disabled={!loans.length}
                >
                  <option value="">Не прив'язувати</option>
                  {loans.map((l) => (
                    <option key={l.id} value={l.id}>
                      {`#${l.id} • ${l.loanKindCode} • ${l.startDate}${
                        l.endDate ? " - " + l.endDate : ""
                      }`}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row className="g-3 mt-1">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Дата</Form.Label>
                <Form.Control
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
                <div className="d-flex gap-2 mt-2">
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => setDate(todayISO())}
                  >
                    Сьогодні
                  </Button>
                  <Button
                    size="sm"
                    variant="outline-secondary"
                    onClick={() => {
                      const d = new Date();
                      d.setDate(d.getDate() - 1);
                      setDate(d.toISOString().slice(0, 10));
                    }}
                  >
                    Вчора
                  </Button>
                </div>
              </Form.Group>
            </Col>

            <Col md={6}>
              <Form.Group>
                <Form.Label>Нотатка</Form.Label>
                <Form.Control
                  as="textarea"
                  rows={3}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="За бажанням"
                />
              </Form.Group>
            </Col>
          </Row>
        </Form>

        {/* ЄДИНИЙ блок "Фото" */}
        <div className="mt-3">
          <h6>Фото</h6>
          <Form.Control
            type="file"
            multiple
            accept="image/*"
            disabled={uploading}
            onChange={onFileInputChange}
          />

          {/* CREATE MODE: прев’ю нових, ще не збережених файлів */}
          {!initial && newFilePreviews.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mt-2">
              {newFilePreviews.map((url, idx) => (
                <div
                  key={idx}
                  className="position-relative"
                  style={{ width: 96 }}
                >
                  <img
                    src={url}
                    alt={`new-${idx}`}
                    style={{
                      width: 96,
                      height: 96,
                      objectFit: "cover",
                      borderRadius: 4,
                      border: "1px solid #eee",
                    }}
                  />
                  <Button
                    size="sm"
                    variant="danger"
                    className="position-absolute"
                    style={{ top: 2, right: 2, padding: "2px 6px" }}
                    onClick={() => removeNewFile(idx)}
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          )}

          {/* EDIT MODE: існуючі вкладення */}
          {initial && existingAttachments.length > 0 && (
            <div className="d-flex flex-wrap gap-2 mt-2">
              {existingAttachments.map((a) => (
                <div
                  key={a.id}
                  className="position-relative"
                  style={{ width: 96 }}
                >
                  <img
                    src={attachmentPreviews[a.id]}
                    alt={a.fileName}
                    style={{
                      width: 96,
                      height: 96,
                      objectFit: "cover",
                      borderRadius: 4,
                      border: "1px solid #eee",
                    }}
                  />
                  <Button
                    size="sm"
                    variant="danger"
                    className="position-absolute"
                    style={{ top: 2, right: 2, padding: "2px 6px" }}
                    onClick={() => onDeleteAttachment(a.id)}
                  >
                    ×
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal.Body>

      <Modal.Footer className="border-0">
        <Button variant="outline-secondary" onClick={resetForm}>
          Очистити
        </Button>
        <Button variant="secondary" onClick={handleCloseModal}>
          Скасувати
        </Button>
        <Button variant="primary" onClick={onSubmit} disabled={!canSubmit}>
          {initial ? "Зберегти" : "Додати"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default TransactionUpsertModal;
