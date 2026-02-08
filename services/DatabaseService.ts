import { openDatabaseAsync } from 'expo-sqlite';
import { Transaction, TransactionType, TransactionInput } from '@/types/Transaction';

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

  async clearAllData(): Promise<void> {
    try {
      await this.db.runAsync('DELETE FROM transactions');
    } catch (error) {
      console.error('Error clearing data:', error);
      throw error;
    }
  }
}

export default DatabaseService.getInstance();
