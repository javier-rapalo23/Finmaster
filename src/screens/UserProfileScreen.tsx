import React, { useState, useEffect } from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  Alert,
  Image,
} from 'react-native';
import {
  Appbar,
  Card,
  Text,
  TextInput,
  Button,
  useTheme,
  Avatar,
  List,
  Switch,
  SegmentedButtons,
  Divider,
  IconButton,
} from 'react-native-paper';
import withObservables from '@nozbe/with-observables';
import { database } from '../database';
import UserProfile from '../database/models/UserProfile';
import Currency from '../database/models/Currency';
import { UserProfileService, CurrencyService } from '../database/services';

interface UserProfileScreenProps {
  userProfile: UserProfile[];
  currencies: Currency[];
  navigation?: any; // Prop de navegación
}

const UserProfileScreen: React.FC<UserProfileScreenProps> = ({ userProfile: userProfiles, currencies, navigation }) => {
  const theme = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const userProfile = userProfiles.length > 0 ? userProfiles[0] : null;
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    dateOfBirth: '',
    occupation: '',
    monthlyIncome: '',
    defaultCurrency: 'USD',
    themePreference: 'system',
    notificationsEnabled: true,
    biometricEnabled: false,
  });

  const themeOptions = [
    { value: 'light', label: 'Claro' },
    { value: 'dark', label: 'Oscuro' },
    { value: 'system', label: 'Sistema' },
  ];

  const occupations = [
    'Empleado',
    'Empresario',
    'Freelancer',
    'Estudiante',
    'Jubilado',
    'Profesional Independiente',
    'Otros',
  ];

  useEffect(() => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName,
        lastName: userProfile.lastName,
        email: userProfile.email,
        phone: userProfile.phone,
        dateOfBirth: userProfile.dateOfBirth || '',
        occupation: userProfile.occupation || '',
        monthlyIncome: userProfile.monthlyIncome.toString(),
        defaultCurrency: userProfile.defaultCurrency,
        themePreference: userProfile.themePreference,
        notificationsEnabled: userProfile.notificationsEnabled,
        biometricEnabled: userProfile.biometricEnabled,
      });
    }
  }, [userProfile]);

  const handleSave = async () => {
    if (!formData.firstName.trim() || !formData.lastName.trim()) {
      Alert.alert('Error', 'El nombre y apellido son requeridos');
      return;
    }

    if (!formData.email.trim()) {
      Alert.alert('Error', 'El email es requerido');
      return;
    }

    const monthlyIncome = parseFloat(formData.monthlyIncome) || 0;

    try {
      const profileData = {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        phone: formData.phone.trim(),
        dateOfBirth: formData.dateOfBirth,
        occupation: formData.occupation,
        monthlyIncome,
        defaultCurrency: formData.defaultCurrency,
        themePreference: formData.themePreference,
        notificationsEnabled: formData.notificationsEnabled,
        biometricEnabled: formData.biometricEnabled,
      };

      if (userProfile) {
        await UserProfileService.update(profileData);
      } else {
        await UserProfileService.create(profileData);
      }

      setIsEditing(false);
      Alert.alert('Éxito', 'Perfil actualizado correctamente');
    } catch (error) {
      Alert.alert('Error', 'No se pudo guardar el perfil');
      console.error('Error saving profile:', error);
    }
  };

  const handleCancel = () => {
    if (userProfile) {
      setFormData({
        firstName: userProfile.firstName,
        lastName: userProfile.lastName,
        email: userProfile.email,
        phone: userProfile.phone,
        dateOfBirth: userProfile.dateOfBirth || '',
        occupation: userProfile.occupation || '',
        monthlyIncome: userProfile.monthlyIncome.toString(),
        defaultCurrency: userProfile.defaultCurrency,
        themePreference: userProfile.themePreference,
        notificationsEnabled: userProfile.notificationsEnabled,
        biometricEnabled: userProfile.biometricEnabled,
      });
    }
    setIsEditing(false);
  };

  const getSelectedCurrency = () => {
    return currencies.find(c => c.code === formData.defaultCurrency);
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        {navigation && (
          <Appbar.BackAction onPress={() => navigation.goBack()} />
        )}
        <Appbar.Content title="Mi Perfil" />
        <Appbar.Action
          icon={isEditing ? 'close' : 'pencil'}
          onPress={isEditing ? handleCancel : () => setIsEditing(true)}
        />
      </Appbar.Header>

      <ScrollView style={[styles.content, { backgroundColor: theme.colors.background }]}>
        {/* Header del perfil */}
        <Card style={styles.headerCard}>
          <Card.Content style={styles.headerContent}>
            <View style={styles.avatarContainer}>
              <Avatar.Text
                size={80}
                label={userProfile?.initials || 'U'}
                style={[styles.avatar, { backgroundColor: theme.colors.primary }]}
              />
              {isEditing && (
                <IconButton
                  icon="camera"
                  size={24}
                  style={styles.cameraButton}
                  iconColor={theme.colors.onPrimary}
                  onPress={() => Alert.alert('Próximamente', 'Función de cambio de foto disponible pronto')}
                />
              )}
            </View>
            <View style={styles.headerInfo}>
              <Text variant="headlineSmall" style={styles.userName}>
                {userProfile?.fullName || 'Usuario'}
              </Text>
              <Text variant="bodyMedium" style={styles.userEmail}>
                {userProfile?.email || 'sin email'}
              </Text>
              {userProfile?.occupation && (
                <Text variant="bodyMedium" style={styles.userOccupation}>
                  {userProfile.occupation}
                </Text>
              )}
            </View>
          </Card.Content>
        </Card>

        {/* Información Personal */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Información Personal
            </Text>
            
            {isEditing ? (
              <>
                <TextInput
                  label="Nombre"
                  value={formData.firstName}
                  onChangeText={(text) => setFormData({ ...formData, firstName: text })}
                  style={styles.input}
                  mode="outlined"
                />

                <TextInput
                  label="Apellido"
                  value={formData.lastName}
                  onChangeText={(text) => setFormData({ ...formData, lastName: text })}
                  style={styles.input}
                  mode="outlined"
                />

                <TextInput
                  label="Email"
                  value={formData.email}
                  onChangeText={(text) => setFormData({ ...formData, email: text })}
                  style={styles.input}
                  mode="outlined"
                  keyboardType="email-address"
                  autoCapitalize="none"
                />

                <TextInput
                  label="Teléfono"
                  value={formData.phone}
                  onChangeText={(text) => setFormData({ ...formData, phone: text })}
                  style={styles.input}
                  mode="outlined"
                  keyboardType="phone-pad"
                />

                <TextInput
                  label="Fecha de nacimiento"
                  value={formData.dateOfBirth}
                  onChangeText={(text) => setFormData({ ...formData, dateOfBirth: text })}
                  style={styles.input}
                  mode="outlined"
                  placeholder="YYYY-MM-DD"
                />

                <Text variant="titleSmall" style={styles.fieldLabel}>Ocupación</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.occupationSelector}>
                  {occupations.map((occupation) => (
                    <Button
                      key={occupation}
                      mode={formData.occupation === occupation ? 'contained' : 'outlined'}
                      onPress={() => setFormData({ ...formData, occupation })}
                      style={styles.occupationButton}
                      compact
                    >
                      {occupation}
                    </Button>
                  ))}
                </ScrollView>

                <TextInput
                  label="Ingresos mensuales"
                  value={formData.monthlyIncome}
                  onChangeText={(text) => setFormData({ ...formData, monthlyIncome: text })}
                  style={styles.input}
                  mode="outlined"
                  keyboardType="numeric"
                  left={<TextInput.Icon icon="currency-usd" />}
                />
              </>
            ) : (
              <>
                <List.Item
                  title="Nombre completo"
                  description={userProfile?.fullName || 'No configurado'}
                  left={() => <List.Icon icon="account" />}
                />
                <List.Item
                  title="Email"
                  description={userProfile?.email || 'No configurado'}
                  left={() => <List.Icon icon="email" />}
                />
                <List.Item
                  title="Teléfono"
                  description={userProfile?.phone || 'No configurado'}
                  left={() => <List.Icon icon="phone" />}
                />
                <List.Item
                  title="Fecha de nacimiento"
                  description={userProfile?.dateOfBirth || 'No configurado'}
                  left={() => <List.Icon icon="calendar" />}
                />
                <List.Item
                  title="Ocupación"
                  description={userProfile?.occupation || 'No configurado'}
                  left={() => <List.Icon icon="briefcase" />}
                />
                <List.Item
                  title="Ingresos mensuales"
                  description={userProfile ? `$${userProfile.monthlyIncome.toLocaleString()}` : 'No configurado'}
                  left={() => <List.Icon icon="currency-usd" />}
                />
              </>
            )}
          </Card.Content>
        </Card>

        {/* Preferencias */}
        <Card style={styles.sectionCard}>
          <Card.Content>
            <Text variant="titleMedium" style={styles.sectionTitle}>
              Preferencias
            </Text>

            {isEditing ? (
              <>
                <Text variant="titleSmall" style={styles.fieldLabel}>Moneda por defecto</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.currencySelector}>
                  {currencies.map((currency) => (
                    <Button
                      key={currency.id}
                      mode={formData.defaultCurrency === currency.code ? 'contained' : 'outlined'}
                      onPress={() => setFormData({ ...formData, defaultCurrency: currency.code })}
                      style={styles.currencyButton}
                      compact
                    >
                      {currency.symbol} {currency.code}
                    </Button>
                  ))}
                </ScrollView>

                <Text variant="titleSmall" style={styles.fieldLabel}>Tema de la aplicación</Text>
                <SegmentedButtons
                  value={formData.themePreference}
                  onValueChange={(value) => setFormData({ ...formData, themePreference: value })}
                  buttons={themeOptions}
                  style={styles.segmentedButtons}
                />
              </>
            ) : (
              <>
                <List.Item
                  title="Moneda por defecto"
                  description={getSelectedCurrency()?.displayName || 'USD'}
                  left={() => <List.Icon icon="currency-usd" />}
                />
                <List.Item
                  title="Tema"
                  description={themeOptions.find(t => t.value === userProfile?.themePreference)?.label || 'Sistema'}
                  left={() => <List.Icon icon="palette" />}
                />
              </>
            )}

            <Divider style={styles.divider} />

            {/* Configuración de notificaciones y seguridad */}
            <View style={styles.switchContainer}>
              <View style={styles.switchInfo}>
                <Text variant="titleSmall">Notificaciones</Text>
                <Text variant="bodySmall" style={styles.switchDescription}>
                  Recibir alertas y recordatorios
                </Text>
              </View>
              <Switch
                value={formData.notificationsEnabled}
                onValueChange={(value) => setFormData({ ...formData, notificationsEnabled: value })}
                disabled={!isEditing}
              />
            </View>

            <View style={styles.switchContainer}>
              <View style={styles.switchInfo}>
                <Text variant="titleSmall">Autenticación biométrica</Text>
                <Text variant="bodySmall" style={styles.switchDescription}>
                  Usar huella dactilar o Face ID
                </Text>
              </View>
              <Switch
                value={formData.biometricEnabled}
                onValueChange={(value) => setFormData({ ...formData, biometricEnabled: value })}
                disabled={!isEditing}
              />
            </View>
          </Card.Content>
        </Card>

        {/* Estadísticas personales */}
        {userProfile && !isEditing && (
          <Card style={styles.sectionCard}>
            <Card.Content>
              <Text variant="titleMedium" style={styles.sectionTitle}>
                Estadísticas
              </Text>
              
              <View style={styles.statsGrid}>
                <View style={styles.statItem}>
                  <Text variant="headlineSmall" style={[styles.statNumber, { color: theme.colors.primary }]}>
                    {userProfile.age || 0}
                  </Text>
                  <Text variant="bodyMedium" style={styles.statLabel}>Años</Text>
                </View>
                
                <View style={styles.statItem}>
                  <Text variant="headlineSmall" style={[styles.statNumber, { color: theme.colors.secondary }]}>
                    {Math.floor((Date.now() - userProfile.createdAt.getTime()) / (1000 * 60 * 60 * 24))}
                  </Text>
                  <Text variant="bodyMedium" style={styles.statLabel}>Días usando la app</Text>
                </View>
              </View>
            </Card.Content>
          </Card>
        )}

        {/* Botones de acción */}
        {isEditing && (
          <View style={styles.actionButtons}>
            <Button
              mode="outlined"
              onPress={handleCancel}
              style={styles.actionButton}
            >
              Cancelar
            </Button>
            <Button
              mode="contained"
              onPress={handleSave}
              style={styles.actionButton}
            >
              Guardar
            </Button>
          </View>
        )}
      </ScrollView>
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
  headerCard: {
    marginBottom: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatarContainer: {
    position: 'relative',
    marginRight: 16,
  },
  avatar: {
    // backgroundColor será dinámico
  },
  cameraButton: {
    position: 'absolute',
    bottom: -8,
    right: -8,
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  headerInfo: {
    flex: 1,
  },
  userName: {
    fontWeight: 'bold',
  },
  userEmail: {
    opacity: 0.7,
    marginTop: 2,
  },
  userOccupation: {
    opacity: 0.6,
    marginTop: 2,
    fontStyle: 'italic',
  },
  sectionCard: {
    marginBottom: 12,
  },
  sectionTitle: {
    fontWeight: 'bold',
    marginBottom: 16,
  },
  input: {
    marginBottom: 16,
  },
  fieldLabel: {
    marginBottom: 8,
    marginTop: 8,
  },
  occupationSelector: {
    marginBottom: 16,
  },
  occupationButton: {
    marginRight: 8,
    marginBottom: 8,
  },
  currencySelector: {
    marginBottom: 16,
  },
  currencyButton: {
    marginRight: 8,
    marginBottom: 8,
  },
  segmentedButtons: {
    marginBottom: 16,
  },
  divider: {
    marginVertical: 16,
  },
  switchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
  },
  switchInfo: {
    flex: 1,
    marginRight: 16,
  },
  switchDescription: {
    opacity: 0.7,
    marginTop: 2,
  },
  statsGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontWeight: 'bold',
  },
  statLabel: {
    opacity: 0.7,
    textAlign: 'center',
    marginTop: 4,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 16,
    marginBottom: 32,
  },
  actionButton: {
    flex: 1,
    marginHorizontal: 8,
  },
});

// HOC para conectar con la base de datos
const enhance = withObservables([], () => ({
  userProfile: database.get<UserProfile>('user_profile').query(),
  currencies: database.get<Currency>('currencies').query(),
}));

export default enhance(UserProfileScreen);