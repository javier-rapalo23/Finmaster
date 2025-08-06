import { database, Account, Category, Transaction, Budget, SavingsGoal } from './index';
import { Q } from '@nozbe/watermelondb';

// Servicios para Account
export const AccountService = {
  // Obtener todas las cuentas activas
  getAll: () => database.get<Account>('accounts').query(Q.where('is_active', true)),
  
  // Obtener cuenta por ID
  getById: (id: string) => database.get<Account>('accounts').find(id),
  
  // Crear nueva cuenta
  create: async (data: {
    name: string;
    type: 'bank' | 'cash' | 'credit' | 'savings';
    balance: number;
    currency: string;
    color: string;
    icon: string;
  }) => {
    return database.write(async () => {
      return database.get<Account>('accounts').create(account => {
        account.name = data.name;
        account.type = data.type;
        account.balance = data.balance;
        account.currency = data.currency;
        account.color = data.color;
        account.icon = data.icon;
        account.isActive = true;
      });
    });
  },

  // Calcular balance total
  getTotalBalance: async () => {
    const accounts = await database.get<Account>('accounts')
      .query(Q.where('is_active', true))
      .fetch();
    
    return accounts.reduce((total, account) => total + account.balance, 0);
  }
};

// Servicios para Category
export const CategoryService = {
  // Obtener todas las categorías activas
  getAll: () => database.get<Category>('categories').query(Q.where('is_active', true)),
  
  // Obtener categorías por tipo
  getByType: (type: 'income' | 'expense') => 
    database.get<Category>('categories').query(
      Q.where('is_active', true),
      Q.where('type', type)
    ),
  
  // Crear nueva categoría
  create: async (data: {
    name: string;
    type: 'income' | 'expense';
    color: string;
    icon: string;
    parentId?: string;
  }) => {
    return database.write(async () => {
      return database.get<Category>('categories').create(category => {
        category.name = data.name;
        category.type = data.type;
        category.color = data.color;
        category.icon = data.icon;
        if (data.parentId) category.parentId = data.parentId;
        category.isActive = true;
      });
    });
  }
};

// Servicios para Transaction
export const TransactionService = {
  // Obtener todas las transacciones
  getAll: () => database.get<Transaction>('transactions').query(
    Q.sortBy('date', Q.desc)
  ),
  
  // Obtener transacciones recientes
  getRecent: (limit: number = 10) => 
    database.get<Transaction>('transactions').query(
      Q.sortBy('date', Q.desc),
      Q.take(limit)
    ),
  
  // Obtener transacciones por periodo
  getByDateRange: (startDate: Date, endDate: Date) =>
    database.get<Transaction>('transactions').query(
      Q.where('date', Q.gte(startDate.getTime())),
      Q.where('date', Q.lte(endDate.getTime())),
      Q.sortBy('date', Q.desc)
    ),
  
  // Crear nueva transacción
  create: async (data: {
    amount: number;
    description: string;
    type: 'income' | 'expense' | 'transfer';
    accountId: string;
    categoryId: string;
    toAccountId?: string;
    notes?: string;
    date?: Date;
  }) => {
    return database.write(async () => {
      const transaction = await database.get<Transaction>('transactions').create(tx => {
        tx.amount = data.amount;
        tx.description = data.description;
        tx.type = data.type;
        tx.accountId = data.accountId;
        tx.categoryId = data.categoryId;
        if (data.toAccountId) tx.toAccountId = data.toAccountId;
        if (data.notes) tx.notes = data.notes;
        tx.date = data.date || new Date();
      });

      // Actualizar balance de la cuenta
      const account = await database.get<Account>('accounts').find(data.accountId);
      await account.update(acc => {
        const amount = data.type === 'expense' ? -data.amount : data.amount;
        acc.balance = acc.balance + amount;
      });

      // Si es transferencia, actualizar cuenta destino
      if (data.type === 'transfer' && data.toAccountId) {
        const toAccount = await database.get<Account>('accounts').find(data.toAccountId);
        await toAccount.update(acc => {
          acc.balance = acc.balance + data.amount;
        });
      }

      return transaction;
    });
  },

  // Obtener resumen mensual
  getMonthlyStats: async (year: number, month: number) => {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0);
    
    const transactions = await database.get<Transaction>('transactions').query(
      Q.where('date', Q.gte(startDate.getTime())),
      Q.where('date', Q.lte(endDate.getTime()))
    ).fetch();

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    return { income, expenses, balance: income - expenses };
  }
};

// Servicios para Budget
export const BudgetService = {
  // Obtener presupuestos activos
  getActive: () => database.get<Budget>('budgets').query(Q.where('is_active', true)),
  
  // Crear nuevo presupuesto
  create: async (data: {
    name: string;
    amount: number;
    period: 'monthly' | 'weekly' | 'yearly';
    categoryId: string;
    startDate: Date;
    endDate: Date;
  }) => {
    return database.write(async () => {
      return database.get<Budget>('budgets').create(budget => {
        budget.name = data.name;
        budget.amount = data.amount;
        budget.period = data.period;
        budget.categoryId = data.categoryId;
        budget.startDate = data.startDate;
        budget.endDate = data.endDate;
        budget.isActive = true;
      });
    });
  }
};

// Servicios para SavingsGoal
export const SavingsGoalService = {
  // Obtener metas activas
  getActive: () => database.get<SavingsGoal>('savings_goals').query(Q.where('is_active', true)),
  
  // Crear nueva meta
  create: async (data: {
    name: string;
    targetAmount: number;
    currentAmount: number;
    targetDate: Date;
    accountId: string;
    description?: string;
    color: string;
    icon: string;
  }) => {
    return database.write(async () => {
      return database.get<SavingsGoal>('savings_goals').create(goal => {
        goal.name = data.name;
        goal.targetAmount = data.targetAmount;
        goal.currentAmount = data.currentAmount;
        goal.targetDate = data.targetDate;
        goal.accountId = data.accountId;
        if (data.description) goal.description = data.description;
        goal.color = data.color;
        goal.icon = data.icon;
        goal.isActive = true;
      });
    });
  }
};
