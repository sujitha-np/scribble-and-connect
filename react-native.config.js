module.exports = {
  project: {
    ios: {},
    android: {
      sourceDir: './android',
      packageName: 'com.scribbleandconnect.app',
      appName: 'app',
    },
  },
  assets: ['./src/assets/fonts/'],
  dependencies: {
    'react-native-contacts': {
      platforms: {
        ios: null, // Disable iOS linking - incompatible with New Architecture
      },
    },
  },
};
