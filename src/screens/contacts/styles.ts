import {StyleSheet} from 'react-native';
import {dgl, width} from '../../constants/measurements';
import {C} from '../../constants';

export const contactScreenStyles = (colors: any) => {
  return StyleSheet.create({
    container: {flex: 1, backgroundColor: colors.BACKGROUND},
    mainWrap: {
      flex: 1,
      width: '85%',
      alignSelf: 'center',
    },
    chatConatiner: {
      flexDirection: 'row',
      alignItems: 'center',
      alignContent: 'center',
      marginBottom: width * 0.03,
    },
    userDetails: {
      paddingLeft: width * 0.03,
      paddingTop: 10,
      flex: 1,
      marginRight: width * 0.02,
    },
    userName: {
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '600',
      fontSize: 14.7,
      flexShrink: 1,
    },
    number: {
      color: colors.GRAY_LIGHT,
      fontFamily: C.font.Regular,
      fontWeight: '400',
      fontSize: 11,
    },
    count: {
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '600',
      fontSize: 14.7,
    },
    emptyText: {
      fontFamily: C.font.Medium,
      fontSize: 12,
      color: colors.GRAY_DARK,
      marginTop: '25%',
      textAlign: 'center',
      marginBottom: '25%',
    },
    searchBar: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    containerStyle: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 10,
      height: width * 0.12,
      marginTop: 10,
      width: width * 0.86,
      borderWidth: 1,
      backgroundColor: colors.CARD,
      borderColor: 'rgba(0, 0, 0, 0.02)',
      shadowColor: 'rgba(0, 0, 0, 0.03)',
      shadowOffset: {
        width: 0,
        height: 4,
      },
      shadowOpacity: 0.7,
      shadowRadius: 4.65,

      elevation: 8,
      alignSelf: 'center',
      marginBottom: 10,
    },
  });
};
