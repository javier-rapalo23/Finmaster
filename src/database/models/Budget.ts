import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export type BudgetPeriod = 'monthly' | 'weekly' | 'yearly';

export default class Budget extends Model {
  static table = 'budgets';

  @field('name') name!: string;
  @field('amount') amount!: number;
  @field('spent') spent!: number;
  @field('period') period!: BudgetPeriod;
  @field('reset_day') resetDay!: number;
  @field('category_id') categoryId?: string;
  @date('start_date') startDate!: Date;
  @date('end_date') endDate!: Date;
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

  get formattedSpent(): string {
    return `$${this.spent.toLocaleString('es-ES', { 
      minimumFractionDigits: 2 
    })}`;
  }

  get remaining(): number {
    return Math.max(0, this.amount - this.spent);
  }

  get formattedRemaining(): string {
    return `$${this.remaining.toLocaleString('es-ES', { 
      minimumFractionDigits: 2 
    })}`;
  }

  get progressPercentage(): number {
    return this.amount > 0 ? Math.min(100, (this.spent / this.amount) * 100) : 0;
  }

  get isOverBudget(): boolean {
    return this.spent > this.amount;
  }

  get alertLevel(): 'low' | 'medium' | 'high' | 'over' {
    const percentage = this.progressPercentage;
    if (percentage >= 100) return 'over';
    if (percentage >= 90) return 'high';
    if (percentage >= 70) return 'medium';
    return 'low';
  }

  get alertColor(): string {
    switch (this.alertLevel) {
      case 'over': return '#f44336'; // Rojo
      case 'high': return '#ff9800'; // Naranja
      case 'medium': return '#ffc107'; // Amarillo
      default: return '#4caf50'; // Verde
    }
  }

  get isExpired(): boolean {
    return this.endDate < new Date();
  }

  get daysRemaining(): number {
    const now = new Date();
    const diff = this.endDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  get nextResetDate(): Date {
    const now = new Date();
    const resetDate = new Date(now.getFullYear(), now.getMonth(), this.resetDay);
    
    // Si ya pasó este mes, usar el próximo mes
    if (resetDate <= now) {
      resetDate.setMonth(resetDate.getMonth() + 1);
    }
    
    return resetDate;
  }

  get shouldReset(): boolean {
    const now = new Date();
    const lastReset = new Date(this.updatedAt);
    const nextReset = this.nextResetDate;
    
    return now >= nextReset && lastReset < nextReset;
  }
}
