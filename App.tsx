/**
 * Sample React Native App
 * https://github.com/facebook/react-native
 *
 * @format
 */

import React, { useEffect, useState } from 'react';
import { StatusBar, useColorScheme, View, Text } from 'react-native';
import { PaperProvider, MD3LightTheme, MD3DarkTheme } from 'react-native-paper';
import HomeScreen from './src/screens/HomeScreen';
import { database, initializeDefaultData } from './src/database';

function App() {
  const isDarkMode = useColorScheme() === 'dark';
  const [isDBReady, setIsDBReady] = useState(false);
  
  const theme = isDarkMode ? MD3DarkTheme : MD3LightTheme;

  useEffect(() => {
    const initializeDB = async () => {
      try {
        // Verificar si ya hay datos en la base de datos
        const accounts = await database.get('accounts').query().fetch();
        const categories = await database.get('categories').query().fetch();
        
        // Si no hay datos, inicializar con datos por defecto
        if (accounts.length === 0 || categories.length === 0) {
          await initializeDefaultData();
          console.log('✅ Base de datos inicializada con datos por defecto');
        }
        
        setIsDBReady(true);
        console.log('✅ Base de datos lista');
      } catch (error) {
        console.error('❌ Error inicializando la base de datos:', error);
        setIsDBReady(true); // Continuar aunque haya error
      }
    };

    initializeDB();
  }, []);

  if (!isDBReady) {
    return (
      <PaperProvider theme={theme}>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          <Text>Inicializando base de datos...</Text>
        </View>
      </PaperProvider>
    );
  }

  return (
    <PaperProvider theme={theme}>
      <StatusBar barStyle={isDarkMode ? 'light-content' : 'dark-content'} />
      <HomeScreen />
    </PaperProvider>
  );
}


export default App;
