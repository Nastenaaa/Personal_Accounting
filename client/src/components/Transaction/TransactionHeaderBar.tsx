import React from "react";
import { Row, Col, InputGroup, Form, Button, Spinner } from "react-bootstrap";
import { FiSearch, FiPlus, FiDownload, FiUpload } from "react-icons/fi";
import IconButtonWithOverlay from "../IconButtonWithOverlay/IconButtonWithOverlay";

const TransactionHeaderBar: React.FC<{
  title?: string;
  search: string;
  onSearch: (v: string) => void;
  sort?: string;
  onSortChange?: (v: string) => void;
  onAdd: () => void;
  onExport?: () => void;
  onImport?: (file: File) => void;
  exporting?: boolean;
  importing?: boolean;
}> = ({
  title = "Транзакції",
  search,
  onSearch,
  sort,
  onSortChange,
  onAdd,
  onExport,
  onImport,
  exporting = false,
  importing = false,
}) => {
  return (
    <Row className="align-items-center mb-3 gy-2">
      {/* Title */}
      <Col md={3} className="d-flex align-items-center">
        <h4 className="mb-0 fw-semibold">
          <i className="bi bi-cash-coin me-2" />
          {title}
        </h4>
      </Col>

      {/* Search */}
      <Col md={4}>
        <InputGroup>
          <InputGroup.Text className="bg-white border-end-0">
            <FiSearch />
          </InputGroup.Text>
          <Form.Control
            className="border-start-0"
            type="text"
            placeholder="Пошук по нотатці"
            value={search}
            onChange={(e) => onSearch(e.target.value)}
          />
        </InputGroup>
      </Col>

      {/* Sort */}
      <Col md={2}>
        <Form.Select
          value={sort ?? ""}
          onChange={(e) => onSortChange?.(e.target.value || "date,desc")}
        >
          <option value="" disabled>
            Сортування
          </option>
          <option value="date,desc">Спочатку нові</option>
          <option value="date,asc">Спочатку старі</option>
        </Form.Select>
      </Col>

      {/* Actions */}
      <Col md={3}>
        <div className="d-flex justify-content-md-end gap-2">
          {/* Import */}
          {onImport && (
            <>
              <input
                id="transactions-import-input"
                type="file"
                accept=".xlsx"
                hidden
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onImport(file);
                    e.currentTarget.value = "";
                  }
                }}
              />
              <IconButtonWithOverlay
                id="overlay-import-tr"
                title="Імпорт"
                disabled={importing}
                onClick={() =>
                  document.getElementById("transactions-import-input")?.click()
                }
                placement="top"
              >
                {importing ? (
                  <Spinner size="sm" animation="border" />
                ) : (
                  <FiUpload />
                )}
              </IconButtonWithOverlay>
            </>
          )}

          {/* Export */}
          {onExport && (
            <IconButtonWithOverlay
              id="overlay-export-tr"
              title="Експорт"
              disabled={exporting}
              onClick={onExport}
              placement="top"
            >
              {exporting ? (
                <Spinner size="sm" animation="border" />
              ) : (
                <FiDownload />
              )}
            </IconButtonWithOverlay>
          )}

          <Button variant="primary" size="sm" onClick={onAdd}>
            <FiPlus className="me-1" />
            Додати
          </Button>
        </div>
      </Col>
    </Row>
  );
};

export default TransactionHeaderBar;
