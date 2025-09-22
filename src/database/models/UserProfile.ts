import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class UserProfile extends Model {
  static table = 'user_profile';

  @field('first_name') firstName!: string;
  @field('last_name') lastName!: string;
  @field('email') email!: string;
  @field('phone') phone!: string;
  @field('avatar_url') avatarUrl!: string;
  @field('date_of_birth') dateOfBirth!: string; // Formato ISO string
  @field('occupation') occupation!: string;
  @field('monthly_income') monthlyIncome!: number;
  @field('default_currency') defaultCurrency!: string; // Código de moneda
  @field('theme_preference') themePreference!: string; // 'light', 'dark', 'system'
  @field('notifications_enabled') notificationsEnabled!: boolean;
  @field('biometric_enabled') biometricEnabled!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  get fullName(): string {
    return `${this.firstName} ${this.lastName}`.trim();
  }

  get initials(): string {
    const first = this.firstName?.charAt(0)?.toUpperCase() || '';
    const last = this.lastName?.charAt(0)?.toUpperCase() || '';
    return `${first}${last}`;
  }

  get age(): number {
    if (!this.dateOfBirth) return 0;
    const birth = new Date(this.dateOfBirth);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  }
}