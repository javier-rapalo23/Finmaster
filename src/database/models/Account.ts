import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, children, relation } from '@nozbe/watermelondb/decorators';

export type AccountType = 'bank' | 'cash' | 'credit' | 'savings';

export default class Account extends Model {
  static table = 'accounts';

  @field('name') name!: string;
  @field('type') type!: AccountType;
  @field('balance') balance!: number;
  @field('currency') currency!: string;
  @field('color') color!: string;
  @field('icon') icon!: string;
  @field('bank_id') bankId!: string;
  @field('account_number') accountNumber!: string;
  @field('is_active') isActive!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // Relaciones
  @children('transactions') transactions: any;
  @children('savings_goals') savingsGoals: any;
  @relation('banks', 'bank_id') bank: any;

  // Métodos
  async updateBalance(amount: number): Promise<void> {
    await this.update(account => {
      account.balance = this.balance + amount;
    });
  }

  get formattedBalance(): string {
    return `${this.currency} ${this.balance.toLocaleString('es-ES', { 
      minimumFractionDigits: 2 
    })}`;
  }
}
