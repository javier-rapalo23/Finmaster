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
  useTheme,
  Avatar,
  IconButton,
  Chip,
  Switch,
} from 'react-native-paper';
import withObservables from '@nozbe/with-observables';
import { Q } from '@nozbe/watermelondb';
import { database } from '../database';
import Currency from '../database/models/Currency';
import { CurrencyService } from '../database/services';

interface CurrenciesScreenProps {
  currencies: Currency[];
  navigation?: any; // Prop de navegación
}

const CurrenciesScreen: React.FC<CurrenciesScreenProps> = ({ currencies, navigation }) => {
  const theme = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCurrency, setEditingCurrency] = useState<Currency | null>(null);
  
  // Estados del formulario
  const [formData, setFormData] = useState({
    code: '',
    name: '',
    symbol: '',
    exchangeRate: '',
    decimalPlaces: '2',
    isBase: false,
  });

  const popularCurrencies = [
    { code: 'USD', name: 'Dólar Estadounidense', symbol: '$' },
    { code: 'EUR', name: 'Euro', symbol: '€' },
    { code: 'GBP', name: 'Libra Esterlina', symbol: '£' },
    { code: 'JPY', name: 'Yen Japonés', symbol: '¥' },
    { code: 'PEN', name: 'Sol Peruano', symbol: 'S/' },
    { code: 'MXN', name: 'Peso Mexicano', symbol: '$' },
    { code: 'COP', name: 'Peso Colombiano', symbol: '$' },
    { code: 'ARS', name: 'Peso Argentino', symbol: '$' },
    { code: 'CLP', name: 'Peso Chileno', symbol: '$' },
    { code: 'BRL', name: 'Real Brasileño', symbol: 'R$' },
  ];

  const resetForm = () => {
    setFormData({
      code: '',
      name: '',
      symbol: '',
      exchangeRate: '1.0',
      decimalPlaces: '2',
      isBase: false,
    });
    setEditingCurrency(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (currency: Currency) => {
    setFormData({
      code: currency.code,
      name: currency.name,
      symbol: currency.symbol,
      exchangeRate: currency.exchangeRate.toString(),
      decimalPlaces: currency.decimalPlaces.toString(),
      isBase: currency.isBase,
    });
    setEditingCurrency(currency);
    setModalVisible(true);
  };

  const selectPopularCurrency = (popular: typeof popularCurrencies[0]) => {
    setFormData({
      ...formData,
      code: popular.code,
      name: popular.name,
      symbol: popular.symbol,
    });
  };

  const handleSave = async () => {
    if (!formData.code.trim()) {
      Alert.alert('Error', 'El código de la moneda es requerido');
      return;
    }

    if (!formData.name.trim()) {
      Alert.alert('Error', 'El nombre de la moneda es requerido');
      return;
    }

    if (!formData.symbol.trim()) {
      Alert.alert('Error', 'El símbolo de la moneda es requerido');
      return;
    }

    const exchangeRate = parseFloat(formData.exchangeRate) || 1.0;
    const decimalPlaces = parseInt(formData.decimalPlaces) || 2;

    if (exchangeRate <= 0) {
      Alert.alert('Error', 'La tasa de cambio debe ser mayor a 0');
      return;
    }

    try {
      if (editingCurrency) {
        await CurrencyService.updateCurrency(editingCurrency.id, {
          name: formData.name.trim(),
          symbol: formData.symbol.trim(),
          exchangeRate,
          decimalPlaces,
          isBase: formData.isBase,
        });
      } else {
        await CurrencyService.createCurrency({
          code: formData.code.trim().toUpperCase(),
          name: formData.name.trim(),
          symbol: formData.symbol.trim(),
          exchangeRate,
          decimalPlaces,
          isBase: formData.isBase,
        });
      }
      
      setModalVisible(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar la moneda');
      console.error('Error saving currency:', error);
    }
  };

  const handleDelete = (currency: Currency) => {
    if (currency.isBase) {
      Alert.alert('Error', 'No se puede eliminar la moneda base');
      return;
    }

    Alert.alert(
      'Eliminar moneda',
      `¿Estás seguro de que quieres eliminar "${currency.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await CurrencyService.deleteCurrency(currency.id);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar la moneda');
              console.error('Error deleting currency:', error);
            }
          },
        },
      ]
    );
  };

  const baseCurrency = currencies.find(c => c.isBase);

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        {navigation && (
          <Appbar.BackAction onPress={() => navigation.goBack()} />
        )}
        <Appbar.Content title="Gestión de Monedas" />
      </Appbar.Header>

      <ScrollView style={[styles.content, { backgroundColor: theme.colors.background }]}>
        {/* Información de moneda base */}
        {baseCurrency && (
          <Card style={styles.baseCard}>
            <Card.Content>
              <View style={styles.baseHeader}>
                <Avatar.Icon
                  size={48}
                  icon="currency-usd"
                  style={[styles.baseIcon, { backgroundColor: theme.colors.primaryContainer }]}
                />
                <View style={styles.baseInfo}>
                  <Text variant="titleMedium" style={styles.baseTitle}>
                    Moneda Base
                  </Text>
                  <Text variant="headlineSmall" style={styles.baseCurrencyName}>
                    {baseCurrency.symbol} {baseCurrency.name}
                  </Text>
                </View>
              </View>
              <Text variant="bodyMedium" style={styles.baseDescription}>
                Todas las conversiones se calculan respecto a esta moneda
              </Text>
            </Card.Content>
          </Card>
        )}

        {/* Estadísticas */}
        <Card style={styles.statsCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.statsTitle}>
              Monedas Configuradas
            </Text>
            <Text variant="headlineMedium" style={[styles.statsNumber, { color: theme.colors.primary }]}>
              {currencies.length}
            </Text>
            <Text variant="bodyMedium" style={styles.statsSubtitle}>
              {currencies.filter(c => c.isBase).length} base • {currencies.filter(c => !c.isBase).length} adicionales
            </Text>
          </Card.Content>
        </Card>

        {/* Lista de monedas */}
        {currencies.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Avatar.Icon size={64} icon="currency-usd-circle" style={styles.emptyIcon} />
              <Text variant="titleMedium" style={styles.emptyTitle}>
                No hay monedas configuradas
              </Text>
              <Text variant="bodyMedium" style={styles.emptySubtitle}>
                Agrega monedas para soportar múltiples divisas
              </Text>
            </Card.Content>
          </Card>
        ) : (
          currencies.map((currency) => (
            <Card key={currency.id} style={styles.currencyCard}>
              <Card.Content>
                <View style={styles.currencyHeader}>
                  <View style={styles.currencyInfo}>
                    <View style={styles.currencyMain}>
                      <Text variant="titleMedium" style={styles.currencyCode}>
                        {currency.code}
                      </Text>
                      <Text variant="titleLarge" style={styles.currencySymbol}>
                        {currency.symbol}
                      </Text>
                    </View>
                    <Text variant="bodyLarge" style={styles.currencyName}>
                      {currency.name}
                    </Text>
                    <View style={styles.currencyMeta}>
                      {currency.isBase ? (
                        <Chip
                          icon="star"
                          compact
                          style={[styles.baseChip, { backgroundColor: theme.colors.primaryContainer }]}
                        >
                          Moneda Base
                        </Chip>
                      ) : (
                        <Chip compact style={styles.rateChip}>
                          1 {baseCurrency?.code} = {currency.exchangeRate} {currency.code}
                        </Chip>
                      )}
                    </View>
                  </View>
                  <View style={styles.currencyActions}>
                    <IconButton
                      icon="pencil"
                      size={20}
                      onPress={() => openEditModal(currency)}
                    />
                    {!currency.isBase && (
                      <IconButton
                        icon="delete"
                        size={20}
                        iconColor={theme.colors.error}
                        onPress={() => handleDelete(currency)}
                      />
                    )}
                  </View>
                </View>
              </Card.Content>
            </Card>
          ))
        )}
      </ScrollView>

      {/* Modal para agregar/editar moneda */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {editingCurrency ? 'Editar Moneda' : 'Nueva Moneda'}
            </Text>

            {/* Monedas populares para selección rápida */}
            {!editingCurrency && (
              <>
                <Text variant="titleMedium" style={styles.sectionTitle}>
                  Monedas Populares
                </Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.popularCurrencies}>
                  {popularCurrencies.map((popular) => (
                    <Button
                      key={popular.code}
                      mode={formData.code === popular.code ? 'contained' : 'outlined'}
                      onPress={() => selectPopularCurrency(popular)}
                      style={styles.popularButton}
                      compact
                    >
                      {popular.symbol} {popular.code}
                    </Button>
                  ))}
                </ScrollView>
              </>
            )}

            <TextInput
              label="Código de moneda"
              value={formData.code}
              onChangeText={(text) => setFormData({ ...formData, code: text.toUpperCase() })}
              style={styles.input}
              mode="outlined"
              placeholder="USD, EUR, PEN"
              autoCapitalize="characters"
              maxLength={3}
              editable={!editingCurrency}
            />

            <TextInput
              label="Nombre de la moneda"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              style={styles.input}
              mode="outlined"
              placeholder="Dólar Estadounidense"
            />

            <TextInput
              label="Símbolo"
              value={formData.symbol}
              onChangeText={(text) => setFormData({ ...formData, symbol: text })}
              style={styles.input}
              mode="outlined"
              placeholder="$, €, S/"
              maxLength={5}
            />

            <TextInput
              label="Tasa de cambio (respecto a moneda base)"
              value={formData.exchangeRate}
              onChangeText={(text) => setFormData({ ...formData, exchangeRate: text })}
              style={styles.input}
              mode="outlined"
              keyboardType="decimal-pad"
              placeholder="1.0"
              disabled={formData.isBase}
            />

            <TextInput
              label="Decimales a mostrar"
              value={formData.decimalPlaces}
              onChangeText={(text) => setFormData({ ...formData, decimalPlaces: text })}
              style={styles.input}
              mode="outlined"
              keyboardType="number-pad"
              placeholder="2"
            />

            <View style={styles.switchContainer}>
              <View style={styles.switchInfo}>
                <Text variant="titleMedium">Moneda base</Text>
                <Text variant="bodyMedium" style={styles.switchDescription}>
                  La moneda base se usa como referencia para conversiones
                </Text>
              </View>
              <Switch
                value={formData.isBase}
                onValueChange={(value) => setFormData({ 
                  ...formData, 
                  isBase: value,
                  exchangeRate: value ? '1.0' : formData.exchangeRate 
                })}
              />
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
                {editingCurrency ? 'Actualizar' : 'Crear'}
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* FAB para agregar moneda */}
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
  baseCard: {
    marginBottom: 16,
  },
  baseHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  baseIcon: {
    marginRight: 16,
  },
  baseInfo: {
    flex: 1,
  },
  baseTitle: {
    opacity: 0.7,
  },
  baseCurrencyName: {
    fontWeight: 'bold',
  },
  baseDescription: {
    opacity: 0.7,
    fontStyle: 'italic',
  },
  statsCard: {
    marginBottom: 16,
  },
  statsTitle: {
    textAlign: 'center',
    opacity: 0.7,
  },
  statsNumber: {
    textAlign: 'center',
    fontWeight: 'bold',
    marginTop: 8,
  },
  statsSubtitle: {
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
  currencyCard: {
    marginBottom: 8,
  },
  currencyHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  currencyInfo: {
    flex: 1,
  },
  currencyMain: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 4,
  },
  currencyCode: {
    fontWeight: 'bold',
    marginRight: 12,
    minWidth: 50,
  },
  currencySymbol: {
    fontWeight: 'bold',
    opacity: 0.8,
  },
  currencyName: {
    marginBottom: 8,
  },
  currencyMeta: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  baseChip: {
    height: 28,
  },
  rateChip: {
    height: 28,
  },
  currencyActions: {
    flexDirection: 'row',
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
  sectionTitle: {
    marginBottom: 12,
    marginTop: 8,
  },
  popularCurrencies: {
    marginBottom: 24,
  },
  popularButton: {
    marginRight: 8,
    marginBottom: 8,
  },
  input: {
    marginBottom: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
    paddingVertical: 8,
  },
  switchInfo: {
    flex: 1,
    marginRight: 16,
  },
  switchDescription: {
    opacity: 0.7,
    marginTop: 2,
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
  currencies: database.get<Currency>('currencies').query(
    Q.where('is_active', true),
    Q.sortBy('is_base', Q.desc),
    Q.sortBy('code')
  ),
}));

export default enhance(CurrenciesScreen);