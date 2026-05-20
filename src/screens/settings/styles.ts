import {StyleSheet} from 'react-native';
import {dgl, width} from '../../constants/measurements';
import {C} from '../../constants';
export const settingsScreenStyles = (colors: any) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.BACKGROUND,
    },
    mainWrap: {
      flex: 1,
      width: '85%',
      alignSelf: 'center',
    },
    profileCont: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: width * 0.08,
    },
    userName: {
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '500',
      fontSize: 16,
    },
    number: {
      color: colors.GRAY_LIGHT,
      fontFamily: C.font.Regular,
      fontWeight: '400',
      fontSize: 12,
    },
    profile: {
      paddingHorizontal: width * 0.03,
    },
    profileItem: {flexDirection: 'row', paddingVertical: width * 0.045},
    title: {
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '500',
      fontSize: 15,
      paddingLeft: width * 0.04,
    },
    profileDetails: {
      paddingTop: width * 0.05,
    },
    line: {
      borderWidth: 0.2,
      borderColor: colors.TEXT_COLOR,
      opacity: 0.1,
      marginTop: width * 0.08,
    },
    logout: {
      color: colors.RED,
      fontFamily: C.font.Medium,
      fontWeight: '500',
      fontSize: 15,
      paddingTop: width * 0.05,
    },
    Btncontainer: {
      width: width * 0.3,
      borderRadius: 15,
      padding: width * 0.0267,
    },
    theme:{
      marginHorizontal:7,
      padding:10,
      borderRadius:10
 

    },
    themeText:{
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '500',
      fontSize: 15,
      paddingHorizontal:width*0.02

    }
  });
};
