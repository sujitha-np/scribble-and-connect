import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {LazyHomeScreen, LazyLoginScreen, LazySplashScreen} from '../LazyPages';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import AuthStack from '../AuthStack/Auth.stack';
import BottomStack from '../BottomStack/Bottom.stack';
import {detectKeyboardActive} from '../../utils/functions/functions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {RootState} from '../../redux/store/rootReducer';
import {useSelector} from 'react-redux';
const Stack = createStackNavigator();

const RootStack = () => {
  return (
    <Stack.Navigator
    screenOptions={{
      // fullScreenGestureEnabled
      gestureEnabled: true,  // Enable swipe gestures
      // gestureDirection: 'horizontal', // Set swipe direction
    }}
     initialRouteName={authStackEnum.SPLASHSCREEN}>
      <Stack.Screen
        options={{headerShown: false, gestureEnabled: false}}
        name={authStackEnum.SPLASHSCREEN}
        component={LazySplashScreen}
      />
      <Stack.Screen
        options={{headerShown: false, gestureEnabled: false}}
        name={StacKEnum.AUTHSTACK}
        component={AuthStack}
      />
      <Stack.Screen
        name={StacKEnum.BOTTOMSTACK}
        component={BottomStack}
        options={{headerShown: false, gestureEnabled: false}}
      />
    </Stack.Navigator>
  );
};

export default RootStack;

const styles = StyleSheet.create({});
