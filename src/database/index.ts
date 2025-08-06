import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { schema } from './schema';
import Account from './models/Account';
import Category from './models/Category';
import Transaction from './models/Transaction';
import Budget from './models/Budget';
import SavingsGoal from './models/SavingsGoal';

// Configuración del adaptador SQLite
const adapter = new SQLiteAdapter({
  schema,
  // Para producción, usar archivos separados
  // dbName: 'finmaster.db',
  // Para desarrollo, usar memoria
  dbName: 'finmaster',
  // migrations,
  jsi: true, // Habilita JSI para mejor rendimiento
  onSetUpError: (error) => {
    console.error('Database setup error:', error);
  }
});

// Crear la base de datos
export const database = new Database({
  adapter,
  modelClasses: [
    Account,
    Category,
    Transaction,
    Budget,
    SavingsGoal,
  ],
});

// Exportar los modelos para facilitar su uso
export { Account, Category, Transaction, Budget, SavingsGoal };

// Función para inicializar datos por defecto
export const initializeDefaultData = async () => {
  await database.write(async () => {
    // Crear categorías por defecto para gastos
    const expenseCategories = [
      { name: 'Alimentación', icon: 'food', color: '#FF6B6B' },
      { name: 'Transporte', icon: 'car', color: '#4ECDC4' },
      { name: 'Entretenimiento', icon: 'movie', color: '#45B7D1' },
      { name: 'Servicios', icon: 'lightbulb', color: '#96CEB4' },
      { name: 'Salud', icon: 'medical-bag', color: '#FECA57' },
      { name: 'Educación', icon: 'school', color: '#FF9FF3' },
      { name: 'Compras', icon: 'shopping', color: '#54A0FF' },
      { name: 'Otros', icon: 'dots-horizontal', color: '#5F27CD' },
    ];

    // Crear categorías por defecto para ingresos
    const incomeCategories = [
      { name: 'Salario', icon: 'cash', color: '#00D2D3' },
      { name: 'Freelance', icon: 'laptop', color: '#FF9F43' },
      { name: 'Inversiones', icon: 'trending-up', color: '#00C9FF' },
      { name: 'Otros Ingresos', icon: 'plus', color: '#7BED9F' },
    ];

    // Crear categorías de gastos
    for (const cat of expenseCategories) {
      await database.get<Category>('categories').create(category => {
        category.name = cat.name;
        category.type = 'expense';
        category.icon = cat.icon;
        category.color = cat.color;
        category.isActive = true;
      });
    }

    // Crear categorías de ingresos
    for (const cat of incomeCategories) {
      await database.get<Category>('categories').create(category => {
        category.name = cat.name;
        category.type = 'income';
        category.icon = cat.icon;
        category.color = cat.color;
        category.isActive = true;
      });
    }

    // Crear cuenta por defecto
    await database.get<Account>('accounts').create(account => {
      account.name = 'Cuenta Principal';
      account.type = 'bank';
      account.balance = 0;
      account.currency = '$';
      account.color = '#4CAF50';
      account.icon = 'bank';
      account.isActive = true;
    });
  });
};

export default database;
