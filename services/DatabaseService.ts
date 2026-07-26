import { openDatabaseAsync } from 'expo-sqlite';
import { Transaction, TransactionType, TransactionInput, ChatMessage, RecurringExpense, RecurringExpenseInput } from '@/types/Transaction';

const DB_NAME = 'expenses.db';

// Simple ID generator for React Native (no crypto dependency)
function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
}

export class DatabaseService {
  private static instance: DatabaseService;
  private db: any = null;

  private constructor() {}

  public static getInstance(): DatabaseService {
    if (!DatabaseService.instance) {
      DatabaseService.instance = new DatabaseService();
    }
    return DatabaseService.instance;
  }

  async initialize(): Promise<void> {
    try {
      this.db = await openDatabaseAsync(DB_NAME);
      await this.createTables();
    } catch (error) {
      console.error('Error initializing database:', error);
      throw error;
    }
  }

  private async createTables(): Promise<void> {
    try {
      await this.db.execAsync(`
        CREATE TABLE IF NOT EXISTS transactions (
          id TEXT PRIMARY KEY,
          type TEXT NOT NULL,
          amount REAL NOT NULL,
          category TEXT NOT NULL,
          description TEXT,
          date TEXT NOT NULL,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );

        CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
        CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
        CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category);

        CREATE TABLE IF NOT EXISTS chat_messages (
          id TEXT PRIMARY KEY,
          role TEXT NOT NULL,
          content TEXT NOT NULL,
          createdAt TEXT NOT NULL
        );

        CREATE TABLE IF NOT EXISTS recurring_expenses (
          id TEXT PRIMARY KEY,
          category TEXT NOT NULL,
          amount REAL NOT NULL,
          description TEXT,
          frequency TEXT NOT NULL,
          dayOfMonth INTEGER,
          dayOfWeek INTEGER,
          isActive INTEGER DEFAULT 1,
          createdAt TEXT NOT NULL,
          updatedAt TEXT NOT NULL
        );
      `);
    } catch (error) {
      console.error('Error creating tables:', error);
      throw error;
    }
  }

