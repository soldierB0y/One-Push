export enum TransactionType {
  INCOME = 'income',
  EXPENSE = 'expense',
}

export interface Transaction {
  id: string;
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string; // ISO 8601 format
  createdAt: string;
  updatedAt: string;
}

export interface TransactionInput {
  type: TransactionType;
  amount: number;
  category: string;
  description: string;
  date: string;
}

export interface MonthlyAnalytics {
  month: string;
  totalIncome: number;
  totalExpense: number;
  net: number;
  aggregatedByCategory: {
    [category: string]: number;
  };
}

export interface CategorySummary {
  category: string;
  total: number;
  percentage: number;
  transactions: number;
}
