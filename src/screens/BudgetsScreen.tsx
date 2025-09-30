import React, { useState } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
} from 'react-native';
import {
  Appbar,
  Card,
  Text,
  FAB,
  List,
  Modal,
  Portal,
  TextInput,
  Button,
  SegmentedButtons,
  useTheme,
  Avatar,
  IconButton,
  Chip,
  ProgressBar,
} from 'react-native-paper';
import withObservables from '@nozbe/with-observables';
import { Q } from '@nozbe/watermelondb';
import { database } from '../database';
import Budget, { BudgetPeriod } from '../database/models/Budget';
import Category from '../database/models/Category';
import { BudgetService, CategoryService } from '../database/services';

interface BudgetsScreenProps {
  budgets: Budget[];
  categories: Category[];
}

const BudgetsScreen: React.FC<BudgetsScreenProps> = ({ budgets, categories }) => {
  const theme = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingBudget, setEditingBudget] = useState<Budget | null>(null);
  
  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    amount: '',
    period: 'monthly' as BudgetPeriod,
    categoryId: '',
    resetDay: 1,
    startDate: new Date(),
    endDate: new Date(),
  });

  const budgetPeriods = [
    { value: 'weekly', label: 'Semanal' },
    { value: 'monthly', label: 'Mensual' },
    { value: 'yearly', label: 'Anual' },
  ];

  const resetForm = () => {
    const now = new Date();
    const nextMonth = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
    
    setFormData({
      name: '',
      amount: '',
      period: 'monthly',
      categoryId: '',
      resetDay: 1,
      startDate: now,
      endDate: nextMonth,
    });
    setEditingBudget(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (budget: Budget) => {
    setFormData({
      name: budget.name,
      amount: budget.amount.toString(),
      period: budget.period,
      categoryId: budget.categoryId || '',
      resetDay: budget.resetDay,
      startDate: budget.startDate,
      endDate: budget.endDate,
    });
    setEditingBudget(budget);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'El nombre del presupuesto es requerido');
      return;
    }

    if (!formData.categoryId) {
      Alert.alert('Error', 'Debe seleccionar una categoría');
      return;
    }

    const amount = parseFloat(formData.amount) || 0;
    if (amount <= 0) {
      Alert.alert('Error', 'El monto debe ser mayor a 0');
      return;
    }

    try {
      if (editingBudget) {
        await BudgetService.updateBudget(editingBudget.id, {
          name: formData.name.trim(),
          amount,
          period: formData.period,
          categoryId: formData.categoryId || undefined,
          resetDay: formData.resetDay,
          startDate: formData.startDate,
          endDate: formData.endDate,
        });
      } else {
        await BudgetService.createBudget({
          name: formData.name.trim(),
          amount,
          period: formData.period,
          categoryId: formData.categoryId || undefined,
          resetDay: formData.resetDay,
          startDate: formData.startDate,
          endDate: formData.endDate,
        });
      }
      
      setModalVisible(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el presupuesto');
      console.error('Error saving budget:', error);
    }
  };

  const handleDelete = (budget: Budget) => {
    Alert.alert(
      'Eliminar presupuesto',
      `¿Estás seguro de que quieres eliminar "${budget.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await BudgetService.deleteBudget(budget.id);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el presupuesto');
              console.error('Error deleting budget:', error);
            }
          },
        },
      ]
    );
  };

  const formatAmount = (amount: number) => {
    return `$${amount.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const getPeriodLabel = (period: BudgetPeriod) => {
    return budgetPeriods.find(p => p.value === period)?.label || 'Mensual';
  };

  const getCategoryById = (categoryId: string) => {
    return categories.find(cat => cat.id === categoryId);
  };

  // Función helper para agregar transparencia a colores
  const addTransparency = (color: string, opacity: string = '20') => {
    // Si ya es un color rgba, no agregar opacity
    if (color.includes('rgba')) {
      return color;
    }
    // Si es hex, agregar opacity
    if (color.startsWith('#')) {
      return color + opacity;
    }
    // Si es otro formato, convertir a rgba
    return `rgba(${color}, 0.12)`;
  };

  const getBudgetProgress = (budget: Budget) => {
    return budget.progressPercentage;
  };

  const getBudgetStatus = (budget: Budget) => {
    switch (budget.alertLevel) {
      case 'over':
        return { color: theme.colors.error, text: 'Excedido' };
      case 'high':
        return { color: '#ff9800', text: 'Crítico' };
      case 'medium':
        return { color: '#ffc107', text: 'Precaución' };
      default:
        return { color: theme.colors.primary, text: 'En progreso' };
    }
  };

  const totalBudget = budgets.reduce((total, budget) => total + budget.amount, 0);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        <Appbar.Content title="Presupuestos y Gastos Fijos" />
      </Appbar.Header>

      <ScrollView style={[styles.content, { backgroundColor: theme.colors.background }]}>
        {/* Resumen de presupuestos */}
        <Card style={styles.summaryCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.summaryTitle}>
              Presupuesto Total Mensual
            </Text>
            <Text variant="headlineMedium" style={[styles.totalAmount, { color: theme.colors.primary }]}>
              {formatAmount(totalBudget)}
            </Text>
            <Text variant="bodyMedium" style={styles.budgetCount}>
              {budgets.length} presupuesto{budgets.length !== 1 ? 's' : ''} activo{budgets.length !== 1 ? 's' : ''}
            </Text>
          </Card.Content>
        </Card>

        {/* Lista de presupuestos */}
        {budgets.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Avatar.Icon size={64} icon="wallet-plus" style={styles.emptyIcon} />
              <Text variant="titleMedium" style={styles.emptyTitle}>
                No tienes presupuestos configurados
              </Text>
              <Text variant="bodyMedium" style={styles.emptySubtitle}>
                Crea presupuestos para controlar tus gastos mensuales
              </Text>
            </Card.Content>
          </Card>
        ) : (
          budgets.map((budget) => {
            const category = budget.categoryId ? getCategoryById(budget.categoryId) : null;
            const progress = getBudgetProgress(budget);
            const status = getBudgetStatus(budget);
            
            return (
              <Card key={budget.id} style={styles.budgetCard}>
                <Card.Content>
                  <View style={styles.budgetHeader}>
                    <View style={styles.budgetInfo}>
                      <Text variant="titleMedium" style={styles.budgetName}>
                        {budget.name}
                      </Text>
                      <View style={styles.budgetMeta}>
                        {category && (
                          <Chip
                            icon={category.icon}
                            compact
                            style={[styles.categoryChip, { backgroundColor: addTransparency(category.color) }]}
                          >
                            {category.name}
                          </Chip>
                        )}
                        <Chip compact style={styles.periodChip}>
                          {getPeriodLabel(budget.period)}
                        </Chip>
                      </View>
                    </View>
                    <View style={styles.budgetActions}>
                      <IconButton
                        icon="pencil"
                        size={20}
                        onPress={() => openEditModal(budget)}
                      />
                      <IconButton
                        icon="delete"
                        size={20}
                        iconColor={theme.colors.error}
                        onPress={() => handleDelete(budget)}
                      />
                    </View>
                  </View>

                  <View style={styles.budgetAmount}>
                    <Text variant="headlineSmall" style={styles.amountText}>
                      {formatAmount(budget.amount)}
                    </Text>
                    <Chip
                      compact
                      style={[styles.statusChip, { backgroundColor: addTransparency(status.color) }]}
                      textStyle={{ color: status.color }}
                    >
                      {status.text}
                    </Chip>
                  </View>

                  <View style={styles.progressSection}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                      <Text variant="bodySmall">
                        Gastado: {budget.formattedSpent}
                      </Text>
                      <Text variant="bodySmall">
                        Restante: {budget.formattedRemaining}
                      </Text>
                    </View>
                    <ProgressBar
                      progress={progress / 100}
                      color={status.color}
                      style={styles.progressBar}
                    />
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 4 }}>
                      <Text variant="bodySmall" style={styles.progressText}>
                        {progress.toFixed(1)}% utilizado
                      </Text>
                      {budget.isOverBudget && (
                        <Text variant="bodySmall" style={{ color: theme.colors.error }}>
                          Excedido por ${(budget.spent - budget.amount).toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                        </Text>
                      )}
                    </View>
                  </View>

                  {budget.daysRemaining <= 7 && (
                    <Text variant="bodySmall" style={[styles.warningText, { color: theme.colors.error }]}>
                      ⚠️ Quedan {budget.daysRemaining} días para renovar
                    </Text>
                  )}
                </Card.Content>
              </Card>
            );
          })
        )}
      </ScrollView>

      {/* Modal para agregar/editar presupuesto */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {editingBudget ? 'Editar Presupuesto' : 'Nuevo Presupuesto'}
            </Text>

            <TextInput
              label="Nombre del presupuesto"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              style={styles.input}
              mode="outlined"
              placeholder="Ej: Gastos del hogar, Entretenimiento"
            />

            <TextInput
              label="Monto límite"
              value={formData.amount}
              onChangeText={(text) => setFormData({ ...formData, amount: text })}
              style={styles.input}
              mode="outlined"
              keyboardType="numeric"
              left={<TextInput.Icon icon="currency-usd" />}
            />

            <Text variant="titleMedium" style={styles.sectionTitle}>
              Período
            </Text>
            <SegmentedButtons
              value={formData.period}
              onValueChange={(value) => setFormData({ ...formData, period: value as BudgetPeriod })}
              buttons={budgetPeriods}
              style={styles.segmentedButtons}
            />

            <Text variant="titleMedium" style={styles.sectionTitle}>
              Categoría
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categorySelector}>
              {categories.filter(cat => cat.type === 'expense').map((category) => (
                <Button
                  key={category.id}
                  mode={formData.categoryId === category.id ? 'contained' : 'outlined'}
                  onPress={() => setFormData({ ...formData, categoryId: category.id })}
                  style={styles.categoryButton}
                  icon={category.icon}
                  compact
                >
                  {category.name}
                </Button>
              ))}
            </ScrollView>

            <View style={styles.modalActions}>
              <Button
                mode="outlined"
                onPress={() => setModalVisible(false)}
                style={styles.modalButton}
              >
                Cancelar
              </Button>
              <Button
                mode="contained"
                onPress={handleSave}
                style={styles.modalButton}
              >
                {editingBudget ? 'Actualizar' : 'Crear'}
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* FAB para agregar presupuesto */}
      <FAB
        icon="plus"
        style={styles.fab}
        onPress={openAddModal}
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  summaryCard: {
    marginBottom: 16,
  },
  summaryTitle: {
    textAlign: 'center',
    opacity: 0.7,
  },
  totalAmount: {
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 8,
  },
  budgetCount: {
    textAlign: 'center',
    opacity: 0.6,
    marginTop: 4,
  },
  emptyCard: {
    marginTop: 40,
  },
  emptyContent: {
    alignItems: 'center',
    padding: 24,
  },
  emptyIcon: {
    marginBottom: 16,
  },
  emptyTitle: {
    textAlign: 'center',
    marginBottom: 8,
  },
  emptySubtitle: {
    textAlign: 'center',
    opacity: 0.7,
  },
  budgetCard: {
    marginBottom: 12,
  },
  budgetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  budgetInfo: {
    flex: 1,
  },
  budgetName: {
    fontWeight: 'bold',
    marginBottom: 8,
  },
  budgetMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  categoryChip: {
    height: 28,
  },
  periodChip: {
    height: 28,
  },
  budgetActions: {
    flexDirection: 'row',
  },
  budgetAmount: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  amountText: {
    fontWeight: 'bold',
  },
  statusChip: {
    height: 28,
  },
  progressSection: {
    marginBottom: 8,
  },
  progressBar: {
    height: 8,
    borderRadius: 4,
    marginBottom: 4,
  },
  progressText: {
    textAlign: 'right',
    opacity: 0.7,
  },
  warningText: {
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 4,
  },
  fab: {
    position: 'absolute',
    margin: 16,
    right: 0,
    bottom: 0,
  },
  modal: {
    margin: 20,
    padding: 20,
    borderRadius: 8,
    maxHeight: '90%',
  },
  modalTitle: {
    textAlign: 'center',
    marginBottom: 24,
  },
  input: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    marginTop: 8,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  categorySelector: {
    marginBottom: 24,
  },
  categoryButton: {
    marginRight: 8,
    marginBottom: 8,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
  },
  modalButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});

// HOC para conectar con la base de datos
const enhance = withObservables([], () => ({
  budgets: database.get<Budget>('budgets').query(
    Q.where('is_active', true),
    Q.sortBy('created_at', Q.desc)
  ),
  categories: database.get<Category>('categories').query(
    Q.where('is_active', true),
    Q.where('type', 'expense')
  ),
}));

export default enhance(BudgetsScreen);