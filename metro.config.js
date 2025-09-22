const { getDefaultConfig, mergeConfig } = require('@react-native/metro-config');

/**
 * Metro configuration
 * https://reactnative.dev/docs/metro
 *
 * @type {import('@react-native/metro-config').MetroConfig}
 */
const config = {
  resolver: {
    alias: {
      // Alias para resolver dependencias de WatermelonDB
      '@nozbe/watermelondb/DatabaseProvider': '@nozbe/watermelondb/DatabaseProvider/index.native.js',
      '@nozbe/watermelondb/WithObservables': '@nozbe/watermelondb/WithObservables/index.native.js',
    },
  },
  transformer: {
    // Configuración para manejar archivos de WatermelonDB
    unstable_allowRequireContext: true,
  },
};

module.exports = mergeConfig(getDefaultConfig(__dirname), config);
