import { Database } from '@nozbe/watermelondb';
import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';

import { schema } from './schema';
import Account from './models/Account';
import Category from './models/Category';
import Transaction from './models/Transaction';
import Budget from './models/Budget';
import SavingsGoal from './models/SavingsGoal';
import Bank from './models/Bank';
import Currency from './models/Currency';
import UserProfile from './models/UserProfile';

// Configuración del adaptador SQLite
const adapter = new SQLiteAdapter({
  schema,
  dbName: 'finmaster',
  onSetUpError: (error) => {
    console.error('❌ Database setup error:', error);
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
    Bank,
    Currency,
    UserProfile,
  ],
});

// Exportar los modelos para facilitar su uso
export { Account, Category, Transaction, Budget, SavingsGoal, Bank, Currency, UserProfile };

// Función para inicializar datos por defecto
export const initializeDefaultData = async () => {
  try {
    console.log('🔄 Inicializando datos por defecto...');
    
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
        { name: 'Vivienda', icon: 'home', color: '#FF7675' },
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

      // Crear bancos por defecto
      const defaultBanks = [
        // Perú
        { name: 'Banco de Crédito del Perú', code: 'BCP', color: '#1E40AF', country: 'PE', website: 'https://www.viabcp.com', phone: '+51 1 311-9898' },
        { name: 'Banco Continental', code: 'BBVA', color: '#0066A1', country: 'PE', website: 'https://www.bbva.pe', phone: '+51 1 595-0000' },
        { name: 'Scotiabank Perú', code: 'BNS', color: '#D32F2F', country: 'PE', website: 'https://www.scotiabank.com.pe', phone: '+51 1 211-9000' },
        { name: 'Interbank', code: 'IBK', color: '#00A0B0', country: 'PE', website: 'https://www.interbank.pe', phone: '+51 1 311-9000' },
        
        // Honduras
        { name: 'Banco Atlántida', code: 'BAC', color: '#0066CC', country: 'HN', website: 'https://www.bancatlan.hn', phone: '+504 2280-1010' },
        { name: 'Banco de Occidente', code: 'BANHPROVI', color: '#8B1538', country: 'HN', website: 'https://www.banpais.hn', phone: '+504 2216-8000' },
        { name: 'Banco Ficohsa', code: 'FICOHSA', color: '#E31837', country: 'HN', website: 'https://www.ficohsa.com', phone: '+504 2239-6000' },
        { name: 'Banco BAC Credomatic', code: 'BAC', color: '#1B4B8C', country: 'HN', website: 'https://www.baccredomatic.com', phone: '+504 2280-4000' },
        
        // Costa Rica
        { name: 'Banco Nacional de Costa Rica', code: 'BNCR', color: '#1E3A8A', country: 'CR', website: 'https://www.bncr.fi.cr', phone: '+506 2212-2000' },
        { name: 'Banco de Costa Rica', code: 'BCR', color: '#10B981', country: 'CR', website: 'https://www.bancobcr.com', phone: '+506 2287-9000' },
        { name: 'BAC San José', code: 'BAC-SJ', color: '#1B4B8C', country: 'CR', website: 'https://www.bac.net', phone: '+506 2295-9797' },
        { name: 'Banco Popular', code: 'BP', color: '#F59E0B', country: 'CR', website: 'https://www.bancopopular.fi.cr', phone: '+506 2211-8000' },
        
        // El Salvador
        { name: 'Banco Agrícola', code: 'BAGRICOLA', color: '#059669', country: 'SV', website: 'https://www.bancoagricola.com', phone: '+503 2267-5000' },
        { name: 'Banco de América Central', code: 'BAC-SV', color: '#1B4B8C', country: 'SV', website: 'https://www.bac.net', phone: '+503 2267-8000' },
        { name: 'Banco Cuscatlán', code: 'CUSCATLAN', color: '#DC2626', country: 'SV', website: 'https://www.bancocuscatlan.com', phone: '+503 2212-5000' },
        { name: 'Banco Davivienda', code: 'DAVIVIENDA-SV', color: '#DC2626', country: 'SV', website: 'https://www.davivienda.com.sv', phone: '+503 2283-8000' },
        
        // Guatemala
        { name: 'Banco Industrial', code: 'BI', color: '#DC2626', country: 'GT', website: 'https://www.bi.com.gt', phone: '+502 2420-3000' },
        { name: 'Banco de Guatemala', code: 'BANGUAT', color: '#1E40AF', country: 'GT', website: 'https://www.banguat.gob.gt', phone: '+502 2429-6000' },
        { name: 'BAC Credomatic Guatemala', code: 'BAC-GT', color: '#1B4B8C', country: 'GT', website: 'https://www.baccredomatic.com', phone: '+502 2338-8888' },
        { name: 'Banco G&T Continental', code: 'GYT', color: '#059669', country: 'GT', website: 'https://www.gytcontinental.com.gt', phone: '+502 2338-6801' },
      ];

      for (const bank of defaultBanks) {
        await database.get<Bank>('banks').create(bankRecord => {
          bankRecord.name = bank.name;
          bankRecord.code = bank.code;
          bankRecord.logoUrl = '';
          bankRecord.color = bank.color;
          bankRecord.country = bank.country;
          bankRecord.website = bank.website;
          bankRecord.phone = bank.phone;
          bankRecord.isActive = true;
        });
      }

      // Crear monedas por defecto
      const defaultCurrencies = [
        { code: 'USD', name: 'Dólar Estadounidense', symbol: '$', exchangeRate: 1.0, decimalPlaces: 2, isBase: true },
        { code: 'PEN', name: 'Sol Peruano', symbol: 'S/', exchangeRate: 3.75, decimalPlaces: 2, isBase: false },
        { code: 'EUR', name: 'Euro', symbol: '€', exchangeRate: 0.85, decimalPlaces: 2, isBase: false },
        { code: 'GBP', name: 'Libra Esterlina', symbol: '£', exchangeRate: 0.73, decimalPlaces: 2, isBase: false },
      ];

      for (const currency of defaultCurrencies) {
        await database.get<Currency>('currencies').create(currencyRecord => {
          currencyRecord.code = currency.code;
          currencyRecord.name = currency.name;
          currencyRecord.symbol = currency.symbol;
          currencyRecord.exchangeRate = currency.exchangeRate;
          currencyRecord.decimalPlaces = currency.decimalPlaces;
          currencyRecord.isBase = currency.isBase;
          currencyRecord.isActive = true;
        });
      }

      // Crear perfil de usuario por defecto
      await database.get<UserProfile>('user_profile').create(profile => {
        profile.firstName = 'Usuario';
        profile.lastName = 'Demo';
        profile.email = '';
        profile.phone = '';
        profile.avatarUrl = '';
        profile.dateOfBirth = '';
        profile.occupation = '';
        profile.monthlyIncome = 0;
        profile.defaultCurrency = 'USD';
        profile.themePreference = 'system';
        profile.notificationsEnabled = true;
        profile.biometricEnabled = false;
      });

      // Crear cuenta por defecto (ahora con referencia al primer banco)
      const banks = await database.get<Bank>('banks').query().fetch();
      const firstBank = banks.length > 0 ? banks[0] : null;

      await database.get<Account>('accounts').create(account => {
        account.name = 'Cuenta Principal';
        account.type = 'bank';
        account.balance = 0;
        account.currency = 'USD';
        account.color = '#4CAF50';
        account.icon = 'bank';
        account.bankId = firstBank?.id || '';
        account.accountNumber = '';
        account.isActive = true;
      });
    });
    
    console.log('✅ Datos por defecto inicializados correctamente');
  } catch (error) {
    console.error('❌ Error inicializando datos por defecto:', error);
    throw error;
  }
};

export default database;
