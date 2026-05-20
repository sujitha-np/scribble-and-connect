// import {useDispatch, useSelector} from 'react-redux';
// import {Appearance, StyleSheet} from 'react-native';
// import appSlice from '../../redux/slices/app.slice';
// import {dark, light} from './theme';
// // import {RootState} from '../redux/store/root.reducer';
// import {useColorScheme} from 'react-native';

// export const useTheme = () => {
//   const dispatch = useDispatch();
//   const colorScheme = useColorScheme();
//   console.warn(",,,,,,,,colorScheme",colorScheme);

//   // let colorScheme = Appearance.getColorScheme();
//   const currentTheme = useSelector((State: any) => State.app.theme);
//   const changeTheme = (theme: String) => {
//     switch (theme) {
//       case 'light':
//         dispatch(appSlice.actions.setTheme('light'));
//         break;
//       case 'dark':
//         dispatch(appSlice.actions.setTheme('dark'));

//         break;
//     }
//   };

//   // const theme = StyleSheet.create({
//   //   backgroundColor: {
//   //     backgroundColor: currentTheme === 'dark' ? 'red' : '#fff',
//   //     // ash:'rgba(244, 244, 244, 0.80)'
//   //   },
//   // });
//   const theme = currentTheme === 'dark' ? dark : light;

//   return {changeTheme, theme, currentTheme};
// };

import {useDispatch, useSelector} from 'react-redux';
import {useColorScheme} from 'react-native';
import appSlice, {setTheme, Theme} from '../../redux/slices/app.slice';
import {dark, light} from './theme';

export const useTheme = () => {
  const dispatch = useDispatch();
  const systemColorScheme = useColorScheme(); // 'light' | 'dark'
  const userTheme: Theme = useSelector((state: any) => state.app.theme);

  // Effective theme to be applied
  const effectiveTheme = userTheme === 'system' ? systemColorScheme : userTheme;
  const theme = effectiveTheme === 'dark' ? dark : light;

  const changeTheme = (theme: Theme) => {
    // dispatch(setTheme(theme));
    dispatch(appSlice.actions.setTheme(theme));
  };

  return {changeTheme, theme, currentTheme: effectiveTheme, userTheme};
};
