import { Model } from '@nozbe/watermelondb';
import { field, readonly, date, children, relation } from '@nozbe/watermelondb/decorators';

export type CategoryType = 'income' | 'expense';

export default class Category extends Model {
  static table = 'categories';

  @field('name') name!: string;
  @field('type') type!: CategoryType;
  @field('color') color!: string;
  @field('icon') icon!: string;
  @field('parent_id') parentId?: string;
  @field('is_active') isActive!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  // Relaciones
  @children('transactions') transactions: any;
  @children('budgets') budgets: any;
  @relation('categories', 'parent_id') parent: any;
  @children('categories') subcategories: any;

  get isSubcategory(): boolean {
    return !!this.parentId;
  }

  get displayName(): string {
    return this.name;
  }
}
