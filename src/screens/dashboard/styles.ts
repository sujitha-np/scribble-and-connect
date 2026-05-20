import {StyleSheet} from 'react-native';
import {dgl, width} from '../../constants/measurements';
import {C} from '../../constants';

export const dashboardScreenStyles = (colors: any) => {
  return StyleSheet.create({
    container: {flex: 1, backgroundColor: colors.BACKGROUND},
    mainWrap: {
      flex: 1,
      width: '85%',
      alignSelf: 'center',
      paddingTop: width * 0.05,
    },
    userName: {
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '600',
      fontSize: 16,
      paddingTop: width * 0.015,
    },
    number: {
      color: colors.GRAY_LIGHT,
      fontFamily: C.font.Medium,
      fontWeight: '400',
      fontSize: 12.5,
    },
    dashboardItems: {
      alignContent: 'center',
      borderRadius: 10,
      paddingVertical: width * 0.05,
      paddingHorizontal: width * 0.04,
      borderWidth: 0.9,
      marginBottom: width * 0.03,
      borderColor: 'rgba(0, 0, 0, 0.04)',
      shadowColor: 'rgba(51, 51, 51, 0.12)',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.7,
      shadowRadius: 4.65,
      backgroundColor: colors.CARD,

      elevation: 10,
    },
  });
};