  async addTransaction(input: TransactionInput): Promise<Transaction> {
    try {
      const id = generateId();
      const now = new Date().toISOString();
      
      const transaction: Transaction = {
        id,
        type: input.type,
        amount: input.amount,
        category: input.category,
        description: input.description,
        date: input.date,
        createdAt: now,
        updatedAt: now,
      };

      await this.db.runAsync(
        `INSERT INTO transactions (id, type, amount, category, description, date, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          transaction.id,
          transaction.type,
          transaction.amount,
          transaction.category,
          transaction.description,
          transaction.date,
          transaction.createdAt,
          transaction.updatedAt,
        ]
      );

      return transaction;
    } catch (error) {
      console.error('Error adding transaction:', error);
      throw error;
    }
  }

  async updateTransaction(id: string, input: Partial<TransactionInput>): Promise<Transaction> {
    try {
      const now = new Date().toISOString();
      const transaction = await this.getTransaction(id);

      if (!transaction) {
        throw new Error('Transaction not found');
      }

      const updated: Transaction = {
        ...transaction,
        ...input,
        updatedAt: now,
      };

      const updates = [];
      const values = [];

      if (input.type !== undefined) {
        updates.push('type = ?');
        values.push(input.type);
      }
      if (input.amount !== undefined) {
        updates.push('amount = ?');
        values.push(input.amount);
      }
      if (input.category !== undefined) {
        updates.push('category = ?');
        values.push(input.category);
      }
      if (input.description !== undefined) {
        updates.push('description = ?');
        values.push(input.description);
      }
      if (input.date !== undefined) {
        updates.push('date = ?');
        values.push(input.date);
      }

      updates.push('updatedAt = ?');
      values.push(now);
      values.push(id);

      await this.db.runAsync(
        `UPDATE transactions SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      return updated;
    } catch (error) {
      console.error('Error updating transaction:', error);
      throw error;
    }
  }

  async deleteTransaction(id: string): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM transactions WHERE id = ?', [id]);
    } catch (error) {
      console.error('Error deleting transaction:', error);
      throw error;
    }
  }

  async getTransaction(id: string): Promise<Transaction | null> {
    try {
      const result = await this.db.getFirstAsync<Transaction>(
        'SELECT * FROM transactions WHERE id = ?',
        [id]
      );
      return result || null;
    } catch (error) {
      console.error('Error getting transaction:', error);
      throw error;
    }
  }

  async getAllTransactions(): Promise<Transaction[]> {
    try {
      const results = await this.db.getAllAsync<Transaction>(
        'SELECT * FROM transactions ORDER BY date DESC'
      );
      return results || [];
    } catch (error) {
      console.error('Error getting transactions:', error);
      throw error;
    }
  }

  async getTransactionsByType(type: TransactionType): Promise<Transaction[]> {
    try {
      const results = await this.db.getAllAsync<Transaction>(
        'SELECT * FROM transactions WHERE type = ? ORDER BY date DESC',
        [type]
      );
      return results || [];
    } catch (error) {
      console.error('Error getting transactions by type:', error);
      throw error;
    }
  }

  async getTransactionsByMonth(year: number, month: number): Promise<Transaction[]> {
    try {
      const startDate = new Date(year, month - 1, 1).toISOString();
      const endDate = new Date(year, month, 0, 23, 59, 59, 999).toISOString();

      const results = await this.db.getAllAsync<Transaction>(
        `SELECT * FROM transactions 
         WHERE date >= ? AND date <= ? 
         ORDER BY date DESC`,
        [startDate, endDate]
      );
      return results || [];
    } catch (error) {
      console.error('Error getting transactions by month:', error);
      throw error;
    }
  }

  async getTransactionsByCategory(category: string): Promise<Transaction[]> {
    try {
      const results = await this.db.getAllAsync<Transaction>(
        'SELECT * FROM transactions WHERE category = ? ORDER BY date DESC',
        [category]
      );
      return results || [];
    } catch (error) {
      console.error('Error getting transactions by category:', error);
      throw error;
    }
  }

  async getAllCategories(): Promise<string[]> {
    try {
      const results = await this.db.getAllAsync<{ category: string }>(
        'SELECT DISTINCT category FROM transactions ORDER BY category'
      );
      return results?.map(r => r.category) || [];
    } catch (error) {
      console.error('Error getting categories:', error);
      throw error;
    }
  }

  async saveMessage(role: string, content: string): Promise<ChatMessage> {
    try {
      const id = generateId();
      const now = new Date().toISOString();
      const message: ChatMessage = { id, role: role as 'user' | 'assistant', content, createdAt: now };

      await this.db.runAsync(
        'INSERT INTO chat_messages (id, role, content, createdAt) VALUES (?, ?, ?, ?)',
        [message.id, message.role, message.content, message.createdAt]
      );

      return message;
    } catch (error) {
      console.error('Error saving message:', error);
      throw error;
    }
  }

  async getChatHistory(): Promise<ChatMessage[]> {
    try {
      const results = await this.db.getAllAsync<ChatMessage>(
        'SELECT * FROM chat_messages ORDER BY createdAt ASC'
      );
      return results || [];
    } catch (error) {
      console.error('Error getting chat history:', error);
      throw error;
    }
  }

  async clearChatHistory(): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM chat_messages');
    } catch (error) {
      console.error('Error clearing chat history:', error);
      throw error;
    }
  }

  async clearAllData(): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM transactions');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }

  // ==================== Recurring Expenses ====================

  async addRecurringExpense(input: RecurringExpenseInput): Promise<RecurringExpense> {
    try {
      const id = generateId();
      const now = new Date().toISOString();

      const expense: RecurringExpense = {
        id,
        category: input.category,
        amount: input.amount,
        description: input.description,
        frequency: input.frequency,
        dayOfMonth: input.dayOfMonth,
        dayOfWeek: input.dayOfWeek,
        isActive: true,
        createdAt: now,
        updatedAt: now,
      };

      await this.db.runAsync(
        `INSERT INTO recurring_expenses (id, category, amount, description, frequency, dayOfMonth, dayOfWeek, isActive, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          expense.id,
          expense.category,
          expense.amount,
          expense.description,
          expense.frequency,
          expense.dayOfMonth ?? null,
          expense.dayOfWeek ?? null,
          expense.isActive ? 1 : 0,
          expense.createdAt,
          expense.updatedAt,
        ]
      );

      return expense;
    } catch (error) {
      console.error('Error adding recurring expense:', error);
      throw error;
    }
  }

  async getAllRecurringExpenses(): Promise<RecurringExpense[]> {
    try {
      const results = await this.db.getAllAsync<any>(
        'SELECT * FROM recurring_expenses ORDER BY createdAt DESC'
      );
      return (results || []).map((row: any) => ({
        ...row,
        isActive: row.isActive === 1,
      }));
    } catch (error) {
      console.error('Error getting recurring expenses:', error);
      throw error;
    }
  }

  async deleteRecurringExpense(id: string): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM recurring_expenses WHERE id = ?', [id]);
    } catch (error) {
      console.error('Error deleting recurring expense:', error);
      throw error;
    }
  }

  async toggleRecurringExpense(id: string): Promise<void> {
    try {
      await this.db.runAsync(
        `UPDATE recurring_expenses SET isActive = CASE WHEN isActive = 1 THEN 0 ELSE 1 END, updatedAt = ? WHERE id = ?`,
        [new Date().toISOString(), id]
      );
    } catch (error) {
      console.error('Error toggling recurring expense:', error);
      throw error;
    }
  }

  async getDueRecurringExpenses(): Promise<RecurringExpense[]> {
    try {
      const all = await this.getAllRecurringExpenses();
      const now = new Date();
      const today = now.getDate();
      const dayOfWeek = now.getDay();

      return all.filter((expense) => {
        if (!expense.isActive) return false;
        switch (expense.frequency) {
          case 'daily':
            return true;
          case 'weekly':
            return expense.dayOfWeek === dayOfWeek;
          case 'monthly':
            return expense.dayOfMonth === today;
          case 'yearly':
            return expense.dayOfMonth === today && now.getMonth() === 0;
          default:
            return false;
        }
      });
    } catch (error) {
      console.error('Error getting due recurring expenses:', error);
      throw error;
    }
  }
}

export default DatabaseService.getInstance();
