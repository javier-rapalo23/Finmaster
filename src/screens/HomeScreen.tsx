import React, { useState, useEffect } from 'react';
import { View, ScrollView } from 'react-native';
import {
  Text,
  Card,
  Button,
  Appbar,
  FAB,
  IconButton,
  useTheme,
  Divider,
} from 'react-native-paper';
import withObservables from '@nozbe/with-observables';
import { database, Account, Transaction } from '../database';
import { AccountService, TransactionService } from '../database/services';
import AddTransactionModal from '../components/AddTransactionModal';
import TransferModal from '../components/TransferModal';
import ReportsModal from '../screens/ReportsModal';

interface HomeScreenProps {
  accounts: Account[];
  recentTransactions: Transaction[];
}

const HomeScreen: React.FC<HomeScreenProps> = ({ accounts, recentTransactions }) => {
  const theme = useTheme();
  const [monthlyStats, setMonthlyStats] = useState({ income: 0, expenses: 0, balance: 0 });
  const [modalVisible, setModalVisible] = useState(false);
  const [modalType, setModalType] = useState<'income' | 'expense'>('expense');
  const [transferModalVisible, setTransferModalVisible] = useState(false);
  const [reportsModalVisible, setReportsModalVisible] = useState(false);
  
  const userName = 'Javier Orellana';

  useEffect(() => {
    loadMonthlyStats();
  }, []);

  const loadMonthlyStats = async () => {
    const now = new Date();
    const stats = await TransactionService.getMonthlyStats(now.getFullYear(), now.getMonth() + 1);
    setMonthlyStats(stats);
  };

  // Calcular balance total
  const totalBalance = accounts.reduce((sum, account) => sum + account.balance, 0);

  const handleAddTransaction = () => {
    setModalType('expense');
    setModalVisible(true);
  };

  const handleAddIncome = () => {
    setModalType('income');
    setModalVisible(true);
  };

  const handleAddExpense = () => {
    setModalType('expense');
    setModalVisible(true);
  };

  const handleTransfer = () => {
    setTransferModalVisible(true);
  };

  const handleReports = () => {
    setReportsModalVisible(true);
  };

  const handleModalDismiss = () => {
    setModalVisible(false);
    // Recargar estadísticas cuando se cierre el modal
    loadMonthlyStats();
  };

  const handleTransferModalDismiss = () => {
    setTransferModalVisible(false);
    // Recargar estadísticas cuando se cierre el modal de transferencias
    loadMonthlyStats();
  };

  const handleReportsModalDismiss = () => {
    setReportsModalVisible(false);
  };

  return (
    <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
      <Appbar.Header>
        <Appbar.Content title="FinMaster" />
        <Appbar.Action icon="bell-outline" onPress={() => {}} />
        <Appbar.Action icon="account-circle-outline" onPress={() => {}} />
      </Appbar.Header>

      <ScrollView style={{ flex: 1, padding: 16 }}>
        {/* Saludo */}
        <Text variant="headlineSmall" style={{ marginBottom: 8, color: theme.colors.onBackground }}>
          ¡Hola, {userName}! 👋
        </Text>
        <Text variant="bodyMedium" style={{ marginBottom: 24, color: theme.colors.onSurfaceVariant }}>
          Aquí tienes un resumen de tus finanzas
        </Text>

        {/* Balance Principal */}
        <Card style={{ marginBottom: 16 }} mode="contained">
          <Card.Content style={{ alignItems: 'center', paddingVertical: 24 }}>
            <Text variant="labelMedium" style={{ color: theme.colors.onSurfaceVariant }}>
              Balance Total
            </Text>
            <Text 
              variant="displaySmall" 
              style={{ 
                color: totalBalance >= 0 ? '#4CAF50' : '#F44336',
                fontWeight: 'bold',
                marginTop: 8
              }}
            >
              ${totalBalance.toLocaleString('es-ES', { minimumFractionDigits: 2 })}
            </Text>
            <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, marginTop: 4 }}>
              {accounts.length} cuenta{accounts.length !== 1 ? 's' : ''} activa{accounts.length !== 1 ? 's' : ''}
            </Text>
          </Card.Content>
        </Card>

        {/* Resumen Mensual */}
        <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
          <Card style={{ flex: 1 }} mode="outlined">
            <Card.Content style={{ alignItems: 'center', paddingVertical: 16 }}>
              <IconButton icon="arrow-up" iconColor="#4CAF50" size={24} />
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Ingresos
              </Text>
              <Text variant="titleMedium" style={{ color: '#4CAF50', fontWeight: 'bold' }}>
                ${monthlyStats.income.toLocaleString('es-ES')}
              </Text>
            </Card.Content>
          </Card>

          <Card style={{ flex: 1 }} mode="outlined">
            <Card.Content style={{ alignItems: 'center', paddingVertical: 16 }}>
              <IconButton icon="arrow-down" iconColor="#F44336" size={24} />
              <Text variant="labelSmall" style={{ color: theme.colors.onSurfaceVariant }}>
                Gastos
              </Text>
              <Text variant="titleMedium" style={{ color: '#F44336', fontWeight: 'bold' }}>
                ${monthlyStats.expenses.toLocaleString('es-ES')}
              </Text>
            </Card.Content>
          </Card>
        </View>

        {/* Acciones Rápidas */}
        <Card style={{ marginBottom: 16 }} mode="outlined">
          <Card.Title title="Acciones Rápidas" />
          <Card.Content>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', paddingVertical: 8 }}>
              <View style={{ alignItems: 'center' }}>
                <IconButton 
                  icon="plus" 
                  mode="contained" 
                  iconColor="#fff"
                  containerColor="#4CAF50"
                  size={24}
                  onPress={handleAddIncome}
                />
                <Text variant="bodySmall">Ingreso</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <IconButton 
                  icon="minus" 
                  mode="contained" 
                  iconColor="#fff"
                  containerColor="#F44336"
                  size={24}
                  onPress={handleAddExpense}
                />
                <Text variant="bodySmall">Gasto</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <IconButton 
                  icon="swap-horizontal" 
                  mode="contained" 
                  iconColor="#fff"
                  containerColor="#2196F3"
                  size={24}
                  onPress={handleTransfer}
                />
                <Text variant="bodySmall">Transferir</Text>
              </View>
              <View style={{ alignItems: 'center' }}>
                <IconButton 
                  icon="chart-line" 
                  mode="contained" 
                  iconColor="#fff"
                  containerColor="#9C27B0"
                  size={24}
                  onPress={handleReports}
                />
                <Text variant="bodySmall">Reportes</Text>
              </View>
            </View>
          </Card.Content>
        </Card>

        {/* Transacciones Recientes */}
        <Card mode="outlined">
          <Card.Title 
            title="Transacciones Recientes" 
            right={(props) => <IconButton {...props} icon="chevron-right" onPress={() => {}} />}
          />
          <Card.Content>
            {recentTransactions.length === 0 ? (
              <View style={{ paddingVertical: 20, alignItems: 'center' }}>
                <Text variant="bodyMedium" style={{ color: theme.colors.onSurfaceVariant }}>
                  No hay transacciones aún
                </Text>
                <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant, textAlign: 'center', marginTop: 4 }}>
                  Comienza agregando tu primera transacción
                </Text>
              </View>
            ) : (
              recentTransactions.map((transaction, index) => (
                <View key={transaction.id}>
                  <View style={{ 
                    flexDirection: 'row', 
                    justifyContent: 'space-between', 
                    alignItems: 'center',
                    paddingVertical: 12
                  }}>
                    <View style={{ flex: 1 }}>
                      <Text variant="bodyMedium" style={{ fontWeight: '500' }}>
                        {transaction.description}
                      </Text>
                      <Text variant="bodySmall" style={{ color: theme.colors.onSurfaceVariant }}>
                        {transaction.formattedDate}
                      </Text>
                    </View>
                    <Text 
                      variant="bodyMedium" 
                      style={{ 
                        color: transaction.type === 'expense' ? '#F44336' : '#4CAF50',
                        fontWeight: 'bold'
                      }}
                    >
                      {transaction.formattedAmount}
                    </Text>
                  </View>
                  {index < recentTransactions.length - 1 && <Divider />}
                </View>
              ))
            )}
          </Card.Content>
        </Card>

       
      </ScrollView>

      {/* FAB para agregar transacción */}
      <FAB
        icon="plus"
        style={{
          position: 'absolute',
          margin: 16,
          right: 0,
          bottom: 0,
        }}
        onPress={handleAddTransaction}
      />

      {/* Modal de agregar transacción */}
      <AddTransactionModal
        visible={modalVisible}
        onDismiss={handleModalDismiss}
        initialType={modalType}
      />

      {/* Modal de transferencias */}
      <TransferModal
        visible={transferModalVisible}
        onDismiss={handleTransferModalDismiss}
      />

      {/* Modal de reportes */}
      <ReportsModal
        visible={reportsModalVisible}
        onDismiss={handleReportsModalDismiss}
      />
    </View>
  );
};

// HOC para observar cambios en la base de datos
const enhance = withObservables([], () => ({
  accounts: AccountService.getAll(),
  recentTransactions: TransactionService.getRecent(5),
}));

export default enhance(HomeScreen);