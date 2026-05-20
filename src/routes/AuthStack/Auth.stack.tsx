import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import {createStackNavigator} from '@react-navigation/stack';
import {LazyLoginScreen, LazySplashScreen} from '../LazyPages';

const Stack = createStackNavigator();

const AuthStack = () => {
  return (
    <Stack.Navigator initialRouteName={authStackEnum.LOGIN}>
      {/* <Stack.Screen
        options={{headerShown: false, gestureEnabled: false}}
        name={authStackEnum.SPLASHSCREEN}
        component={LazySplashScreen}
      /> */}
      <Stack.Screen
        options={{headerShown: false, gestureEnabled: false}}
        name={authStackEnum.LOGIN}
        component={LazyLoginScreen}
      />
    </Stack.Navigator>
  );
};

export default AuthStack;

const styles = StyleSheet.create({});
