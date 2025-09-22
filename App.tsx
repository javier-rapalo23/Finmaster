/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { StatusBar, useColorScheme, View, Text } from 'react-native';
import { PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import AppNavigator from './src/navigation/AppNavigator';
import { database, initializeDefaultData } from './src/database';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [isDBReady, setIsDBReady] = useState(false);
  
  const theme = isDarkMode ? MD3DarkTheme : MD3LightTheme;

  useEffect(() => {
    const initializeDB = async () => {
      try {
        console.log('🔄 Inicializando base de datos...');
        
        // Verificar si ya hay datos en la base de datos
        const accounts = await database.get('accounts').query().fetch();
        const categories = await database.get('categories').query().fetch();
        
        console.log(`📊 Encontradas ${accounts.length} cuentas y ${categories.length} categorías`);
        
        // Si no hay datos, inicializar con datos por defecto
        if (accounts.length === 0 || categories.length === 0) {
          console.log('🔄 Inicializando datos por defecto...');
          await initializeDefaultData();
          console.log('✅ Base de datos inicializada con datos por defecto');
        }
        
        setIsDBReady(true);
        console.log('✅ Base de datos lista');
      } catch (error) {
        console.error('❌ Error inicializando la base de datos:', error);
        if (error instanceof Error) {
          console.error('Stack trace:', error.stack);
        }
        setIsDBReady(true); // Continuar aunque haya error para mostrar la UI
      }
    };

    initializeDB();
  }, []);

  if (!isDBReady) {
    return (
      <PaperProvider theme={theme}>
        <View style={{ 
          flex: 1, 
          justifyContent: 'center', 
          alignItems: 'center',
          backgroundColor: theme.colors.background 
        }}>
          <Text style={{ color: theme.colors.onBackground }}>
            Inicializando base de datos...
          </Text>
        </View>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider theme={theme}>
      <View style={{ flex: 1, backgroundColor: theme.colors.background }}>
        <StatusBar 
          barStyle={isDarkMode ? 'light-content' : 'dark-content'} 
          backgroundColor={theme.colors.surface}
        />
        <AppNavigator />
      </View>
    </PaperProvider>
  );
}


export default App;
