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
  Menu,
} from 'react-native-paper';
import withObservables from '@nozbe/with-observables';
import { Q } from '@nozbe/watermelondb';
import { database } from '../database';
import Account, { AccountType } from '../database/models/Account';
import Bank from '../database/models/Bank';
import Currency from '../database/models/Currency';
import { AccountService } from '../database/services';

interface AccountsScreenProps {
  accounts: Account[];
  banks: Bank[];
  currencies: Currency[];
}

const AccountsScreen: React.FC<AccountsScreenProps> = ({ accounts, banks, currencies }) => {
  const theme = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingAccount, setEditingAccount] = useState<Account | null>(null);
  const [bankMenuVisible, setBankMenuVisible] = useState(false);
  const [currencyMenuVisible, setCurrencyMenuVisible] = useState(false);
  
  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    type: 'bank' as AccountType,
    balance: '',
    currency: 'USD',
    color: '#2196F3',
    icon: 'bank',
    bankId: '',
    accountNumber: '',
  });

  const accountTypes = [
    { value: 'bank', label: 'Banco', icon: 'bank' },
    { value: 'cash', label: 'Efectivo', icon: 'cash' },
    { value: 'credit', label: 'Crédito', icon: 'credit-card' },
    { value: 'savings', label: 'Ahorros', icon: 'piggy-bank' },
  ];

  const accountColors = [
    '#2196F3', '#4CAF50', '#FF9800', '#F44336', 
    '#9C27B0', '#607D8B', '#795548', '#E91E63'
  ];

  // Funciones helper
  const getSelectedBank = () => {
    return banks.find(bank => bank.id === formData.bankId);
  };

  const getSelectedCurrency = () => {
    return currencies.find(currency => currency.code === formData.currency);
  };

  const getAccountTypeInfo = (type: AccountType) => {
    return accountTypes.find(t => t.value === type) || accountTypes[0];
  };

  const resetForm = () => {
    setFormData({
      name: '',
      type: 'bank',
      balance: '',
      currency: 'USD',
      color: '#2196F3',
      icon: 'bank',
      bankId: '',
      accountNumber: '',
    });
    setEditingAccount(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (account: Account) => {
    setFormData({
      name: account.name,
      type: account.type,
      balance: account.balance.toString(),
      currency: account.currency,
      color: account.color,
      icon: account.icon,
      bankId: account.bankId || '',
      accountNumber: account.accountNumber || '',
    });
    setEditingAccount(account);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'El nombre de la cuenta es requerido');
      return;
    }

    const balance = parseFloat(formData.balance) || 0;

    try {
      if (editingAccount) {
        await AccountService.updateAccount(editingAccount.id, {
          name: formData.name.trim(),
          type: formData.type,
          balance,
          currency: formData.currency,
          color: formData.color,
          icon: formData.icon,
          bankId: formData.bankId,
          accountNumber: formData.accountNumber.trim(),
        });
      } else {
        await AccountService.createAccount({
          name: formData.name.trim(),
          type: formData.type,
          balance,
          currency: formData.currency,
          color: formData.color,
          icon: formData.icon,
          bankId: formData.bankId,
          accountNumber: formData.accountNumber.trim(),
        });
      }
      
      setModalVisible(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la cuenta');
      console.error('Error saving account:', error);
    }
  };

  const handleDelete = (account: Account) => {
    Alert.alert(
      'Eliminar cuenta',
      `¿Estás seguro de que quieres eliminar "${account.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await AccountService.deleteAccount(account.id);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la cuenta');
              console.error('Error deleting account:', error);
            }
          },
        },
      ]
    );
  };

  const formatBalance = (balance: number, currency: string) => {
    const symbol = currency === 'USD' ? '$' : currency === 'EUR' ? '€' : currency;
    return `${symbol}${balance.toLocaleString('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        <Appbar.Content title="Mis Cuentas" />
      </Appbar.Header>

      <ScrollView style={[styles.content, { backgroundColor: theme.colors.background }]}>
        {/* Resumen total */}
        <Card style={styles.summaryCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.summaryTitle}>
              Patrimonio Total
            </Text>
            <Text variant="headlineMedium" style={[styles.totalAmount, { color: theme.colors.primary }]}>
              {formatBalance(
                accounts.reduce((total, account) => total + account.balance, 0),
                'USD'
              )}
            </Text>
          </Card.Content>
        </Card>

        {/* Lista de cuentas */}
        {accounts.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Avatar.Icon size={64} icon="bank-plus" style={styles.emptyIcon} />
              <Text variant="titleMedium" style={styles.emptyTitle}>
                No tienes cuentas registradas
              </Text>
              <Text variant="bodyMedium" style={styles.emptySubtitle}>
                Agrega tu primera cuenta para empezar a gestionar tus finanzas
              </Text>
            </Card.Content>
          </Card>
        ) : (
          accounts.map((account) => {
            const typeInfo = getAccountTypeInfo(account.type);
            const selectedBank = banks.find(bank => bank.id === account.bankId);
            const description = account.type === 'bank' && selectedBank 
              ? `${typeInfo.label} - ${selectedBank.name} (${selectedBank.country})` 
              : typeInfo.label;
            
            return (
              <Card key={account.id} style={styles.accountCard}>
                <List.Item
                  title={account.name}
                  description={description}
                  left={() => (
                    <Avatar.Icon
                      size={48}
                      icon={account.icon}
                      style={[styles.accountIcon, { backgroundColor: account.color }]}
                    />
                  )}
                  right={() => (
                    <View style={styles.accountRight}>
                      <Text variant="titleMedium" style={styles.balanceText}>
                        {formatBalance(account.balance, account.currency)}
                      </Text>
                      <View style={styles.accountActions}>
                        <IconButton
                          icon="pencil"
                          size={20}
                          onPress={() => openEditModal(account)}
                        />
                        <IconButton
                          icon="delete"
                          size={20}
                          iconColor={theme.colors.error}
                          onPress={() => handleDelete(account)}
                        />
                      </View>
                    </View>
                  )}
                />
              </Card>
            );
          })
        )}
      </ScrollView>

      {/* Modal para agregar/editar cuenta */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {editingAccount ? 'Editar Cuenta' : 'Nueva Cuenta'}
            </Text>

            <TextInput
              label="Nombre de la cuenta"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              style={styles.input}
              mode="outlined"
            />

            <Text variant="titleMedium" style={styles.sectionTitle}>
              Tipo de cuenta
            </Text>
            <SegmentedButtons
              value={formData.type}
              onValueChange={(value) => {
                const typeInfo = getAccountTypeInfo(value as AccountType);
                setFormData({ 
                  ...formData, 
                  type: value as AccountType,
                  icon: typeInfo.icon 
                });
              }}
              buttons={accountTypes.map(type => ({
                value: type.value,
                label: type.label,
                icon: type.icon,
              }))}
              style={styles.segmentedButtons}
            />

            <TextInput
              label="Saldo inicial"
              value={formData.balance}
              onChangeText={(text) => setFormData({ ...formData, balance: text })}
              style={styles.input}
              mode="outlined"
              keyboardType="numeric"
              left={<TextInput.Icon icon="currency-usd" />}
            />

            {/* Selector de Banco */}
            {formData.type === 'bank' && (
              <>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Banco
                </Text>
                <Menu
                  visible={bankMenuVisible}
                  onDismiss={() => setBankMenuVisible(false)}
                  anchor={
                    <Button
                      mode="outlined"
                      onPress={() => setBankMenuVisible(true)}
                      icon="bank"
                      contentStyle={styles.menuButton}
                      style={styles.input}
                    >
                      {getSelectedBank() ? `${getSelectedBank()?.name} - ${getSelectedBank()?.country}` : 'Seleccionar banco'}
                    </Button>
                  }
                  anchorPosition="bottom"
                >
                  {banks.map((bank) => (
                    <Menu.Item
                      key={bank.id}
                      onPress={() => {
                        setFormData({ ...formData, bankId: bank.id });
                        setBankMenuVisible(false);
                      }}
                      title={`${bank.name} - ${bank.country}`}
                      leadingIcon="bank"
                      titleStyle={[
                        formData.bankId === bank.id && { fontWeight: 'bold' }
                      ]}
                    />
                  ))}
                </Menu>

                <TextInput
                  label="Número de cuenta"
                  value={formData.accountNumber}
                  onChangeText={(text) => setFormData({ ...formData, accountNumber: text })}
                  style={styles.input}
                  mode="outlined"
                  left={<TextInput.Icon icon="credit-card" />}
                />
              </>
            )}

            {/* Selector de Moneda */}
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Moneda
            </Text>
            <Menu
              visible={currencyMenuVisible}
              onDismiss={() => setCurrencyMenuVisible(false)}
              anchor={
                <Button
                  mode="outlined"
                  onPress={() => setCurrencyMenuVisible(true)}
                  icon="currency-usd"
                  contentStyle={styles.menuButton}
                  style={styles.input}
                >
                  {getSelectedCurrency()?.name || formData.currency}
                </Button>
              }
              anchorPosition="bottom"
            >
              {currencies.map((currency) => (
                <Menu.Item
                  key={currency.code}
                  onPress={() => {
                    setFormData({ ...formData, currency: currency.code });
                    setCurrencyMenuVisible(false);
                  }}
                  title={`${currency.name} (${currency.code})`}
                  leadingIcon="currency-usd"
                  titleStyle={[
                    formData.currency === currency.code && { fontWeight: 'bold' }
                  ]}
                />
              ))}
            </Menu>

            <Text variant="titleMedium" style={styles.sectionTitle}>
              Color de la cuenta
            </Text>
            <View style={styles.colorGrid}>
              {accountColors.map((color) => (
                <Button
                  key={color}
                  mode={formData.color === color ? 'contained' : 'outlined'}
                  onPress={() => setFormData({ ...formData, color })}
                  style={[
                    styles.colorButton,
                    { backgroundColor: formData.color === color ? color : 'transparent' }
                  ]}
                  contentStyle={styles.colorButtonContent}
                >
                  {formData.color === color && '✓'}
                </Button>
              ))}
            </View>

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
                {editingAccount ? 'Actualizar' : 'Crear'}
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* FAB para agregar cuenta */}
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
  accountCard: {
    marginBottom: 8,
  },
  accountIcon: {
    marginLeft: 8,
  },
  accountRight: {
    alignItems: 'flex-end',
    marginRight: 8,
  },
  balanceText: {
    fontWeight: 'bold',
  },
  accountActions: {
    flexDirection: 'row',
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
  colorGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 24,
  },
  colorButton: {
    width: '22%',
    height: 40,
    marginBottom: 8,
  },
  colorButtonContent: {
    height: 40,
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
  menuButton: {
    justifyContent: 'flex-start',
  },
});

// HOC para conectar con la base de datos
const enhance = withObservables([], () => ({
  accounts: database.get<Account>('accounts').query(
    Q.where('is_active', true),
    Q.sortBy('created_at', Q.desc)
  ),
  banks: database.get<Bank>('banks').query(
    Q.where('is_active', true),
    Q.sortBy('name', Q.asc)
  ),
  currencies: database.get<Currency>('currencies').query(
    Q.where('is_active', true),
    Q.sortBy('name', Q.asc)
  ),
}));

export default enhance(AccountsScreen);