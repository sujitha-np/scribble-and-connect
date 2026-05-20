import {StyleSheet, Text, View, ActivityIndicator} from 'react-native';
import React from 'react';
import RootStack from './src/routes/rootNavigation/Root.Stack';
import {NavigationContainer} from '@react-navigation/native';
import {Provider} from 'react-redux';
import {store, persistor} from './src/redux/store/store';
import {PersistGate} from 'redux-persist/integration/react';
import {navigationRef} from './src/utils/navigation';
import {AlertNotificationRoot} from 'react-native-alert-notification';
import {useTheme} from './src/hooks/DarkMode/Dartheme';
import {MyDarkTheme, MyLightTheme} from './src/hooks/DarkMode/theme';
import GlobalAlarmProvider from './src/components/GlobalAlarm/GlobalAlarmProvider';

// Loading component shown while Redux store is being rehydrated
const LoadingView = () => (
  <View style={{flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff'}}>
    <ActivityIndicator size="large" color="#0293D2" />
  </View>
);

const MainApp = () => {
  const {currentTheme} = useTheme();

  return (
    <GlobalAlarmProvider>
      <NavigationContainer
        ref={navigationRef}
        theme={currentTheme === 'dark' ? MyDarkTheme : MyLightTheme}>
        <RootStack />
      </NavigationContainer>
    </GlobalAlarmProvider>
  );
};
const App = () => {
  return (
    <Provider store={store}>
      <PersistGate loading={<LoadingView />} persistor={persistor}>
        <AlertNotificationRoot>
          <MainApp />
        </AlertNotificationRoot>
      </PersistGate>
    </Provider>
  );
};

export default App;

const styles = StyleSheet.create({});
