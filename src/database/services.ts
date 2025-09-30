import { database, Account, Category, Transaction, Budget, SavingsGoal, Bank, Currency, UserProfile } from './index';
import { Q } from '@nozbe/watermelondb';
import { BudgetTrackingService } from './BudgetTrackingService';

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
    bankId?: string;
    accountNumber?: string;
  }) => {
    return database.write(async () => {
      return database.get<Account>('accounts').create(account => {
        account.name = data.name;
        account.type = data.type;
        account.balance = data.balance;
        account.currency = data.currency;
        account.color = data.color;
        account.icon = data.icon;
        account.bankId = data.bankId || '';
        account.accountNumber = data.accountNumber || '';
        account.isActive = true;
      });
    });
  },

  // Crear nueva cuenta (alias para compatibilidad)
  createAccount: async (data: {
    name: string;
    type: 'bank' | 'cash' | 'credit' | 'savings';
    balance: number;
    currency: string;
    color: string;
    icon: string;
    bankId?: string;
    accountNumber?: string;
  }) => {
    return AccountService.create(data);
  },

  // Actualizar cuenta existente
  updateAccount: async (accountId: string, data: {
    name: string;
    type: 'bank' | 'cash' | 'credit' | 'savings';
    balance: number;
    currency: string;
    color: string;
    icon: string;
    bankId?: string;
    accountNumber?: string;
  }) => {
    return database.write(async () => {
      const account = await database.get<Account>('accounts').find(accountId);
      return account.update(acc => {
        acc.name = data.name;
        acc.type = data.type;
        acc.balance = data.balance;
        acc.currency = data.currency;
        acc.color = data.color;
        acc.icon = data.icon;
        acc.bankId = data.bankId || '';
        acc.accountNumber = data.accountNumber || '';
      });
    });
  },

  // Eliminar cuenta (marcar como inactiva)
  deleteAccount: async (accountId: string) => {
    return database.write(async () => {
      const account = await database.get<Account>('accounts').find(accountId);
      return account.update(acc => {
        acc.isActive = false;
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
  },

  // Actualizar categoría existente
  update: async (categoryId: string, data: {
    name: string;
    type: 'income' | 'expense';
    color: string;
    icon: string;
    parentId?: string;
  }) => {
    return database.write(async () => {
      const category = await database.get<Category>('categories').find(categoryId);
      return category.update(cat => {
        cat.name = data.name;
        cat.type = data.type;
        cat.color = data.color;
        cat.icon = data.icon;
        if (data.parentId) cat.parentId = data.parentId;
      });
    });
  },

  // Eliminar categoría (marcar como inactiva)
  delete: async (categoryId: string) => {
    return database.write(async () => {
      const category = await database.get<Category>('categories').find(categoryId);
      return category.update(cat => {
        cat.isActive = false;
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
    budgetId?: string;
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
        if (data.budgetId) tx.budgetId = data.budgetId;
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

      // Actualizar presupuesto si está asignado y no es transferencia entre cuentas propias
      if (data.budgetId && data.type !== 'transfer') {
        const budget = await database.get<Budget>('budgets').find(data.budgetId);
        await budget.update(budget => {
          budget.spent += Math.abs(data.amount);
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
    categoryId?: string;
    resetDay?: number;
    startDate: Date;
    endDate: Date;
  }) => {
    return database.write(async () => {
      return database.get<Budget>('budgets').create(budget => {
        budget.name = data.name;
        budget.amount = data.amount;
        budget.spent = 0;
        budget.period = data.period;
        if (data.categoryId) budget.categoryId = data.categoryId;
        budget.resetDay = data.resetDay || 1;
        budget.startDate = data.startDate;
        budget.endDate = data.endDate;
        budget.isActive = true;
      });
    });
  },

  // Crear nuevo presupuesto (alias para compatibilidad)
  createBudget: async (data: {
    name: string;
    amount: number;
    period: 'monthly' | 'weekly' | 'yearly';
    categoryId?: string;
    resetDay?: number;
    startDate: Date;
    endDate: Date;
  }) => {
    return BudgetService.create(data);
  },

  // Actualizar presupuesto existente
  updateBudget: async (budgetId: string, data: {
    name: string;
    amount: number;
    period: 'monthly' | 'weekly' | 'yearly';
    categoryId?: string;
    resetDay?: number;
    startDate: Date;
    endDate: Date;
  }) => {
    return database.write(async () => {
      const budget = await database.get<Budget>('budgets').find(budgetId);
      return budget.update(bdg => {
        bdg.name = data.name;
        bdg.amount = data.amount;
        bdg.period = data.period;
        if (data.categoryId) bdg.categoryId = data.categoryId;
        if (data.resetDay) bdg.resetDay = data.resetDay;
        bdg.startDate = data.startDate;
        bdg.endDate = data.endDate;
      });
    });
  },

  // Eliminar presupuesto (marcar como inactivo)
  deleteBudget: async (budgetId: string) => {
    return database.write(async () => {
      const budget = await database.get<Budget>('budgets').find(budgetId);
      return budget.update(bdg => {
        bdg.isActive = false;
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

// Servicios para Bank
export const BankService = {
  // Obtener todos los bancos activos
  getAll: () => database.get<Bank>('banks').query(Q.where('is_active', true)),
  
  // Obtener banco por ID
  getById: (id: string) => database.get<Bank>('banks').find(id),
  
  // Obtener bancos por país
  getByCountry: (country: string) => database.get<Bank>('banks').query(
    Q.where('is_active', true),
    Q.where('country', country)
  ),
  
  // Crear nuevo banco
  createBank: async (data: {
    name: string;
    code: string;
    logoUrl: string;
    color: string;
    country: string;
    website: string;
    phone: string;
  }) => {
    return database.write(async () => {
      return database.get<Bank>('banks').create(bank => {
        bank.name = data.name;
        bank.code = data.code;
        bank.logoUrl = data.logoUrl;
        bank.color = data.color;
        bank.country = data.country;
        bank.website = data.website;
        bank.phone = data.phone;
        bank.isActive = true;
      });
    });
  },

  // Actualizar banco existente
  updateBank: async (bankId: string, data: {
    name: string;
    code: string;
    logoUrl: string;
    color: string;
    country: string;
    website: string;
    phone: string;
  }) => {
    return database.write(async () => {
      const bank = await database.get<Bank>('banks').find(bankId);
      return bank.update(b => {
        b.name = data.name;
        b.code = data.code;
        b.logoUrl = data.logoUrl;
        b.color = data.color;
        b.country = data.country;
        b.website = data.website;
        b.phone = data.phone;
      });
    });
  },

  // Eliminar banco (marcar como inactivo)
  deleteBank: async (bankId: string) => {
    return database.write(async () => {
      const bank = await database.get<Bank>('banks').find(bankId);
      return bank.update(b => {
        b.isActive = false;
      });
    });
  }
};

// Servicios para Currency
export const CurrencyService = {
  // Obtener todas las monedas activas
  getAll: () => database.get<Currency>('currencies').query(Q.where('is_active', true)),
  
  // Obtener moneda base
  getBase: () => database.get<Currency>('currencies').query(
    Q.where('is_active', true),
    Q.where('is_base', true)
  ),
  
  // Obtener moneda por código
  getByCode: (code: string) => database.get<Currency>('currencies').query(
    Q.where('is_active', true),
    Q.where('code', code)
  ),

  // Crear nueva moneda
  createCurrency: async (data: {
    code: string;
    name: string;
    symbol: string;
    exchangeRate: number;
    decimalPlaces: number;
    isBase: boolean;
  }) => {
    return database.write(async () => {
      // Si es moneda base, desactivar la anterior
      if (data.isBase) {
        const currentBase = await database.get<Currency>('currencies')
          .query(Q.where('is_base', true)).fetch();
        
        for (const currency of currentBase) {
          await currency.update(c => { c.isBase = false; });
        }
      }

      return database.get<Currency>('currencies').create(currency => {
        currency.code = data.code;
        currency.name = data.name;
        currency.symbol = data.symbol;
        currency.exchangeRate = data.exchangeRate;
        currency.decimalPlaces = data.decimalPlaces;
        currency.isBase = data.isBase;
        currency.isActive = true;
      });
    });
  },

  // Actualizar moneda existente
  updateCurrency: async (currencyId: string, data: {
    name: string;
    symbol: string;
    exchangeRate: number;
    decimalPlaces: number;
    isBase: boolean;
  }) => {
    return database.write(async () => {
      // Si es moneda base, desactivar la anterior
      if (data.isBase) {
        const currentBase = await database.get<Currency>('currencies')
          .query(Q.where('is_base', true)).fetch();
        
        for (const currency of currentBase) {
          if (currency.id !== currencyId) {
            await currency.update(c => { c.isBase = false; });
          }
        }
      }

      const currency = await database.get<Currency>('currencies').find(currencyId);
      return currency.update(c => {
        c.name = data.name;
        c.symbol = data.symbol;
        c.exchangeRate = data.exchangeRate;
        c.decimalPlaces = data.decimalPlaces;
        c.isBase = data.isBase;
      });
    });
  },

  // Eliminar moneda (marcar como inactiva)
  deleteCurrency: async (currencyId: string) => {
    return database.write(async () => {
      const currency = await database.get<Currency>('currencies').find(currencyId);
      return currency.update(c => {
        c.isActive = false;
      });
    });
  }
};

// Servicios para UserProfile
export const UserProfileService = {
  // Obtener perfil de usuario (siempre debe haber solo uno)
  get: async () => {
    const profiles = await database.get<UserProfile>('user_profile').query().fetch();
    return profiles.length > 0 ? profiles[0] : null;
  },
  
  // Crear perfil de usuario
  create: async (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    avatarUrl?: string;
    dateOfBirth?: string;
    occupation?: string;
    monthlyIncome: number;
    defaultCurrency: string;
    themePreference: string;
    notificationsEnabled: boolean;
    biometricEnabled: boolean;
  }) => {
    return database.write(async () => {
      // Eliminar perfil anterior si existe
      const existingProfiles = await database.get<UserProfile>('user_profile').query().fetch();
      for (const profile of existingProfiles) {
        await profile.destroyPermanently();
      }

      return database.get<UserProfile>('user_profile').create(profile => {
        profile.firstName = data.firstName;
        profile.lastName = data.lastName;
        profile.email = data.email;
        profile.phone = data.phone;
        if (data.avatarUrl) profile.avatarUrl = data.avatarUrl;
        if (data.dateOfBirth) profile.dateOfBirth = data.dateOfBirth;
        if (data.occupation) profile.occupation = data.occupation;
        profile.monthlyIncome = data.monthlyIncome;
        profile.defaultCurrency = data.defaultCurrency;
        profile.themePreference = data.themePreference;
        profile.notificationsEnabled = data.notificationsEnabled;
        profile.biometricEnabled = data.biometricEnabled;
      });
    });
  },

  // Actualizar perfil de usuario
  update: async (data: {
    firstName: string;
    lastName: string;
    email: string;
    phone: string;
    avatarUrl?: string;
    dateOfBirth?: string;
    occupation?: string;
    monthlyIncome: number;
    defaultCurrency: string;
    themePreference: string;
    notificationsEnabled: boolean;
    biometricEnabled: boolean;
  }) => {
    return database.write(async () => {
      const profile = await UserProfileService.get();
      if (!profile) {
        return UserProfileService.create(data);
      }

      return profile.update(p => {
        p.firstName = data.firstName;
        p.lastName = data.lastName;
        p.email = data.email;
        p.phone = data.phone;
        if (data.avatarUrl !== undefined) p.avatarUrl = data.avatarUrl;
        if (data.dateOfBirth !== undefined) p.dateOfBirth = data.dateOfBirth;
        if (data.occupation !== undefined) p.occupation = data.occupation;
        p.monthlyIncome = data.monthlyIncome;
        p.defaultCurrency = data.defaultCurrency;
        p.themePreference = data.themePreference;
        p.notificationsEnabled = data.notificationsEnabled;
        p.biometricEnabled = data.biometricEnabled;
      });
    });
  }
};
