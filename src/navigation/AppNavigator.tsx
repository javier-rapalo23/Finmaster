import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { useTheme } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';

// Importar las pantallas
import HomeScreen from '../screens/HomeScreen';
import AccountsScreen from '../screens/AccountsScreen';
import BudgetsScreen from '../screens/BudgetsScreen';
import SettingsScreen from '../screens/SettingsScreen';
import BanksScreen from '../screens/BanksScreen';
import CurrenciesScreen from '../screens/CurrenciesScreen';
import UserProfileScreen from '../screens/UserProfileScreen';
import CategoriesScreen from '../screens/CategoriesScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

// Stack Navigator para Configuración
function SettingsStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen 
        name="SettingsMain" 
        component={SettingsScreen} 
        options={{ title: 'Configuración' , headerShown: false }}
      />
      <Stack.Screen 
        name="Banks" 
        component={BanksScreen} 
        options={{ title: 'Bancos', headerShown: false }}
      />
      <Stack.Screen 
        name="Currencies" 
        component={CurrenciesScreen} 
        options={{ title: 'Monedas' , headerShown: false }}
      />
      <Stack.Screen 
        name="UserProfile" 
        component={UserProfileScreen} 
        options={{ title: 'Perfil de Usuario', headerShown: false  }}
      />
      <Stack.Screen 
        name="Categories" 
        component={CategoriesScreen} 
        options={{ title: 'Gestión de Categorías', headerShown: false  }}
      />
    </Stack.Navigator>
  );
}

export default function AppNavigator() {
  const theme = useTheme();

  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => ({
          tabBarIcon: ({ focused, color, size }) => {
            let iconName: string;

            switch (route.name) {
              case 'Home':
                iconName = focused ? 'home' : 'home-outline';
                break;
              case 'Accounts':
                iconName = focused ? 'bank' : 'bank-outline';
                break;
              case 'Budgets':
                iconName = focused ? 'wallet' : 'wallet-outline';
                break;
              case 'Settings':
                iconName = focused ? 'cog' : 'cog-outline';
                break;
              default:
                iconName = 'circle';
            }

            return <Icon name={iconName} size={size} color={color} />;
          },
          tabBarActiveTintColor: theme.colors.primary,
          tabBarInactiveTintColor: theme.colors.onSurfaceVariant,
          tabBarStyle: {
            backgroundColor: theme.colors.surface,
            borderTopColor: theme.colors.outline,
            borderTopWidth: 1,
            paddingBottom: 5,
            paddingTop: 5,
            height: 60,
          },
          tabBarLabelStyle: {
            fontSize: 12,
            fontWeight: '500',
            marginTop: 2,
          },
          headerShown: false, // Las pantallas manejan sus propios headers
        })}
      >
        <Tab.Screen 
          name="Home" 
          component={HomeScreen}
          options={{
            title: 'Inicio',
          }}
        />
        <Tab.Screen 
          name="Accounts" 
          component={AccountsScreen}
          options={{
            title: 'Cuentas',
          }}
        />
        <Tab.Screen 
          name="Budgets" 
          component={BudgetsScreen}
          options={{
            title: 'Presupuestos',
          }}
        />
        <Tab.Screen 
          name="Settings" 
          component={SettingsStack}
          options={{
            title: 'Configuración',
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}