import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Modal,
} from 'react-native';
import {
  Text,
  Card,
  Appbar,
  Chip,
  Divider,
  useTheme,
  IconButton,
  Button,
  Menu,
  ActivityIndicator,
} from 'react-native-paper';
import { database, Transaction } from '../database';
import { TransactionService } from '../database/services';

interface ReportsModalProps {
  visible: boolean;
  onDismiss: () => void;
}

const ReportsModal: React.FC<ReportsModalProps> = ({ visible, onDismiss }) => {
  const theme = useTheme();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [filteredTransactions, setFilteredTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(false);
  const [filterType, setFilterType] = useState<'all' | 'income' | 'expense' | 'transfer'>('all');
  const [menuVisible, setMenuVisible] = useState(false);
  const [sortOrder, setSortOrder] = useState<'recent' | 'oldest' | 'amount_high' | 'amount_low'>('recent');

  useEffect(() => {
    if (visible) {
      loadTransactions();
    }
  }, [visible]);

  useEffect(() => {
    applyFilters();
  }, [transactions, filterType, sortOrder]);

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const allTransactions = await TransactionService.getAll().fetch();
      setTransactions(allTransactions);
    } catch (error) {
      console.error('Error loading transactions:', error);
    } finally {
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...transactions];

    // Filtrar por tipo
    if (filterType !== 'all') {
      filtered = filtered.filter(t => t.type === filterType);
    }

    // Ordenar
    filtered.sort((a, b) => {
      switch (sortOrder) {
        case 'recent':
          return new Date(b.date).getTime() - new Date(a.date).getTime();
        case 'oldest':
          return new Date(a.date).getTime() - new Date(b.date).getTime();
        case 'amount_high':
          return b.amount - a.amount;
        case 'amount_low':
          return a.amount - b.amount;
        default:
          return 0;
      }
    });

    setFilteredTransactions(filtered);
  };

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case 'income':
        return 'arrow-up';
      case 'expense':
        return 'arrow-down';
      case 'transfer':
        return 'swap-horizontal';
      default:
        return 'cash';
    }
  };

  const getTransactionColor = (type: string) => {
    switch (type) {
      case 'income':
        return '#4CAF50';
      case 'expense':
        return '#F44336';
      case 'transfer':
        return '#2196F3';
      default:
        return theme.colors.onSurface;
    }
  };

  const getTransactionTypeLabel = (type: string) => {
    switch (type) {
      case 'income':
        return 'Ingreso';
      case 'expense':
        return 'Gasto';
      case 'transfer':
        return 'Transferencia';
      default:
        return 'Transacción';
    }
  };

  const calculateStats = () => {
    const income = filteredTransactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = filteredTransactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const transfers = filteredTransactions
      .filter(t => t.type === 'transfer')
      .reduce((sum, t) => sum + t.amount, 0);

    return {
      income,
      expenses,
      transfers,
      total: income - expenses,
      count: filteredTransactions.length
    };
  };

  const stats = calculateStats();

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onDismiss}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
          <Appbar.BackAction onPress={onDismiss} />
          <Appbar.Content title="Reportes de Transacciones" />
          <Menu
            visible={menuVisible}
            onDismiss={() => setMenuVisible(false)}
            anchor={
              <Appbar.Action 
                icon="sort" 
                onPress={() => setMenuVisible(true)} 
              />
            }
          >
            <Menu.Item 
              title="Más recientes"
              onPress={() => {
                setSortOrder('recent');
                setMenuVisible(false);
              }}
              leadingIcon={sortOrder === 'recent' ? 'check' : undefined}
            />
            <Menu.Item 
              title="Más antiguos"
              onPress={() => {
                setSortOrder('oldest');
                setMenuVisible(false);
              }}
              leadingIcon={sortOrder === 'oldest' ? 'check' : undefined}
            />
            <Menu.Item 
              title="Monto mayor"
              onPress={() => {
                setSortOrder('amount_high');
                setMenuVisible(false);
              }}
              leadingIcon={sortOrder === 'amount_high' ? 'check' : undefined}
            />
            <Menu.Item 
              title="Monto menor"
              onPress={() => {
                setSortOrder('amount_low');
                setMenuVisible(false);
              }}
              leadingIcon={sortOrder === 'amount_low' ? 'check' : undefined}
            />
          </Menu>
        </Appbar.Header>

        {loading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" />
            <Text variant="bodyMedium" style={{ marginTop: 16 }}>
              Cargando transacciones...
            </Text>
          </View>
        ) : (
          <ScrollView style={styles.content}>
            {/* Estadísticas */}
            <Card style={styles.statsCard} mode="contained">
              <Card.Content>
                <Text variant="titleMedium" style={styles.statsTitle}>
                  Resumen del Período
                </Text>
                <View style={styles.statsRow}>
                  <View style={styles.statItem}>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      Ingresos
                    </Text>
                    <Text variant="titleMedium" style={{ color: '#4CAF50', fontWeight: 'bold' }}>
                      ${stats.income.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      Gastos
                    </Text>
                    <Text variant="titleMedium" style={{ color: '#F44336', fontWeight: 'bold' }}>
                      ${stats.expenses.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </Text>
                  </View>
                  <View style={styles.statItem}>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                      Balance
                    </Text>
                    <Text 
                      variant="titleMedium" 
                      style={{ 
                        color: stats.total >= 0 ? '#4CAF50' : '#F44336', 
                        fontWeight: 'bold' 
                      }}
                    >
                      ${stats.total.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                    </Text>
                  </View>
                </View>
                <Text variant="bodySmall" style={{ textAlign: 'center', marginTop: 8, color: theme.colors.onSurfaceVariant }}>
                  {stats.count} transacciones mostradas
                </Text>
              </Card.Content>
            </Card>

            {/* Filtros */}
            <View style={styles.filtersContainer}>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Filtrar por tipo
              </Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                <Chip
                  selected={filterType === 'all'}
                  onPress={() => setFilterType('all')}
                  style={styles.filterChip}
                  mode={filterType === 'all' ? 'flat' : 'outlined'}
                >
                  Todas
                </Chip>
                <Chip
                  selected={filterType === 'income'}
                  onPress={() => setFilterType('income')}
                  style={styles.filterChip}
                  mode={filterType === 'income' ? 'flat' : 'outlined'}
                >
                  Ingresos
                </Chip>
                <Chip
                  selected={filterType === 'expense'}
                  onPress={() => setFilterType('expense')}
                  style={styles.filterChip}
                  mode={filterType === 'expense' ? 'flat' : 'outlined'}
                >
                  Gastos
                </Chip>
                <Chip
                  selected={filterType === 'transfer'}
                  onPress={() => setFilterType('transfer')}
                  style={styles.filterChip}
                  mode={filterType === 'transfer' ? 'flat' : 'outlined'}
                >
                  Transferencias
                </Chip>
              </ScrollView>
            </View>

            {/* Lista de Transacciones */}
            <Card style={styles.transactionsCard} mode="outlined">
              <Card.Title title="Historial de Transacciones" />
              <Card.Content>
                {filteredTransactions.length === 0 ? (
                  <View style={styles.emptyState}>
                    <IconButton icon="receipt" size={48} />
                    <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                      No hay transacciones que mostrar
                    </Text>
                    <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center' }}>
                      Ajusta los filtros o agrega nuevas transacciones
                    </Text>
                  </View>
                ) : (
                  filteredTransactions.map((transaction, index) => (
                    <View key={transaction.id}>
                      <View style={styles.transactionItem}>
                        <IconButton
                          icon={getTransactionIcon(transaction.type)}
                          iconColor={getTransactionColor(transaction.type)}
                          size={24}
                          style={styles.transactionIcon}
                        />
                        <View style={styles.transactionDetails}>
                          <Text variant="bodyMedium" style={styles.transactionDescription}>
                            {transaction.description}
                          </Text>
                          <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                            {getTransactionTypeLabel(transaction.type)} • {transaction.formattedDate}
                          </Text>
                          {transaction.notes && (
                            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, fontStyle: 'italic' }}>
                              {transaction.notes}
                            </Text>
                          )}
                        </View>
                        <Text 
                          variant="bodyMedium" 
                          style={{ 
                            color: getTransactionColor(transaction.type),
                            fontWeight: 'bold',
                            textAlign: 'right'
                          }}
                        >
                          {transaction.type === 'expense' ? '-' : '+'}${transaction.amount.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
                        </Text>
                      </View>
                      {index < filteredTransactions.length - 1 && <Divider style={styles.transactionDivider} />}
                    </View>
                  ))
                )}
              </Card.Content>
            </Card>
          </ScrollView>
        )}
      </View>
    </Modal>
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
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsCard: {
    marginBottom: 16,
  },
  statsTitle: {
    textAlign: 'center',
    marginBottom: 16,
    fontWeight: 'bold',
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  filtersContainer: {
    marginBottom: 16,
  },
  sectionTitle: {
    marginBottom: 12,
    fontWeight: 'bold',
  },
  filterChip: {
    marginRight: 8,
  },
  transactionsCard: {
    marginBottom: 16,
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 32,
  },
  transactionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
  },
  transactionIcon: {
    margin: 0,
    marginRight: 12,
  },
  transactionDetails: {
    flex: 1,
  },
  transactionDescription: {
    fontWeight: '500',
    marginBottom: 4,
  },
  transactionDivider: {
    marginLeft: 48,
  },
});

export default ReportsModal;