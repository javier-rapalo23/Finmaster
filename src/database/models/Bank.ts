import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class Bank extends Model {
  static table = 'banks';

  @field('name') name!: string;
  @field('code') code!: string; // Código único del banco (ej: "001", "BCP", etc.)
  @field('logo_url') logoUrl!: string; // URL o nombre del archivo de logo
  @field('color') color!: string; // Color representativo del banco
  @field('country') country!: string; // País donde opera
  @field('website') website!: string; // Sitio web oficial
  @field('phone') phone!: string; // Teléfono de contacto
  @field('is_active') isActive!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  get displayName(): string {
    return `${this.name} (${this.code})`;
  }
}