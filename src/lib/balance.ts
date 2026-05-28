export interface Expense {
  id: string;
  paid_by: string;
  amount: number;
}

export interface Split {
  expense_id: string;
  user_id: string;
  amount: number;
}

export interface Settlement {
  paid_by: string;
  paid_to: string;
  amount: number;
}

export interface DebtEdge {
  from: string;
  to: string;
  amount: number;
}

export function computeNetBalances(
  expenses: Expense[],
  splits: Split[],
  settlements: Settlement[]
): Map<string, number> {
  const balances = new Map<string, number>();

  const adjust = (userId: string, delta: number) =>
    balances.set(userId, (balances.get(userId) ?? 0) + delta);

  for (const expense of expenses) {
    adjust(expense.paid_by, +expense.amount);
  }
  for (const split of splits) {
    adjust(split.user_id, -split.amount);
  }
  for (const settlement of settlements) {
    adjust(settlement.paid_by, +settlement.amount);
    adjust(settlement.paid_to, -settlement.amount);
  }

  return balances;
}

export function simplifyDebts(balances: Map<string, number>): DebtEdge[] {
  const creditors: { id: string; amount: number }[] = [];
  const debtors: { id: string; amount: number }[] = [];

  Array.from(balances.entries()).forEach(([id, balance]) => {
    if (balance > 0) creditors.push({ id, amount: balance });
    else if (balance < 0) debtors.push({ id, amount: -balance });
  });

  creditors.sort((a, b) => b.amount - a.amount);
  debtors.sort((a, b) => b.amount - a.amount);

  const result: DebtEdge[] = [];
  let ci = 0;
  let di = 0;

  while (ci < creditors.length && di < debtors.length) {
    const transfer = Math.min(creditors[ci].amount, debtors[di].amount);
    result.push({ from: debtors[di].id, to: creditors[ci].id, amount: transfer });
    creditors[ci].amount -= transfer;
    debtors[di].amount -= transfer;
    if (creditors[ci].amount === 0) ci++;
    if (debtors[di].amount === 0) di++;
  }

  return result;
}
