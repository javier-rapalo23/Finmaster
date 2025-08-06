import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export type BudgetPeriod = 'monthly' | 'weekly' | 'yearly';

export default class Budget extends Model {
  static table = 'budgets';

  @field('name') name!: string;
  @field('amount') amount!: number;
  @field('period') period!: BudgetPeriod;
  @field('category_id') categoryId!: string;
  @readonly @date('start_date') startDate!: Date;
  @readonly @date('end_date') endDate!: Date;
  @field('is_active') isActive!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // Relaciones
  @relation('categories', 'category_id') category: any;

  get formattedAmount(): string {
    return `$${this.amount.toLocaleString('es-ES', { 
      minimumFractionDigits: 2 
    })}`;
  }

  get isExpired(): boolean {
    return this.endDate < new Date();
  }

  get daysRemaining(): number {
    const now = new Date();
    const diff = this.endDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }
}
