import {StyleSheet} from 'react-native';
import {dgl, width} from '../../constants/measurements';
import {C} from '../../constants';
export const otpScreenStyles = (colors: any) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    mainWrap: {
      flex: 1,
      width: '90%',
      alignSelf: 'center',
      alignItems: 'center',
      paddingTop: width * 0.036,
    },
    header: {
      marginTop: width * 0.15,
    },
    text: {
      fontSize: dgl * 0.028,
      color: colors.BUTTON_LIGHT,
      fontFamily: C.font.SemiBold,
      textAlign: 'center',
      padding: 0,
      width: 50,
      marginTop: dgl * 0.01,
    },
    focus: {
      borderWidth: 1,
      borderColor: colors.BUTTON_COLOR,
      backgroundColor: colors.BUTTON_COLOR1,
    },
    content: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-around',
      marginBottom: dgl * 0.04,
    },
    box: {
      height: dgl * 0.088,
      borderRadius: 5,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1,
      marginLeft: 10,
      borderColor: colors.BUTTON_COLOR,
    },
    errorStyle: {
      color: '#DD5147',
      fontFamily: C.font.Medium,
      fontSize: 12,
      justifyContent: 'space-around',
    },
    subTitle: {
      marginTop: width * 0.18,
      paddingBottom: width * 0.05,
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '600',
      fontSize: 16,
      textAlign: 'center',
    },
    btnCont: {
      marginTop: width * 0.05,
    },
    containerStyle: {width: width * 0.89},
  });
};
