import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export type TransactionType = 'income' | 'expense' | 'transfer';

export default class Transaction extends Model {
  static table = 'transactions';

  @field('amount') amount!: number;
  @field('description') description!: string;
  @field('type') type!: TransactionType;
  @field('account_id') accountId!: string;
  @field('category_id') categoryId!: string;
  @field('budget_id') budgetId?: string;
  @field('to_account_id') toAccountId?: string;
  @field('notes') notes?: string;
  @date('date') date!: Date;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // Relaciones
  @relation('accounts', 'account_id') account: any;
  @relation('categories', 'category_id') category: any;
  @relation('budgets', 'budget_id') budget: any;
  @relation('accounts', 'to_account_id') toAccount: any;

  get formattedAmount(): string {
    const sign = this.type === 'expense' ? '-' : '+';
    return `${sign}$${Math.abs(this.amount).toLocaleString('es-ES', { 
      minimumFractionDigits: 2 
    })}`;
  }

  get formattedDate(): string {
    return this.date.toLocaleDateString('es-ES', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }

  get isTransfer(): boolean {
    return this.type === 'transfer';
  }
}
