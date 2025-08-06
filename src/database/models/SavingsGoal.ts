import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, relation } from '@nozbe/watermelondb/decorators';

export default class SavingsGoal extends Model {
  static table = 'savings_goals';

  @field('name') name!: string;
  @field('target_amount') targetAmount!: number;
  @field('current_amount') currentAmount!: number;
  @readonly @date('target_date') targetDate!: Date;
  @field('account_id') accountId!: string;
  @field('description') description?: string;
  @field('color') color!: string;
  @field('icon') icon!: string;
  @field('is_active') isActive!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // Relaciones
  @relation('accounts', 'account_id') account: any;

  get progressPercentage(): number {
    return Math.min((this.currentAmount / this.targetAmount) * 100, 100);
  }

  get remainingAmount(): number {
    return Math.max(this.targetAmount - this.currentAmount, 0);
  }

  get formattedTargetAmount(): string {
    return `$${this.targetAmount.toLocaleString('es-ES', { 
      minimumFractionDigits: 2 
    })}`;
  }

  get formattedCurrentAmount(): string {
    return `$${this.currentAmount.toLocaleString('es-ES', { 
      minimumFractionDigits: 2 
    })}`;
  }

  get formattedRemainingAmount(): string {
    return `$${this.remainingAmount.toLocaleString('es-ES', { 
      minimumFractionDigits: 2 
    })}`;
  }

  get isCompleted(): boolean {
    return this.currentAmount >= this.targetAmount;
  }

  get daysRemaining(): number {
    const now = new Date();
    const diff = this.targetDate.getTime() - now.getTime();
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  }

  async addProgress(amount: number): Promise<void> {
    await this.update(goal => {
      goal.currentAmount = Math.min(this.currentAmount + amount, this.targetAmount);
    });
  }
}
