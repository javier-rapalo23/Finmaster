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
} from 'react-native-paper';
import withObservables from '@nozbe/with-observables';
import { Q } from '@nozbe/watermelondb';
import { database } from '../database';
import Bank from '../database/models/Bank';
import { BankService } from '../database/services';

interface BanksScreenProps {
  banks: Bank[];
  navigation?: any; // Prop de navegación
}

const BanksScreen: React.FC<BanksScreenProps> = ({ banks, navigation }) => {
  const theme = useTheme();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingBank, setEditingBank] = useState<Bank | null>(null);
  
  // Estados del formulario
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    logoUrl: '',
    color: '#2196F3',
    country: 'PE',
    website: '',
    phone: '',
  });

  const countries = [
    { code: 'HN', name: 'Honduras', flag: '🇭🇳' },
    { code: 'CR', name: 'Costa Rica', flag: '🇨🇷' },
    { code: 'SV', name: 'El Salvador', flag: '🇸🇻' },
    { code: 'GT', name: 'Guatemala', flag: '🇬🇹' },
    { code: 'US', name: 'Estados Unidos', flag: '🇺🇸' },
    { code: 'ES', name: 'España', flag: '🇪🇸' },
    { code: 'MX', name: 'México', flag: '🇲🇽' },
    { code: 'CO', name: 'Colombia', flag: '🇨🇴' },
    { code: 'AR', name: 'Argentina', flag: '🇦🇷' },
    { code: 'CL', name: 'Chile', flag: '🇨🇱' },
    { code: 'PE', name: 'Perú', flag: '🇵🇪' },
  ];

  const bankColors = [
    '#2196F3', '#4CAF50', '#FF9800', '#F44336', 
    '#9C27B0', '#607D8B', '#795548', '#E91E63',
    '#009688', '#FF5722', '#3F51B5', '#8BC34A'
  ];

  const resetForm = () => {
    setFormData({
      name: '',
      code: '',
      logoUrl: '',
      color: '#2196F3',
      country: 'PE',
      website: '',
      phone: '',
    });
    setEditingBank(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (bank: Bank) => {
    setFormData({
      name: bank.name,
      code: bank.code,
      logoUrl: bank.logoUrl,
      color: bank.color,
      country: bank.country,
      website: bank.website,
      phone: bank.phone,
    });
    setEditingBank(bank);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!formData.name.trim()) {
      Alert.alert('Error', 'El nombre del banco es requerido');
      return;
    }

    if (!formData.code.trim()) {
      Alert.alert('Error', 'El código del banco es requerido');
      return;
    }

    try {
      if (editingBank) {
        await BankService.updateBank(editingBank.id, {
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          logoUrl: formData.logoUrl.trim(),
          color: formData.color,
          country: formData.country,
          website: formData.website.trim(),
          phone: formData.phone.trim(),
        });
      } else {
        await BankService.createBank({
          name: formData.name.trim(),
          code: formData.code.trim().toUpperCase(),
          logoUrl: formData.logoUrl.trim(),
          color: formData.color,
          country: formData.country,
          website: formData.website.trim(),
          phone: formData.phone.trim(),
        });
      }
      
      setModalVisible(false);
      resetForm();
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el banco');
      console.error('Error saving bank:', error);
    }
  };

  const handleDelete = (bank: Bank) => {
    Alert.alert(
      'Eliminar banco',
      `¿Estás seguro de que quieres eliminar "${bank.name}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            try {
              await BankService.deleteBank(bank.id);
            } catch (error) {
              Alert.alert('Error', 'No se pudo eliminar el banco');
              console.error('Error deleting bank:', error);
            }
          },
        },
      ]
    );
  };

  const getCountryInfo = (countryCode: string) => {
    return countries.find(c => c.code === countryCode) || countries[0];
  };

  const getBanksByCountry = () => {
    const grouped: { [key: string]: Bank[] } = {};
    banks.forEach(bank => {
      if (!grouped[bank.country]) {
        grouped[bank.country] = [];
      }
      grouped[bank.country].push(bank);
    });
    return grouped;
  };

  const banksByCountry = getBanksByCountry();

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        {navigation && (
          <Appbar.BackAction onPress={() => navigation.goBack()} />
        )}
        <Appbar.Content title="Gestión de Bancos" />
      </Appbar.Header>

      <ScrollView style={[styles.content, { backgroundColor: theme.colors.background }]}>
        {/* Estadísticas */}
        <Card style={styles.statsCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.statsTitle}>
              Bancos Registrados
            </Text>
            <Text variant="headlineMedium" style={[styles.statsNumber, { color: theme.colors.primary }]}>
              {banks.length}
            </Text>
            <Text variant="bodyMedium" style={styles.statsSubtitle}>
              En {Object.keys(banksByCountry).length} país{Object.keys(banksByCountry).length !== 1 ? 'es' : ''}
            </Text>
          </Card.Content>
        </Card>

        {/* Lista de bancos agrupados por país */}
        {banks.length === 0 ? (
          <Card style={styles.emptyCard}>
            <Card.Content style={styles.emptyContent}>
              <Avatar.Icon size={64} icon="bank-plus" style={styles.emptyIcon} />
              <Text variant="titleMedium" style={styles.emptyTitle}>
                No hay bancos registrados
              </Text>
              <Text variant="bodyMedium" style={styles.emptySubtitle}>
                Agrega bancos para poder asociarlos a tus cuentas
              </Text>
            </Card.Content>
          </Card>
        ) : (
          Object.entries(banksByCountry).map(([countryCode, countryBanks]) => {
            const countryInfo = getCountryInfo(countryCode);
            return (
              <Card key={countryCode} style={styles.countryCard}>
                <Card.Content>
                  <View style={styles.countryHeader}>
                    <Text variant="titleMedium">
                      {countryInfo.flag} {countryInfo.name}
                    </Text>
                    <Chip compact>
                      {countryBanks.length} banco{countryBanks.length !== 1 ? 's' : ''}
                    </Chip>
                  </View>
                  
                  {countryBanks.map((bank) => (
                    <List.Item
                      key={bank.id}
                      title={`${bank.name} - ${bank.country}`}
                      description={`Código: ${bank.code}`}
                      left={() => (
                        <Avatar.Icon
                          size={40}
                          icon="bank"
                          style={[styles.bankIcon, { backgroundColor: bank.color }]}
                        />
                      )}
                      right={() => (
                        <View style={styles.bankActions}>
                          <IconButton
                            icon="pencil"
                            size={20}
                            onPress={() => openEditModal(bank)}
                          />
                          <IconButton
                            icon="delete"
                            size={20}
                            iconColor={theme.colors.error}
                            onPress={() => handleDelete(bank)}
                          />
                        </View>
                      )}
                      style={styles.bankItem}
                    />
                  ))}
                </Card.Content>
              </Card>
            );
          })
        )}
      </ScrollView>

      {/* Modal para agregar/editar banco */}
      <Portal>
        <Modal
          visible={modalVisible}
          onDismiss={() => setModalVisible(false)}
          contentContainerStyle={[styles.modal, { backgroundColor: theme.colors.surface }]}
        >
          <ScrollView>
            <Text variant="titleLarge" style={styles.modalTitle}>
              {editingBank ? 'Editar Banco' : 'Nuevo Banco'}
            </Text>

            <TextInput
              label="Nombre del banco"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
              style={styles.input}
              mode="outlined"
              placeholder="Ej: Banco de Crédito del Perú"
            />

            <TextInput
              label="Código del banco"
              value={formData.code}
              onChangeText={(text) => setFormData({ ...formData, code: text.toUpperCase() })}
              style={styles.input}
              mode="outlined"
              placeholder="Ej: BCP, 001"
              autoCapitalize="characters"
            />

            <TextInput
              label="Sitio web"
              value={formData.website}
              onChangeText={(text) => setFormData({ ...formData, website: text })}
              style={styles.input}
              mode="outlined"
              placeholder="https://www.banco.com"
              keyboardType="url"
            />

            <TextInput
              label="Teléfono"
              value={formData.phone}
              onChangeText={(text) => setFormData({ ...formData, phone: text })}
              style={styles.input}
              mode="outlined"
              placeholder="+51 1 234-5678"
              keyboardType="phone-pad"
            />

            <Text variant="titleMedium" style={styles.sectionTitle}>
              País
            </Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.countrySelector}>
              {countries.map((country) => (
                <Button
                  key={country.code}
                  mode={formData.country === country.code ? 'contained' : 'outlined'}
                  onPress={() => setFormData({ ...formData, country: country.code })}
                  style={styles.countryButton}
                  compact
                >
                  {country.flag} {country.name}
                </Button>
              ))}
            </ScrollView>

            <Text variant="titleMedium" style={styles.sectionTitle}>
              Color representativo
            </Text>
            <View style={styles.colorGrid}>
              {bankColors.map((color) => (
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
                {editingBank ? 'Actualizar' : 'Crear'}
              </Button>
            </View>
          </ScrollView>
        </Modal>
      </Portal>

      {/* FAB para agregar banco */}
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
  countryCard: {
    marginBottom: 12,
  },
  countryHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  bankItem: {
    marginVertical: 2,
  },
  bankIcon: {
    marginLeft: 8,
  },
  bankActions: {
    flexDirection: 'row',
    marginRight: 8,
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
  countrySelector: {
    marginBottom: 24,
  },
  countryButton: {
    marginRight: 8,
    marginBottom: 8,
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
});

// HOC para conectar con la base de datos
const enhance = withObservables([], () => ({
  banks: database.get<Bank>('banks').query(
    Q.where('is_active', true),
    Q.sortBy('country'),
    Q.sortBy('name')
  ),
}));

export default enhance(BanksScreen);