import {StyleSheet, Text, View} from 'react-native';
import React from 'react';
import {createStackNavigator} from '@react-navigation/stack';
import {authStackEnum} from '../../enums/route.enums';
import {
  LazyAddContactScreen,
  LazyChatScreen,
  LazyHomeScreen,
  LazyProfileScreen,
  LazyQuckMessagesScreen,
  LazyTemplateScreen,
  LazyVideoScreen,
} from '../LazyPages';
// Set up your navigation container
const Stack = createStackNavigator();
const HomeStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={authStackEnum.HOME}
        component={LazyHomeScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.CHAT}
        component={LazyChatScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.VIDEO}
        component={LazyVideoScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.TEMPLATE}
        component={LazyTemplateScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.ADDCONTACT}
        component={LazyAddContactScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.PROFILE}
        component={LazyProfileScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.QUICKMESSAGES}
        component={LazyQuckMessagesScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
    </Stack.Navigator>
  );
};

export default HomeStack;

const styles = StyleSheet.create({});
