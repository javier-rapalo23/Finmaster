import { Model } from '@nozbe/watermelondb';
import { field, readonly, date } from '@nozbe/watermelondb/decorators';

export default class Currency extends Model {
  static table = 'currencies';

  @field('code') code!: string; // Código ISO (USD, EUR, PEN, etc.)
  @field('name') name!: string; // Nombre completo
  @field('symbol') symbol!: string; // Símbolo ($, €, S/, etc.)
  @field('exchange_rate') exchangeRate!: number; // Tasa de cambio respecto a USD
  @field('decimal_places') decimalPlaces!: number; // Decimales a mostrar
  @field('is_base') isBase!: boolean; // Si es la moneda base de la app
  @field('is_active') isActive!: boolean;

  @readonly @date('created_at') createdAt!: Date;
  @readonly @date('updated_at') updatedAt!: Date;

  get displayName(): string {
    return `${this.symbol} ${this.name} (${this.code})`;
  }

  formatAmount(amount: number): string {
    return `${this.symbol}${amount.toLocaleString('es-ES', { 
      minimumFractionDigits: this.decimalPlaces,
      maximumFractionDigits: this.decimalPlaces 
    })}`;
  }
}