import React from "react";

interface Props {
  householdName: string;
  householdRole: string | null;
  balancesByCurrency: { currency: string; total: number }[];
}

const HouseholdFundPageHeader: React.FC<Props> = ({ householdName, householdRole, balancesByCurrency }) => {
  return (
    <>
      <h3 className="d-flex align-items-center gap-2">Спільний фонд — {householdName}</h3>
      <div className="text-muted small mb-1">
        Ваша роль: <strong>{householdRole ?? "-"}</strong>
      </div>
      <div>
        <strong>Баланс загалом:</strong>
        {balancesByCurrency.length === 0 && <span> n/a</span>}
        {balancesByCurrency.map((b, idx) => (
          <span key={idx} style={{ marginLeft: 8 }}>
            {b.total.toFixed(2)} {b.currency}
          </span>
        ))}
      </div>
    </>
  );
};

export default HouseholdFundPageHeader;

