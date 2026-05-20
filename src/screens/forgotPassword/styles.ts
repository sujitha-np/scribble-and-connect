import {StyleSheet} from 'react-native';
import {dgl, width} from '../../constants/measurements';
import {C} from '../../constants';
export const forgotPasswordScreenStyles = (colors: any) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    mainWrap: {
      flex: 1,
      width: '85%',
      alignSelf: 'center',
      alignItems: 'center',
      paddingTop: width * 0.036,
    },
    header: {
      marginTop: width * 0.17,
    },
    subTitle: {
      marginTop: width * 0.15,
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '600',
      fontSize: 16,
      textAlign: 'center',
    },
    containerStyle: {
      marginVertical: width * 0.02,
      height: width * 0.133,
      width: '100%',
    },
    btnCont: {
      marginTop: width * 0.05,
    },
  });
};
