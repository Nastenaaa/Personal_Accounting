import React, { memo } from "react";
import { Button } from "react-bootstrap";
import { FiPlus } from "react-icons/fi";

export const HouseholdsPageHeader: React.FC<{ onOpenCreate: () => void }> = memo(
  ({ onOpenCreate }) => (
    <div className="d-flex align-items-center justify-content-between mt-3 mb-3">
      <h3 className="m-0">Спільні накопичення</h3>
      <Button
        variant="primary"
        className="d-flex align-items-center gap-2"
        size="sm"
        onClick={onOpenCreate}
      >
        <FiPlus /> Додати
      </Button>
    </div>
  )
);
