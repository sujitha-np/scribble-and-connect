import React, {Suspense} from 'react';
import {View, ActivityIndicator} from 'react-native';
import {useTheme} from '../hooks/DarkMode/Dartheme';

export const withPageSuspense = (Component: any, PageFallBackUi: any) => {
  return (props: any) => {
    return (
      <Suspense fallback={<PageFallBackUi />}>
        <Component {...props} />
      </Suspense>
    );
  };
};

export const PageFallBackUi = () => {
  const {theme} = useTheme();
  return (
    <View
      style={{
        flex: 1,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: theme.BACKGROUND,
      }}>
      <ActivityIndicator size={'large'} color={'blue'} />
    </View>
  );
};
