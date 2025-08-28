export type Invoice = {
    id: string;
    number: string;
    client: string;
    amountHT: number;
    tvaRate: number;
    amountTTC: number;
    status: "DRAFT" | "PENDING" | "PAID" | "OVERDUE";
    issuedAt: string; // ISO
  };
  
  export type Expense = {
    id: string;
    label: string;
    category: string;
    amount: number;
    tvaRate?: number | null;
    date: string; // ISO
    receiptUrl?: string | null;
  };
  