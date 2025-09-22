import React, { useEffect, useState } from 'react';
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
  List,
  useTheme,
  Avatar,
  Divider,
} from 'react-native-paper';
import { database } from '../database';

interface SettingsScreenProps {
  navigation?: any; // Opcional por ahora
}

const SettingsScreen: React.FC<SettingsScreenProps> = ({ navigation }) => {
  const theme = useTheme();
  const [userProfile, setUserProfile] = useState<{
    name: string;
    email: string;
    initials: string;
  }>({
    name: 'Usuario',
    email: 'usuario@ejemplo.com',
    initials: 'U'
  });

  useEffect(() => {
    const loadUserProfile = async () => {
      try {
        const profiles = await database.get('user_profile').query().fetch();
        if (profiles.length > 0) {
          const profile = profiles[0] as any; // Casting para acceder a las propiedades tipadas
          
          setUserProfile({
            name: profile.fullName || 'Usuario',
            email: profile.email || 'usuario@ejemplo.com',
            initials: profile.initials || 'U'
          });
        }
      } catch (error) {
        console.error('Error loading user profile:', error);
      }
    };

    loadUserProfile();
  }, []);

  const settingsGroups = [
    {
      title: 'Configuración de Datos',
      icon: 'database-settings',
      items: [
        {
          title: 'Gestionar Bancos',
          description: 'Configurar bancos disponibles para cuentas',
          icon: 'bank',
          onPress: () => {
            navigation?.navigate('Banks');
          },
        },
        {
          title: 'Gestionar Monedas',
          description: 'Configurar monedas y tasas de cambio',
          icon: 'currency-usd',
          onPress: () => {
            navigation?.navigate('Currencies');
          },
        },
        {
          title: 'Categorías',
          description: 'Personalizar categorías de ingresos y gastos',
          icon: 'tag-multiple',
          onPress: () => {
            // TODO: Navegar a CategoriesScreen
            console.log('Navegar a Categorías');
          },
        },
      ],
    },
    {
      title: 'Perfil y Preferencias',
      icon: 'account-settings',
      items: [
        {
          title: 'Mi Perfil',
          description: 'Información personal y configuración',
          icon: 'account-circle',
          onPress: () => {
            navigation?.navigate('UserProfile');
          },
        },
        {
          title: 'Tema y Apariencia',
          description: 'Personalizar la apariencia de la app',
          icon: 'palette',
          onPress: () => {
            console.log('Configurar tema');
          },
        },
        {
          title: 'Notificaciones',
          description: 'Configurar alertas y recordatorios',
          icon: 'bell-settings',
          onPress: () => {
            console.log('Configurar notificaciones');
          },
        },
      ],
    },
    {
      title: 'Seguridad y Privacidad',
      icon: 'shield-account',
      items: [
        {
          title: 'Autenticación Biométrica',
          description: 'Habilitar huella dactilar o Face ID',
          icon: 'fingerprint',
          onPress: () => {
            console.log('Configurar biometría');
          },
        },
        {
          title: 'PIN de Seguridad',
          description: 'Establecer PIN para acceso a la app',
          icon: 'numeric',
          onPress: () => {
            console.log('Configurar PIN');
          },
        },
        {
          title: 'Copia de Seguridad',
          description: 'Respaldar y restaurar datos',
          icon: 'backup-restore',
          onPress: () => {
            console.log('Configurar backup');
          },
        },
      ],
    },
    {
      title: 'Datos y Análisis',
      icon: 'chart-line',
      items: [
        {
          title: 'Exportar Datos',
          description: 'Exportar transacciones a Excel/CSV',
          icon: 'file-export',
          onPress: () => {
            console.log('Exportar datos');
          },
        },
        {
          title: 'Limpiar Cache',
          description: 'Optimizar rendimiento de la app',
          icon: 'cached',
          onPress: () => {
            console.log('Limpiar cache');
          },
        },
        {
          title: 'Restablecer App',
          description: 'Eliminar todos los datos (precaución)',
          icon: 'restore-alert',
          onPress: () => {
            console.log('Restablecer app');
          },
        },
      ],
    },
    {
      title: 'Soporte y Ayuda',
      icon: 'help-circle',
      items: [
        {
          title: 'Centro de Ayuda',
          description: 'Guías y preguntas frecuentes',
          icon: 'help',
          onPress: () => {
            console.log('Abrir ayuda');
          },
        },
        {
          title: 'Contactar Soporte',
          description: 'Enviar comentarios o reportar problemas',
          icon: 'email',
          onPress: () => {
            console.log('Contactar soporte');
          },
        },
        {
          title: 'Acerca de',
          description: 'Información de la app y versión',
          icon: 'information',
          onPress: () => {
            console.log('Mostrar información');
          },
        },
      ],
    },
  ];

  return (
    <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
      <Appbar.Header style={{ backgroundColor: theme.colors.surface }}>
        <Appbar.Content title="Configuración" />
      </Appbar.Header>

      <ScrollView style={[styles.content, { backgroundColor: theme.colors.background }]}>
        {/* Header con información del usuario */}
        <Card style={styles.profileCard}>
          <Card.Content style={styles.profileContent}>
            <Avatar.Text size={60} label={userProfile.initials} style={styles.avatar} />
            <View style={styles.profileInfo}>
              <Text variant="titleLarge" style={styles.userName}>
                {userProfile.name}
              </Text>
              <Text variant="bodyMedium" style={styles.userEmail}>
                {userProfile.email}
              </Text>
            </View>
          </Card.Content>
        </Card>

        {/* Grupos de configuración */}
        {settingsGroups.map((group, groupIndex) => (
          <Card key={groupIndex} style={styles.groupCard}>
            <Card.Content>
              <View style={styles.groupHeader}>
                <Avatar.Icon
                  size={40}
                  icon={group.icon}
                  style={[styles.groupIcon, { backgroundColor: theme.colors.primaryContainer }]}
                />
                <Text variant="titleMedium" style={styles.groupTitle}>
                  {group.title}
                </Text>
              </View>

              {group.items.map((item, itemIndex) => (
                <View key={itemIndex}>
                  <List.Item
                    title={item.title}
                    description={item.description}
                    left={() => (
                      <List.Icon
                        icon={item.icon}
                        color={theme.colors.primary}
                      />
                    )}
                    right={() => (
                      <List.Icon icon="chevron-right" />
                    )}
                    onPress={item.onPress}
                    style={styles.listItem}
                  />
                  {itemIndex < group.items.length - 1 && (
                    <Divider style={styles.itemDivider} />
                  )}
                </View>
              ))}
            </Card.Content>
          </Card>
        ))}

        {/* Información de versión */}
        <View style={styles.versionInfo}>
          <Text variant="bodySmall" style={styles.versionText}>
            Finmaster v1.0.0
          </Text>
          <Text variant="bodySmall" style={styles.versionText}>
            © 2025 Desarrollado con ❤️
          </Text>
        </View>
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
  profileCard: {
    marginBottom: 16,
  },
  profileContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    marginRight: 16,
  },
  profileInfo: {
    flex: 1,
  },
  userName: {
    fontWeight: 'bold',
  },
  userEmail: {
    opacity: 0.7,
    marginTop: 2,
  },
  groupCard: {
    marginBottom: 12,
  },
  groupHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  groupIcon: {
    marginRight: 12,
  },
  groupTitle: {
    fontWeight: 'bold',
  },
  listItem: {
    paddingHorizontal: 0,
  },
  itemDivider: {
    marginLeft: 56,
    marginVertical: 4,
  },
  versionInfo: {
    alignItems: 'center',
    marginTop: 24,
    marginBottom: 32,
  },
  versionText: {
    opacity: 0.6,
    marginVertical: 2,
  },
});

export default SettingsScreen;