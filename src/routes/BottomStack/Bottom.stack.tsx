import {StyleSheet, Text, View} from 'react-native';
import React, {useMemo} from 'react';
import {createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import {
  LazyAddContactScreen,
  LazyContactsScreen,
  LazyDashboardScreen,
  LazyForgotPasswordScreen,
  LazyHomeScreen,
  LazyOtpScreen,
  LazyProfileScreen,
  LazyResetPasswrdScreen,
  LazySettingsScreen,
  LazyUpdatesScreen,
} from '../LazyPages';
import HomeStack from '../HomeStack/Home.stack';
import {createStackNavigator} from '@react-navigation/stack';
import {
  ActiveIcon,
  Chat,
  DefaultIcon,
  Icon,
  NotificationIcon,
  NotificationIconEnable,
  UpdateIcon,
} from '../../assets/images';
import ChatIcon from '../../assets/images/icons/ChatIcon';
import UserIcon from '../../assets/images/icons/UserIcon';
import {detectKeyboardActive} from '../../utils/functions/functions';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {width} from '../../constants/measurements';
// import NotificationIcon from '../../assets/images/icons/NotificationIcon';

const Tab = createBottomTabNavigator();

const BottomStack = () => {
  const {theme, changeTheme, currentTheme} = useTheme();
  const isKeyboardVisible = detectKeyboardActive();

  const tabBarStyle = useMemo(
    () => ({
      backgroundColor: theme.BACKGROUND,
      borderTopColor: theme.BACKGROUND,
      borderTopWidth: 1,
      height: isKeyboardVisible ? 0 : width * 0.23,
      width: '100%',
    }),
    [currentTheme, isKeyboardVisible],
  );

  return (
    <Tab.Navigator
      initialRouteName={authStackEnum.HOME}
      screenOptions={{
        headerShown: false,
        tabBarShowLabel: false,
        tabBarHideOnKeyboard: isKeyboardVisible,
        tabBarStyle,
        tabBarIconStyle: {
          justifyContent: 'space-between',
        },
      }}>
      <Tab.Screen
        name={StacKEnum.HOMESTACK}
        component={HomeStack}
        options={{
          tabBarIcon: ({focused}) => {
            return focused ? <ChatIcon /> : <ChatIcon stroke={'#ADB0B0'} />;
          },
        }}
      />
      <Tab.Screen
        name={StacKEnum.CONTACTS}
        component={ContactStack}
        options={{
          tabBarIcon: ({focused}) => {
            return focused ? (
              <UserIcon stroke={'#0293D2'} />
            ) : (
              <UserIcon
                width={width * 0.066}
                height={width * 0.066}
                stroke="#ADB0B0"
              />
            );
          },
        }}
      />

      <Tab.Screen
        name={StacKEnum.SETTINGSSTACK}
        component={SettingsStack}
        options={{
          tabBarIcon: ({focused}) => {
            return focused ? <ActiveIcon /> : <DefaultIcon />;
          },
        }}
      />
      {/* <Tab.Screen
        name={authStackEnum.UPDATES}
        component={LazyUpdatesScreen}
        options={{
          tabBarIcon: ({focused}) => {
            return focused ? <NotificationIcon /> : <NotificationIconEnable />;

            // return focused ? <UpdateIcon /> : <Icon />;
          },
        }}
      /> */}
    </Tab.Navigator>
  );
};
const Stack = createStackNavigator();
const ContactStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={authStackEnum.CONTACTS}
        component={LazyContactsScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.ADDCONTACT}
        component={LazyAddContactScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
    </Stack.Navigator>
  );
};
const SettingsStack = () => {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name={authStackEnum.SETTINGS}
        component={LazySettingsScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.PROFILE}
        component={LazyProfileScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.DASHBOARD}
        component={LazyDashboardScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.FORGOTPASSWORD}
        component={LazyForgotPasswordScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.OTPSCREEN}
        component={LazyOtpScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
      <Stack.Screen
        name={authStackEnum.RESETPASSWRD}
        component={LazyResetPasswrdScreen}
        options={{headerShown: false, gestureEnabled: false}}
      />
    </Stack.Navigator>
  );
};

export default BottomStack;

const styles = StyleSheet.create({});
