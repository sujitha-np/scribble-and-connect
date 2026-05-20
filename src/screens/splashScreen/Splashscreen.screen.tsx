import {C} from '../../constants';
import {View} from 'react-native';
import React, {useEffect} from 'react';
import {useSelector} from 'react-redux';
import {splashScreenStyles} from './style';
import FastImage from 'react-native-fast-image';
import {StacKEnum} from '../../enums/route.enums';
import {width} from '../../constants/measurements';
import {StackActions} from '@react-navigation/native';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {RootState} from '../../redux/store/rootReducer';

const Splashscreen = ({navigation}) => {
  const auth = useSelector((state: RootState) => state.authSlice.token);
  useEffect(() => {
    setTimeout(() => {
      if (auth) {
        navigation.dispatch(StackActions.replace(StacKEnum.BOTTOMSTACK));
      } else {
        navigation.dispatch(StackActions.replace(StacKEnum.AUTHSTACK));
      }
    }, 1000);
  }, []);
  const {theme} = useTheme();
  const styles = splashScreenStyles(theme);
  return (
    <View style={styles.container}>
      <View style={styles.mainWrap}>
        <FastImage
          source={C.images.login.logo}
          resizeMode="contain"
          style={{width: width * 0.6, height: 300, alignItems: 'center'}}
        />
      </View>
    </View>
  );
};

export default Splashscreen;
