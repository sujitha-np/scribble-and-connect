import {PageFallBackUi, withPageSuspense} from '../utils/lazyPage';
import React from 'react';
import {lazy} from 'react';

const LazySplashScreen = withPageSuspense(
  lazy(() => import('../screens/splashScreen/Splashscreen.screen')),
  PageFallBackUi,
);

const LazyLoginScreen = withPageSuspense(
  React.lazy(() => import('../screens/login/Login.screen')),
  PageFallBackUi,
);
const LazyHomeScreen = withPageSuspense(
  React.lazy(() => import('../screens/homeScreen/Home.screen')),
  PageFallBackUi,
);
const LazyChatScreen = withPageSuspense(
  React.lazy(() => import('../screens/chat/Chat.screen')),
  PageFallBackUi,
);
const LazyVideoScreen = withPageSuspense(
  React.lazy(() => import('../screens/chat/VideoScreen')),
  PageFallBackUi,
);
const LazyContactsScreen = withPageSuspense(
  React.lazy(() => import('../screens/contacts/Contacts.screen')),
  PageFallBackUi,
);
const LazyUpdatesScreen = withPageSuspense(
  React.lazy(() => import('../screens/updates/Updates.screen')),
  PageFallBackUi,
);
const LazySettingsScreen = withPageSuspense(
  React.lazy(() => import('../screens/settings/Settings.screens')),
  PageFallBackUi,
);
const LazyProfileScreen = withPageSuspense(
  React.lazy(() => import('../screens/profile/Profile.screen')),
  PageFallBackUi,
);
const LazyTemplateScreen = withPageSuspense(
  React.lazy(() => import('../screens/chat/Template.screen')),
  PageFallBackUi,
);
const LazyQuckMessagesScreen = withPageSuspense(
  React.lazy(() => import('../screens/chat/QuickMessages.screen')),
  PageFallBackUi,
);
const LazyAddContactScreen = withPageSuspense(
  React.lazy(() => import('../screens/addContact/AddContact.screen')),
  PageFallBackUi,
);
const LazyDashboardScreen = withPageSuspense(
  React.lazy(() => import('../screens/dashboard/DashBoard.screen')),
  PageFallBackUi,
);
const LazyForgotPasswordScreen = withPageSuspense(
  React.lazy(() => import('../screens/forgotPassword/ForgotPassword.screen')),
  PageFallBackUi,
);
const LazyOtpScreen = withPageSuspense(
  React.lazy(() => import('../screens/otpScreen/Otp.screen')),
  PageFallBackUi,
);
const LazyResetPasswrdScreen = withPageSuspense(
  React.lazy(() => import('../screens/forgotPassword/ResetPassword.screen')),
  PageFallBackUi,
);

export {
  LazyLoginScreen,
  LazyHomeScreen,
  LazyContactsScreen,
  LazyUpdatesScreen,
  LazySettingsScreen,
  LazyChatScreen,
  LazyVideoScreen,
  LazyTemplateScreen,
  LazyAddContactScreen,
  LazyProfileScreen,
  LazyDashboardScreen,
  LazyForgotPasswordScreen,
  LazyOtpScreen,
  LazyResetPasswrdScreen,
  LazySplashScreen,
  LazyQuckMessagesScreen,
};
