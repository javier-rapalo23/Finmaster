import React, { useState, useEffect } from 'react';
import {
  Modal,
  View,
  StyleSheet,
  ScrollView,
  Alert,
} from 'react-native';
import {
  Text,
  Card,
  Button,
  TextInput,
  useTheme,
  IconButton,
  Divider,
  Chip,
} from 'react-native-paper';
import { database, Account, Currency } from '../database';
import { AccountService, TransactionService } from '../database/services';

interface TransferModalProps {
  visible: boolean;
  onDismiss: () => void;
}

const TransferModal: React.FC<TransferModalProps> = ({ visible, onDismiss }) => {
  const theme = useTheme();
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [currencies, setCurrencies] = useState<any[]>([]);
  const [fromAccount, setFromAccount] = useState<Account | null>(null);
  const [toAccount, setToAccount] = useState<Account | null>(null);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [convertedAmount, setConvertedAmount] = useState<number | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (visible) {
      loadData();
    }
  }, [visible]);

  useEffect(() => {
    calculateConversion();
  }, [fromAccount, toAccount, amount]);

  const loadData = async () => {
    try {
      const accountsData = await AccountService.getAll().fetch();
      const currenciesData = await database.get('currencies').query().fetch();
      setAccounts(accountsData);
      setCurrencies(currenciesData);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const calculateConversion = async () => {
    if (!fromAccount || !toAccount || !amount || isNaN(parseFloat(amount))) {
      setConvertedAmount(null);
      return;
    }

    const numAmount = parseFloat(amount);

    // Si son la misma moneda, no hay conversión
    if (fromAccount.currency === toAccount.currency) {
      setConvertedAmount(numAmount);
      return;
    }

    try {
      // Buscar las monedas
      const fromCurrency = currencies.find(c => (c as any).code === fromAccount.currency);
      const toCurrency = currencies.find(c => (c as any).code === toAccount.currency);

      if (fromCurrency && toCurrency) {
        // Convertir a moneda base y luego a moneda destino
        const fromRate = (fromCurrency as any).exchangeRate;
        const toRate = (toCurrency as any).exchangeRate;
        const converted = (numAmount / fromRate) * toRate;
        setConvertedAmount(converted);
      }
    } catch (error) {
      console.error('Error calculating conversion:', error);
      setConvertedAmount(numAmount);
    }
  };

  const handleTransfer = async () => {
    if (!fromAccount || !toAccount || !amount || !convertedAmount) {
      Alert.alert('Error', 'Por favor completa todos los campos');
      return;
    }

    if (fromAccount.id === toAccount.id) {
      Alert.alert('Error', 'No puedes transferir a la misma cuenta');
      return;
    }

    const transferAmount = parseFloat(amount);
    if (transferAmount <= 0) {
      Alert.alert('Error', 'El monto debe ser mayor a 0');
      return;
    }

    if (fromAccount.balance < transferAmount) {
      Alert.alert('Error', 'Saldo insuficiente en la cuenta origen');
      return;
    }

    setLoading(true);

    try {
      await database.write(async () => {
        // Crear transacción de salida (cuenta origen)
        await TransactionService.create({
          amount: transferAmount,
          description: description || `Transferencia a ${toAccount.name}`,
          type: 'transfer',
          accountId: fromAccount.id,
          categoryId: '', // Las transferencias no tienen categoría
          toAccountId: toAccount.id,
          date: new Date(),
          notes: fromAccount.currency !== toAccount.currency ? 
            `Convertido de ${fromAccount.currency} a ${toAccount.currency}` : 
            undefined,
        });

        // Crear transacción de entrada (cuenta destino)
        await TransactionService.create({
          amount: convertedAmount,
          description: description || `Transferencia desde ${fromAccount.name}`,
          type: 'transfer',
          accountId: toAccount.id,
          categoryId: '', // Las transferencias no tienen categoría
          toAccountId: fromAccount.id,
          date: new Date(),
          notes: fromAccount.currency !== toAccount.currency ? 
            `Convertido de ${fromAccount.currency} a ${toAccount.currency}` : 
            undefined,
        });

        // Actualizar balances
        await fromAccount.update(() => {
          fromAccount.balance -= transferAmount;
        });

        await toAccount.update(() => {
          toAccount.balance += convertedAmount;
        });
      });

      Alert.alert('Éxito', 'Transferencia realizada correctamente');
      resetForm();
      onDismiss();
    } catch (error) {
      console.error('Error creating transfer:', error);
      Alert.alert('Error', 'No se pudo realizar la transferencia');
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFromAccount(null);
    setToAccount(null);
    setAmount('');
    setDescription('');
    setConvertedAmount(null);
  };

  const handleDismiss = () => {
    resetForm();
    onDismiss();
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={handleDismiss}
    >
      <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
        <View style={[styles.header, { backgroundColor: theme.colors.surface }]}>
          <IconButton icon="close" onPress={handleDismiss} />
          <Text variant="headlineSmall" style={styles.title}>
            Transferir Dinero
          </Text>
          <View style={{ width: 48 }} />
        </View>

        <ScrollView style={styles.content}>
          {/* Cuenta Origen */}
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Desde (Cuenta Origen)
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.accountSelector}>
            {accounts.map((account) => (
              <Chip
                key={account.id}
                selected={fromAccount?.id === account.id}
                onPress={() => setFromAccount(account)}
                style={styles.accountChip}
                mode={fromAccount?.id === account.id ? 'flat' : 'outlined'}
              >
                {account.name} ({account.currency})
              </Chip>
            ))}
          </ScrollView>

          {fromAccount && (
            <Card style={styles.accountCard} mode="outlined">
              <Card.Content>
                <Text variant="bodyMedium">Saldo disponible:</Text>
                <Text variant="titleLarge" style={{ color: theme.colors.primary }}>
                  ${fromAccount.balance.toLocaleString('es-ES', { minimumFractionDigits: 2 })} {fromAccount.currency}
                </Text>
              </Card.Content>
            </Card>
          )}

          {/* Monto */}
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Monto a Transferir
          </Text>
          <TextInput
            label="Monto"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            mode="outlined"
            style={styles.input}
            right={<TextInput.Affix text={fromAccount?.currency || ''} />}
          />

          {/* Cuenta Destino */}
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Hacia (Cuenta Destino)
          </Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.accountSelector}>
            {accounts.filter(acc => acc.id !== fromAccount?.id).map((account) => (
              <Chip
                key={account.id}
                selected={toAccount?.id === account.id}
                onPress={() => setToAccount(account)}
                style={styles.accountChip}
                mode={toAccount?.id === account.id ? 'flat' : 'outlined'}
              >
                {account.name} ({account.currency})
              </Chip>
            ))}
          </ScrollView>

          {/* Conversión de Moneda */}
          {fromAccount && toAccount && fromAccount.currency !== toAccount.currency && convertedAmount && (
            <Card style={styles.conversionCard} mode="outlined">
              <Card.Content>
                <Text variant="titleMedium" style={{ color: theme.colors.primary }}>
                  Conversión de Moneda
                </Text>
                <Divider style={{ marginVertical: 8 }} />
                <View style={styles.conversionRow}>
                  <Text variant="bodyMedium">
                    {amount} {fromAccount.currency}
                  </Text>
                  <IconButton icon="arrow-right" size={20} />
                  <Text variant="bodyMedium" style={{ fontWeight: 'bold' }}>
                    {convertedAmount.toLocaleString('es-ES', { minimumFractionDigits: 2 })} {toAccount.currency}
                  </Text>
                </View>
              </Card.Content>
            </Card>
          )}

          {/* Descripción */}
          <Text variant="titleMedium" style={styles.sectionTitle}>
            Descripción (Opcional)
          </Text>
          <TextInput
            label="Descripción de la transferencia"
            value={description}
            onChangeText={setDescription}
            mode="outlined"
            style={styles.input}
            multiline
          />
        </ScrollView>

        <View style={styles.footer}>
          <Button
            mode="contained"
            onPress={handleTransfer}
            loading={loading}
            disabled={!fromAccount || !toAccount || !amount || loading}
            style={styles.transferButton}
          >
            Transferir {convertedAmount ? 
              `${convertedAmount.toLocaleString('es-ES', { minimumFractionDigits: 2 })} ${toAccount?.currency}` : 
              ''
            }
          </Button>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  title: {
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  sectionTitle: {
    marginTop: 16,
    marginBottom: 12,
    fontWeight: 'bold',
  },
  accountSelector: {
    marginBottom: 12,
  },
  accountChip: {
    marginRight: 8,
  },
  accountCard: {
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  conversionCard: {
    marginBottom: 16,
    backgroundColor: '#f5f5f5',
  },
  conversionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  footer: {
    padding: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
  },
  transferButton: {
    paddingVertical: 8,
  },
});

export default TransferModal;