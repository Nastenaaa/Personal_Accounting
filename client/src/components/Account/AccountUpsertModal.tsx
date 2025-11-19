import React, { useEffect, useMemo, useState } from "react";
import { Modal, Button, Form, Row, Col } from "react-bootstrap";
import {
  AccountDto,
  AccountStateDto,
  AccountTypeDto,
  CreateAccountRequest,
  UpdateAccountRequest,
  listAccountStates,
  listAccountTypes,
} from "../../api/accounts/accountsApi";

type Props = {
  show: boolean;
  onClose: () => void;
  onCreate: (req: CreateAccountRequest) => Promise<void> | void;
  onUpdate?: (id: number, req: UpdateAccountRequest) => Promise<void> | void;
  initial?: AccountDto | null;
  userId: number;
};

const AMOUNT_REGEX = /^-?\d{0,9}([.,]\d{0,2})?$/;

const AccountUpsertModal: React.FC<Props> = ({ show, onClose, onCreate, onUpdate, initial, userId }) => {
  const [name, setName] = useState("");
  const [currency, setCurrency] = useState("UAH");
  const [accountNumber, setAccountNumber] = useState("");
  const [typeCode, setTypeCode] = useState("");
  const [stateCode, setStateCode] = useState("");
  const [balanceStr, setBalanceStr] = useState("0,00");
  const [types, setTypes] = useState<AccountTypeDto[]>([]);
  const [states, setStates] = useState<AccountStateDto[]>([]);

  const isAmountValid = balanceStr.trim() === "" || AMOUNT_REGEX.test(balanceStr);
  const canSubmit = !!name && !!currency && !!typeCode && !!stateCode && isAmountValid && accountNumber;

  useEffect(() => {
    if (!show) return;
    const loadLookups = async () => {
      const [t, s] = await Promise.all([
        listAccountTypes(),
        listAccountStates(),
      ]);
      setTypes(t);
      setStates(s);
      setTypeCode(prev => (prev || (t[0]?.code ?? "")));
      setStateCode(prev => (prev || (s[0]?.code ?? "")));
    };
    loadLookups();
  }, [show]);

  useEffect(() => {
    if (show && initial) {
      setName(initial.name || "");
      setCurrency(initial.currency || "UAH");
      setAccountNumber(initial.accountNumber || "");
      setTypeCode(initial.type?.code || "");
      setStateCode(initial.state?.code || "");
      const b = Number.parseFloat(initial.balance || "0");
      setBalanceStr(b.toFixed(2).replace(".", ","));
    }
    if (show && !initial) {
      setName("");
      setCurrency("UAH");
      setAccountNumber("");
      setBalanceStr("0,00");
      setTypeCode("");
      setStateCode("");
    }
  }, [show, initial]);

  const onBalanceChange = (v: string) => {
    if (v === "") {
      setBalanceStr("");
      return;
    }
    if (AMOUNT_REGEX.test(v)) setBalanceStr(v);
  };

  const normalizedBalance = useMemo(() => {
    if (!balanceStr || balanceStr.trim() === "") return "0";
    return balanceStr.replace(",", ".");
  }, [balanceStr]);

  const submit = async () => {
    if (!canSubmit) return;
    if (initial && onUpdate) {
      const req: UpdateAccountRequest = {
        userId,
        name,
        currency,
        accountNumber: accountNumber || undefined,
        type: { code: typeCode },
        state: { code: stateCode },
        balance: normalizedBalance,
      };
      await onUpdate(initial.id, req);
    } else {
      const req: CreateAccountRequest = {
        userId,
        name,
        currency,
        accountNumber: accountNumber || undefined,
        type: { code: typeCode },
        state: { code: stateCode },
        balance: normalizedBalance,
      };
      await onCreate(req);
    }
  };

  return (
    <Modal show={show} onHide={onClose} centered>
      <Modal.Header closeButton className="border-0">
        <Modal.Title>{initial ? "Редагувати рахунок" : "Додати рахунок"}</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        <Form>
          <Row className="mb-3">
            <Col md={8}>
              <Form.Label>Назва</Form.Label>
              <Form.Control value={name} onChange={(e) => setName(e.target.value)} placeholder="Напр. Готівка" />
            </Col>
            <Col md={4}>
              <Form.Label>Валюта</Form.Label>
              <Form.Control value={currency} onChange={(e) => setCurrency(e.target.value.toUpperCase())} placeholder="UAH" />
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Label>Тип</Form.Label>
              <Form.Select value={typeCode} onChange={(e) => setTypeCode(e.target.value)}>
                {types.map((t) => (
                  <option key={t.code} value={t.code}>
                    {t.code} • {t.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
            <Col md={6}>
              <Form.Label>Статус</Form.Label>
              <Form.Select value={stateCode} onChange={(e) => setStateCode(e.target.value)}>
                {states.map((s) => (
                  <option key={s.code} value={s.code}>
                    {s.code} • {s.name}
                  </option>
                ))}
              </Form.Select>
            </Col>
          </Row>

          <Row className="mb-3">
            <Col md={6}>
              <Form.Label>Номер рахунку</Form.Label>
              <Form.Control value={accountNumber} onChange={(e) => setAccountNumber(e.target.value)} placeholder="Напр. WALLET-001" />
            </Col>
            <Col md={6}>
              <Form.Label>Баланс</Form.Label>
              <Form.Control
                value={balanceStr}
                onChange={(e) => onBalanceChange(e.target.value)}
                isInvalid={!isAmountValid}
                placeholder="0,00"
              />
              <Form.Control.Feedback type="invalid">Некоректна сума</Form.Control.Feedback>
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

export default AccountUpsertModal;

