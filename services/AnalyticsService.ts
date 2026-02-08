import { Transaction, TransactionType, MonthlyAnalytics, CategorySummary } from '@/types/Transaction';
import { format, parseISO } from 'date-fns';
import { es } from 'date-fns/locale';

export class AnalyticsService {
  private static instance: AnalyticsService;

  private constructor() {}

  public static getInstance(): AnalyticsService {
    if (!AnalyticsService.instance) {
      AnalyticsService.instance = new AnalyticsService();
    }
    return AnalyticsService.instance;
  }

  /**
   * Calcula el resumen de un mes específico
   */
  getMonthlyAnalytics(transactions: Transaction[], year: number, month: number): MonthlyAnalytics {
    const monthTransactions = transactions.filter(t => {
      const date = parseISO(t.date);
      return date.getFullYear() === year && date.getMonth() === month - 1;
    });

    const monthKey = format(new Date(year, month - 1), 'yyyy-MM', { locale: es });

    let totalIncome = 0;
    let totalExpense = 0;
    const byCategory: { [key: string]: number } = {};

    monthTransactions.forEach(t => {
      if (t.type === TransactionType.INCOME) {
        totalIncome += t.amount;
      } else {
        totalExpense += t.amount;
      }

      if (!byCategory[t.category]) {
        byCategory[t.category] = 0;
      }
      byCategory[t.category] += t.amount;
    });

    return {
      month: monthKey,
      totalIncome,
      totalExpense,
      net: totalIncome - totalExpense,
      aggregatedByCategory: byCategory,
    };
  }

  /**
   * Calcula resumen de gasto por categoría
   */
  getCategoryBreakdown(
    transactions: Transaction[],
    year?: number,
    month?: number
  ): CategorySummary[] {
    let filtered = transactions.filter(t => t.type === TransactionType.EXPENSE);

    if (year !== undefined && month !== undefined) {
      filtered = filtered.filter(t => {
        const date = parseISO(t.date);
        return date.getFullYear() === year && date.getMonth() === month - 1;
      });
    }

    const byCategory: { [key: string]: { amount: number; count: number } } = {};
    let total = 0;

    filtered.forEach(t => {
      if (!byCategory[t.category]) {
        byCategory[t.category] = { amount: 0, count: 0 };
      }
      byCategory[t.category].amount += t.amount;
      byCategory[t.category].count += 1;
      total += t.amount;
    });

    return Object.entries(byCategory)
      .map(([category, data]) => ({
        category,
        total: data.amount,
        percentage: total > 0 ? (data.amount / total) * 100 : 0,
        transactions: data.count,
      }))
      .sort((a, b) => b.total - a.total);
  }

  /**
   * Calcula el promedio de gastos mensual
   */
  getMonthlyAverageExpense(transactions: Transaction[]): number {
    const expenses = transactions.filter(t => t.type === TransactionType.EXPENSE);
    
    if (expenses.length === 0) return 0;

    const months = new Set<string>();
    let totalExpense = 0;

    expenses.forEach(t => {
      const monthKey = format(parseISO(t.date), 'yyyy-MM');
      months.add(monthKey);
      totalExpense += t.amount;
    });

    return totalExpense / (months.size || 1);
  }

  /**
   * Obtiene datos para gráfica de barras de últimos 6 meses
   */
  getLast6MonthsData(transactions: Transaction[]): Array<{
    month: string;
    income: number;
    expense: number;
  }> {
    const data: { [key: string]: { income: number; expense: number } } = {};

    // Inicializar últimos 6 meses
    for (let i = 5; i >= 0; i--) {
      const date = new Date();
      date.setMonth(date.getMonth() - i);
      const monthKey = format(date, 'MMM', { locale: es });
      const fullKey = format(date, 'yyyy-MM');
      data[fullKey] = { income: 0, expense: 0 };
    }

    // Llenar datos
    transactions.forEach(t => {
      const monthKey = format(parseISO(t.date), 'yyyy-MM');
      if (data[monthKey]) {
        if (t.type === TransactionType.INCOME) {
          data[monthKey].income += t.amount;
        } else {
          data[monthKey].expense += t.amount;
        }
      }
    });

    return Object.entries(data).map(([fullKey, values]) => ({
      month: format(parseISO(fullKey + '-01'), 'MMM', { locale: es }),
      income: values.income,
      expense: values.expense,
    }));
  }

  /**
   * Estadísticas generales
   */
  getGeneralStats(transactions: Transaction[]): {
    totalIncome: number;
    totalExpense: number;
    balance: number;
    transactionCount: number;
  } {
    let totalIncome = 0;
    let totalExpense = 0;

    transactions.forEach(t => {
      if (t.type === TransactionType.INCOME) {
        totalIncome += t.amount;
      } else {
        totalExpense += t.amount;
      }
    });

    return {
      totalIncome,
      totalExpense,
      balance: totalIncome - totalExpense,
      transactionCount: transactions.length,
    };
  }
}

export default AnalyticsService.getInstance();
