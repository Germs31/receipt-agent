export type Receipt = {
  merchant: string | null;
  date: string | null;
  total: string | null;
};

export function isReceipt(value: unknown): value is Receipt {
  if (typeof value !== "object" || value === null || Array.isArray(value)) {
    return false;
  }

  const record = value as Record<string, unknown>;
  return ["merchant", "date", "total"].every(
    (key) => Object.hasOwn(record, key) &&
      (typeof record[key] === "string" || record[key] === null),
  );
}

export function reviewReceipt(receipt: Receipt): string[] {
  const reasons: string[] = [];

  if (!receipt.merchant?.trim()) {
    reasons.push("Merchant is missing.");
  }

  if (!receipt.date) {
    reasons.push("Date is missing or ambiguous.");
  } else {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(receipt.date);
    const date = match ? new Date(`${receipt.date}T00:00:00Z`) : null;
    if (!date || Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== receipt.date) {
      reasons.push("Date must be a valid YYYY-MM-DD date.");
    }
  }

  if (!receipt.total?.trim()) {
    reasons.push("Total is missing.");
  } else if (!/^\d+(\.\d{1,2})?$/.test(receipt.total)) {
    reasons.push("Total must be a non-negative amount with up to two decimal places.");
  }

  return reasons;
}
