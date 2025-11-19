export const formatCurrency = (value?: number, currency = "UAH") => {
  if (value === undefined || value === null) return "—";
  return new Intl.NumberFormat("uk-UA", { style: "currency", currency }).format(value);
};

export const isExpense = (amount: number) => amount < 0;
export const isIncome = (amount: number) => amount >= 0;

export const formatISODate = (iso: string) =>
  new Date(iso).toLocaleDateString("uk-UA", { year: "numeric", month: "short", day: "numeric" });

export function groupBy<T>(arr: T[], getKey: (t: T) => string) {
  return arr.reduce<Record<string, T[]>>((acc, it) => {
    const k = getKey(it);
    (acc[k] ||= []).push(it);
    return acc;
  }, {});
}
