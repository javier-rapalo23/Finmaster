import React, { useState, useEffect } from 'react';
import { View, ScrollView, Alert } from 'react-native';
import {
  Modal,
  Portal,
  Text,
  TextInput,
  Button,
  Card,
  RadioButton,
  Chip,
  useTheme,
  SegmentedButtons,
} from 'react-native-paper';
import { Account, Category } from '../database';
import { AccountService, CategoryService, TransactionService } from '../database/services';

interface AddTransactionModalProps {
  visible: boolean;
  onDismiss: () => void;
  initialType?: 'income' | 'expense';
}

const AddTransactionModal: React.FC<AddTransactionModalProps> = ({
  visible,
  onDismiss,
  initialType = 'expense'
}) => {
  const theme = useTheme();
  
  // Estados del formulario
  const [transactionType, setTransactionType] = useState(initialType);
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [selectedAccount, setSelectedAccount] = useState<string>('');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [notes, setNotes] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [loading, setLoading] = useState(false);
  
  // Estados de datos
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  // Cargar datos iniciales
  useEffect(() => {
    if (visible) {
      loadInitialData();
      setTransactionType(initialType);
    }
  }, [visible, initialType]);

  const loadInitialData = async () => {
    try {
      const [accountsData, categoriesData] = await Promise.all([
        AccountService.getAll().fetch(),
        CategoryService.getByType(transactionType).fetch()
      ]);
      
      setAccounts(accountsData);
      setCategories(categoriesData);
      
      // Seleccionar la primera cuenta si no hay ninguna seleccionada
      if (accountsData.length > 0 && !selectedAccount) {
        setSelectedAccount(accountsData[0].id);
      }
    } catch (error) {
      console.error('Error cargando datos:', error);
      Alert.alert('Error', 'No se pudieron cargar los datos');
    }
  };

  // Cargar categorías cuando cambia el tipo de transacción
  useEffect(() => {
    if (visible) {
      CategoryService.getByType(transactionType).fetch()
        .then(setCategories)
        .catch(console.error);
    }
    setSelectedCategory(''); // Limpiar categoría seleccionada
  }, [transactionType, visible]);

  const handleSubmit = async () => {
    // Validaciones
    if (!amount || parseFloat(amount) <= 0) {
      Alert.alert('Error', 'Ingresa un monto válido');
      return;
    }

    if (!description.trim()) {
      Alert.alert('Error', 'Ingresa una descripción');
      return;
    }

    if (!selectedAccount) {
      Alert.alert('Error', 'Selecciona una cuenta');
      return;
    }

    if (!selectedCategory) {
      Alert.alert('Error', 'Selecciona una categoría');
      return;
    }

    setLoading(true);

    try {
      await TransactionService.create({
        amount: parseFloat(amount),
        description: description.trim(),
        type: transactionType,
        accountId: selectedAccount,
        categoryId: selectedCategory,
        notes: notes.trim() || undefined,
        date: selectedDate,
      });

      Alert.alert(
        'Éxito', 
        `${transactionType === 'income' ? 'Ingreso' : 'Gasto'} agregado correctamente`,
        [{ text: 'OK', onPress: handleClose }]
      );
    } catch (error) {
      console.error('Error guardando transacción:', error);
      Alert.alert('Error', 'No se pudo guardar la transacción');
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    // Limpiar formulario
    setAmount('');
    setDescription('');
    setNotes('');
    setSelectedCategory('');
    setSelectedDate(new Date());
    setLoading(false);
    onDismiss();
  };

  const segmentedButtonsData = [
    {
      value: 'expense',
      label: 'Gasto',
      icon: 'minus',
    },
    {
      value: 'income',
      label: 'Ingreso',
      icon: 'plus',
    },
  ];

  return (
    <Portal>
      <Modal
        visible={visible}
        onDismiss={handleClose}
        contentContainerStyle={{
          backgroundColor: theme.colors.background,
          margin: 20,
          borderRadius: 12,
          maxHeight: '90%',
        }}
      >
        <ScrollView style={{ padding: 20 }}>
          <Text variant="headlineSmall" style={{ marginBottom: 20, textAlign: 'center' }}>
            Agregar Transacción
          </Text>

          {/* Selector de Tipo */}
          <Card style={{ marginBottom: 16 }} mode="outlined">
            <Card.Content>
              <Text variant="titleMedium" style={{ marginBottom: 12 }}>
                Tipo de transacción
              </Text>
              <SegmentedButtons
                value={transactionType}
                onValueChange={(value) => setTransactionType(value as 'income' | 'expense')}
                buttons={segmentedButtonsData}
              />
            </Card.Content>
          </Card>

          {/* Monto */}
          <TextInput
            label="Monto"
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
            mode="outlined"
            left={<TextInput.Icon icon="currency-usd" />}
            style={{ marginBottom: 16 }}
            error={amount !== '' && parseFloat(amount) <= 0}
          />

          {/* Descripción */}
          <TextInput
            label="Descripción"
            value={description}
            onChangeText={setDescription}
            mode="outlined"
            left={<TextInput.Icon icon="text" />}
            style={{ marginBottom: 16 }}
            maxLength={100}
          />

          {/* Fecha */}
          <TextInput
            label="Fecha"
            value={selectedDate.toLocaleDateString('es-ES')}
            mode="outlined"
            left={<TextInput.Icon icon="calendar" />}
            style={{ marginBottom: 16 }}
            editable={false}
            right={
              <TextInput.Icon 
                icon="calendar-edit" 
                onPress={() => {
                  // Aquí podrías abrir un date picker
                  // Por ahora, resetea a hoy
                  setSelectedDate(new Date());
                }}
              />
            }
          />

          {/* Cuenta */}
          <Card style={{ marginBottom: 16 }} mode="outlined">
            <Card.Content>
              <Text variant="titleMedium" style={{ marginBottom: 12 }}>
                Cuenta
              </Text>
              <RadioButton.Group
                onValueChange={setSelectedAccount}
                value={selectedAccount}
              >
                {accounts.map((account) => (
                  <RadioButton.Item
                    key={account.id}
                    label={`${account.name} (${account.formattedBalance})`}
                    value={account.id}
                    style={{ paddingVertical: 8 }}
                  />
                ))}
              </RadioButton.Group>
            </Card.Content>
          </Card>

          {/* Categorías */}
          <Card style={{ marginBottom: 16 }} mode="outlined">
            <Card.Content>
              <Text variant="titleMedium" style={{ marginBottom: 12 }}>
                Categoría
              </Text>
              <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                {categories.map((category) => (
                  <Chip
                    key={category.id}
                    selected={selectedCategory === category.id}
                    onPress={() => setSelectedCategory(category.id)}
                    mode={selectedCategory === category.id ? 'flat' : 'outlined'}
                    style={{ 
                      backgroundColor: selectedCategory === category.id 
                        ? category.color 
                        : 'transparent' 
                    }}
                  >
                    {category.name}
                  </Chip>
                ))}
              </View>
            </Card.Content>
          </Card>

          {/* Notas (opcional) */}
          <TextInput
            label="Notas (opcional)"
            value={notes}
            onChangeText={setNotes}
            mode="outlined"
            multiline
            numberOfLines={3}
            left={<TextInput.Icon icon="note-text" />}
            style={{ marginBottom: 24 }}
            maxLength={200}
          />

          {/* Botones */}
          <View style={{ flexDirection: 'row', gap: 12 }}>
            <Button
              mode="outlined"
              onPress={handleClose}
              style={{ flex: 1 }}
              disabled={loading}
            >
              Cancelar
            </Button>
            <Button
              mode="contained"
              onPress={handleSubmit}
              style={{ flex: 1 }}
              loading={loading}
              disabled={loading}
            >
              Guardar
            </Button>
          </View>
        </ScrollView>
      </Modal>
    </Portal>
  );
};

export default AddTransactionModal;