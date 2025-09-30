import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 3, // Incrementamos la versión para presupuestos vinculados
  tables: [
    // Tabla de Cuentas (Cuentas bancarias, efectivo, etc.)
    tableSchema({
      name: 'accounts',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'type', type: 'string' }, // 'bank', 'cash', 'credit', 'savings'
        { name: 'balance', type: 'number' },
        { name: 'currency', type: 'string' },
        { name: 'color', type: 'string' },
        { name: 'icon', type: 'string' },
        { name: 'bank_id', type: 'string', isOptional: true }, // Referencia al banco
        { name: 'account_number', type: 'string', isOptional: true },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Tabla de Categorías
    tableSchema({
      name: 'categories',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'type', type: 'string' }, // 'income', 'expense'
        { name: 'color', type: 'string' },
        { name: 'icon', type: 'string' },
        { name: 'parent_id', type: 'string', isOptional: true },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Tabla de Transacciones
    tableSchema({
      name: 'transactions',
      columns: [
        { name: 'amount', type: 'number' },
        { name: 'description', type: 'string' },
        { name: 'type', type: 'string' }, // 'income', 'expense', 'transfer'
        { name: 'account_id', type: 'string' },
        { name: 'category_id', type: 'string' },
        { name: 'budget_id', type: 'string', isOptional: true }, // Vínculo con presupuesto
        { name: 'to_account_id', type: 'string', isOptional: true }, // Para transferencias
        { name: 'date', type: 'number' },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Tabla de Presupuestos
    tableSchema({
      name: 'budgets',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'amount', type: 'number' },
        { name: 'spent', type: 'number' }, // Gastado en el período actual
        { name: 'period', type: 'string' }, // 'monthly', 'weekly', 'yearly'
        { name: 'reset_day', type: 'number' }, // Día del mes para reset (1-31)
        { name: 'category_id', type: 'string', isOptional: true }, // Ahora opcional para flexibilidad
        { name: 'start_date', type: 'number' },
        { name: 'end_date', type: 'number' },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Tabla de Metas de Ahorro
    tableSchema({
      name: 'savings_goals',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'target_amount', type: 'number' },
        { name: 'current_amount', type: 'number' },
        { name: 'target_date', type: 'number' },
        { name: 'account_id', type: 'string' },
        { name: 'description', type: 'string', isOptional: true },
        { name: 'color', type: 'string' },
        { name: 'icon', type: 'string' },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Tabla de Bancos
    tableSchema({
      name: 'banks',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'code', type: 'string' },
        { name: 'logo_url', type: 'string' },
        { name: 'color', type: 'string' },
        { name: 'country', type: 'string' },
        { name: 'website', type: 'string' },
        { name: 'phone', type: 'string' },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Tabla de Monedas
    tableSchema({
      name: 'currencies',
      columns: [
        { name: 'code', type: 'string' },
        { name: 'name', type: 'string' },
        { name: 'symbol', type: 'string' },
        { name: 'exchange_rate', type: 'number' },
        { name: 'decimal_places', type: 'number' },
        { name: 'is_base', type: 'boolean' },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Tabla de Perfil de Usuario
    tableSchema({
      name: 'user_profile',
      columns: [
        { name: 'first_name', type: 'string' },
        { name: 'last_name', type: 'string' },
        { name: 'email', type: 'string' },
        { name: 'phone', type: 'string' },
        { name: 'avatar_url', type: 'string', isOptional: true },
        { name: 'date_of_birth', type: 'string', isOptional: true },
        { name: 'occupation', type: 'string', isOptional: true },
        { name: 'monthly_income', type: 'number' },
        { name: 'default_currency', type: 'string' },
        { name: 'theme_preference', type: 'string' },
        { name: 'notifications_enabled', type: 'boolean' },
        { name: 'biometric_enabled', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),
  ],
});
