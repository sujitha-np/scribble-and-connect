/**
 * @format
 */
import 'react-native-gesture-handler';
import {AppRegistry, BackHandler} from 'react-native';

// Polyfill for deprecated BackHandler.removeEventListener
// Required for react-native-modal compatibility with newer React Native versions
if (!BackHandler.removeEventListener) {
  BackHandler.removeEventListener = (eventName, handler) => {
    // No-op - the new API uses subscription.remove() instead
  };
}
import App from './App';
import {name as appName} from './app.json';

// Import and configure Reactotron during development only
if (__DEV__) {
  // import('./ReactotronConfig').then(() => console.warn('Reactotron Configured'));
}
AppRegistry.registerComponent(appName, () => App);
