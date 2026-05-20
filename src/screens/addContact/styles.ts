import {StyleSheet} from 'react-native';
import {width} from '../../constants/measurements';
import {C} from '../../constants';

export const addContactScreenStyles = (colors: any) => {
  return StyleSheet.create({
    container: {flex: 1, backgroundColor: colors.BACKGROUND},
    mainWrap: {
      width: '87%',
      alignSelf: 'center',
      paddingTop: width * 0.055,
    },
    containerStyle: {
      width: '100%',
      marginBottom: width * 0.018,
      height: width * 0.131,
    },
    btnCont: {
      marginTop: width * 0.1,
    },
    flagCont: {
      width: '14%',
      marginBottom: width * 0.018,
      height: width * 0.13,
      borderRadius: 10,
      marginTop: 10,
      alignItems: 'center',
      justifyContent: 'center',
      position: 'absolute',
      left: 0,
      backgroundColor: colors.ASH,
    },
    containerStyle1: {
      width: '83%',
      marginBottom: width * 0.018,
      height: width * 0.131,
      marginLeft: width * 0.144,
    },
    flag: {},
    errorText: {
      fontSize: 12,
      marginTop: 2,
      color: '#ff3333',
      marginLeft: width * 0.145,
    },
    error: {
      color: 'red',
      fontFamily: C.font.Regular,
      fontSize: width * 0.0282,
      width: width * 0.73,
      paddingLeft: 3,
    },
  });
};
