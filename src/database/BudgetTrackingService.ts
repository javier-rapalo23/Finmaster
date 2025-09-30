import { database } from './index';
import Budget from './models/Budget';
import Transaction from './models/Transaction';
import Category from './models/Category';
import { Q } from '@nozbe/watermelondb';

export class BudgetTrackingService {
  
  /**
   * Busca presupuestos compatibles para una transacción
   */
  static async findCompatibleBudgets(categoryId: string, type: string): Promise<Budget[]> {
    // Solo aplicar a gastos e ingresos, no a transferencias entre cuentas propias
    if (type === 'transfer') {
      return [];
    }

    const budgets = await database.get<Budget>('budgets')
      .query(Q.where('is_active', true))
      .fetch();

    // Filtrar presupuestos compatibles
    return budgets.filter((budget: Budget) => {
      // Si el presupuesto tiene categoría específica, debe coincidir
      if (budget.categoryId && budget.categoryId !== categoryId) {
        return false;
      }
      
      // Si el presupuesto no tiene categoría, es flexible (puede usarse con cualquier categoría)
      return true;
    });
  }

  /**
   * Sugiere automáticamente un presupuesto basado en la categoría
   */
  static async suggestBudget(categoryId: string, type: string): Promise<Budget | null> {
    const compatibleBudgets = await this.findCompatibleBudgets(categoryId, type);
    
    // Priorizar presupuestos con categoría específica
    const specificBudget = compatibleBudgets.find(b => b.categoryId === categoryId);
    if (specificBudget) {
      return specificBudget;
    }

    // Si no hay específico, tomar el primero flexible
    const flexibleBudget = compatibleBudgets.find(b => !b.categoryId);
    return flexibleBudget || null;
  }

  /**
   * Actualiza el gasto de un presupuesto cuando se crea una transacción
   */
  static async updateBudgetSpending(budgetId: string, amount: number): Promise<void> {
    try {
      const budget = await database.get<Budget>('budgets').find(budgetId);
      
      await database.write(async () => {
        await budget.update(budget => {
          budget.spent += Math.abs(amount);
        });
      });
    } catch (error) {
      console.error('Error updating budget spending:', error);
    }
  }

  /**
   * Reversa el gasto de un presupuesto cuando se elimina una transacción
   */
  static async reverseBudgetSpending(budgetId: string, amount: number): Promise<void> {
    try {
      const budget = await database.get<Budget>('budgets').find(budgetId);
      
      await database.write(async () => {
        await budget.update(budget => {
          budget.spent = Math.max(0, budget.spent - Math.abs(amount));
        });
      });
    } catch (error) {
      console.error('Error reversing budget spending:', error);
    }
  }

  /**
   * Resetea presupuestos que necesitan ser reseteados
   */
  static async resetExpiredBudgets(): Promise<void> {
    try {
      const budgets = await database.get<Budget>('budgets')
        .query(Q.where('is_active', true))
        .fetch();

      const budgetsToReset = budgets.filter((budget: Budget) => budget.shouldReset);

      if (budgetsToReset.length > 0) {
        await database.write(async () => {
          for (const budget of budgetsToReset) {
            await budget.update((budget: any) => {
              budget.spent = 0;
            });
          }
        });
        
        console.log(`Reset ${budgetsToReset.length} budgets`);
      }
    } catch (error) {
      console.error('Error resetting budgets:', error);
    }
  }

  /**
   * Calcula estadísticas de un presupuesto
   */
  static async getBudgetStats(budgetId: string): Promise<{
    totalTransactions: number;
    averageTransaction: number;
    daysActive: number;
    dailyAverage: number;
  }> {
    try {
      const transactions = await database.get<Transaction>('transactions')
        .query(Q.where('budget_id', budgetId))
        .fetch();

      const budget = await database.get<Budget>('budgets').find(budgetId);
      
      const totalTransactions = transactions.length;
      const averageTransaction = totalTransactions > 0 
        ? transactions.reduce((sum: number, t: Transaction) => sum + t.amount, 0) / totalTransactions 
        : 0;
      
      const now = new Date();
      const daysActive = Math.ceil((now.getTime() - budget.startDate.getTime()) / (1000 * 60 * 60 * 24));
      const dailyAverage = daysActive > 0 ? budget.spent / daysActive : 0;

      return {
        totalTransactions,
        averageTransaction,
        daysActive,
        dailyAverage
      };
    } catch (error) {
      console.error('Error calculating budget stats:', error);
      return {
        totalTransactions: 0,
        averageTransaction: 0,
        daysActive: 0,
        dailyAverage: 0
      };
    }
  }

  /**
   * Obtiene transacciones de un presupuesto específico
   */
  static async getBudgetTransactions(budgetId: string): Promise<Transaction[]> {
    try {
      return await database.get<Transaction>('transactions')
        .query(
          Q.where('budget_id', budgetId),
          Q.sortBy('date', Q.desc)
        )
        .fetch();
    } catch (error) {
      console.error('Error fetching budget transactions:', error);
      return [];
    }
  }

  /**
   * Verifica si un presupuesto necesita alerta
   */
  static shouldShowAlert(budget: Budget): boolean {
    return budget.alertLevel === 'high' || budget.alertLevel === 'over';
  }

  /**
   * Genera mensaje de alerta para un presupuesto
   */
  static getAlertMessage(budget: Budget): string {
    const percentage = Math.round(budget.progressPercentage);
    
    switch (budget.alertLevel) {
      case 'over':
        const excess = budget.spent - budget.amount;
        return `⚠️ Presupuesto "${budget.name}" excedido por $${excess.toLocaleString('es-ES', { minimumFractionDigits: 2 })}`;
      case 'high':
        return `🟠 Presupuesto "${budget.name}" al ${percentage}% (${budget.formattedRemaining} restante)`;
      case 'medium':
        return `🟡 Presupuesto "${budget.name}" al ${percentage}% (${budget.formattedRemaining} restante)`;
      default:
        return `✅ Presupuesto "${budget.name}" en buen estado (${percentage}% usado)`;
    }
  }
}