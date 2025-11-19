import React, { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form, Row, Col, InputGroup } from "react-bootstrap";
import { AccountDto } from "../../api/accounts/accountsApi";
import {
  CreateLoanRequest,
  UpdateLoanRequest,
  LoanDto,
  LoanKindDto,
  listLoanKinds,
} from "../../api/loans/loansApi";

type Props = {
  show: boolean;
  onClose: () => void;
  onCreate: (req: CreateLoanRequest) => Promise<void> | void;
  onUpdate?: (id: number, req: UpdateLoanRequest) => Promise<void> | void;
  initial?: LoanDto | null;
  accounts: AccountDto[];
};

const AMOUNT_REGEX = /^\d{0,12}([.,]\d{0,2})?$/; 
const RATE_REGEX = /^\d{0,3}([.,]\d{0,4})?$/; 

const LoanUpsertModal: React.FC<Props> = ({ show, onClose, onCreate, onUpdate, initial, accounts }) => {
  const [accountId, setAccountId] = useState<string>("");
  const [principalStr, setPrincipalStr] = useState<string>("");
  const [rateStr, setRateStr] = useState<string>("");
  const [startDate, setStartDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [endDate, setEndDate] = useState<string>("");
  const [loanKindCode, setLoanKindCode] = useState<string>("");
  const [loanKinds, setLoanKinds] = useState<LoanKindDto[]>([]);

  const selectedAccount = useMemo(() => accounts.find(a => String(a.id) === accountId), [accounts, accountId]);
  const currency = selectedAccount?.currency ?? "UAH";

  const isPrincipalValid = principalStr.trim() === "" || AMOUNT_REGEX.test(principalStr);
  const isRateValid = rateStr.trim() === "" || RATE_REGEX.test(rateStr);
  const canSubmit = !!accountId && !!loanKindCode && !!startDate && isPrincipalValid && isRateValid && principalStr.trim() !== "" && rateStr.trim() !== "";

  useEffect(() => {
    if (!show) return;
    const load = async () => {
      const kinds = await listLoanKinds();
      setLoanKinds(kinds);
      setLoanKindCode(prev => prev || (kinds[0]?.code ?? ""));
    };
    load();
  }, [show]);

  useEffect(() => {
    if (show && initial) {
      setAccountId(String(initial.accountId ?? ""));
      const p = Number.parseFloat(initial.principal || "0");
      setPrincipalStr(p.toFixed(2).replace(".", ","));
      setRateStr((initial.interestRate ?? "").replace(".", ","));
      setStartDate(initial.startDate);
      setEndDate(initial.endDate ?? "");
      setLoanKindCode(initial.loanKindCode ?? "");
    }
    if (show && !initial) {
      setAccountId("");
      setPrincipalStr("");
      setRateStr("");
      setStartDate(new Date().toISOString().slice(0, 10));
      setEndDate("");
      setLoanKindCode("");
    }
  }, [show, initial]);

  const onPrincipalChange = (v: string) => {
    if (v === "") { setPrincipalStr(""); return; }
    if (AMOUNT_REGEX.test(v)) setPrincipalStr(v);
  };
  const onRateChange = (v: string) => {
    if (v === "") { setRateStr(""); return; }
    if (RATE_REGEX.test(v)) setRateStr(v);
  };

  const normalizedPrincipal = useMemo(() => principalStr?.replace(",", ".") || "", [principalStr]);
  const normalizedRate = useMemo(() => rateStr?.replace(",", ".") || "", [rateStr]);

  const submit = async () => {
    if (!canSubmit) return;
    const base: CreateLoanRequest = {
      accountId: Number(accountId),
      principal: normalizedPrincipal,
      interestRate: normalizedRate,
      startDate,
      loanKindCode,
      endDate: endDate || undefined,
    };
    if (initial && onUpdate) {
      const req: UpdateLoanRequest = base;
      await onUpdate(initial.id, req);
    } else {
      await onCreate(base);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton className="border-0">
        <Modal.Title>{initial ? "Редагувати позику/вклад" : "Додати позику/вклад"}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Row className="g-3">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Рахунок</Form.Label>
                <Form.Select value={accountId} onChange={e => setAccountId(e.target.value)}>
                  <option value="">Оберіть рахунок</option>
                  {accounts.map(a => (
                    <option key={a.id} value={a.id}>{a.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Тип</Form.Label>
                <Form.Select value={loanKindCode} onChange={e => setLoanKindCode(e.target.value)}>
                  {loanKinds.map(k => (
                    <option key={k.code} value={k.code}>{k.name}</option>
                  ))}
                </Form.Select>
              </Form.Group>
            </Col>
          </Row>

          <Row className="g-3 mt-1">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Сума</Form.Label>
                <InputGroup hasValidation>
                  <InputGroup.Text>{currency}</InputGroup.Text>
                  <Form.Control
                    type="text"
                    inputMode="decimal"
                    placeholder="0,00"
                    value={principalStr}
                    onChange={e => onPrincipalChange(e.target.value)}
                    isInvalid={principalStr !== "" && !isPrincipalValid}
                  />
                  <Form.Control.Feedback type="invalid">
                    Невірний формат суми (до 2 знаків після коми)
                  </Form.Control.Feedback>
                </InputGroup>
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Ставка (напр., 0,1200 = 12%)</Form.Label>
                <Form.Control
                  type="text"
                  inputMode="decimal"
                  placeholder="0,0000"
                  value={rateStr}
                  onChange={e => onRateChange(e.target.value)}
                  isInvalid={rateStr !== "" && !isRateValid}
                />
                <Form.Control.Feedback type="invalid">
                  Невірний формат ставки (до 4 знаків після коми)
                </Form.Control.Feedback>
              </Form.Group>
            </Col>
          </Row>

          <Row className="g-3 mt-1">
            <Col md={6}>
              <Form.Group>
                <Form.Label>Початок</Form.Label>
                <Form.Control type="date" value={startDate} onChange={e => setStartDate(e.target.value)} />
              </Form.Group>
            </Col>
            <Col md={6}>
              <Form.Group>
                <Form.Label>Кінець (необов’язково)</Form.Label>
                <Form.Control type="date" value={endDate} onChange={e => setEndDate(e.target.value)} />
              </Form.Group>
            </Col>
          </Row>
        </Form>
      </Modal.Body>
      <Modal.Footer className="border-0">
        <Button variant="secondary" onClick={onClose}>
          Скасувати
        </Button>
        <Button variant="primary" onClick={submit} disabled={!canSubmit}>
          {initial ? "Зберегти" : "Створити"}
        </Button>
      </Modal.Footer>
    </Modal>
  );
};

export default LoanUpsertModal;

