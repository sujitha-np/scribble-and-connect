import {StyleSheet} from 'react-native';
import {dgl, width} from '../../constants/measurements';
import {C} from '../../constants';
export const profilesScreenStyles = (colors: any) => {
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
    userName: {
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
      fontWeight: '500',
      fontSize: 16.6,
      paddingTop: width * 0.04,
    },
    number: {
      color: colors.GRAY_LIGHT,
      fontFamily: C.font.Regular,
      fontWeight: '400',
      fontSize: 13,
    },
    header: {
      marginTop: width * 0.1,
      justifyContent: 'flex-start',
    },
    headerText: {
      left: width * 0.264,
    },
    edit: {
      color: colors.BUTTON_COLOR,
      fontFamily: C.font.Regular,
      fontWeight: '400',
      fontSize: 13,
    },
    profileContainer: {
      paddingVertical: width * 0.06,
    },
    containerStyle: {
      marginVertical: width * 0.02,
      height: width * 0.133,
    },
    client: {
      backgroundColor: colors.GRAY_LIGHT,
      borderRadius: 100,
      width: width * 0.25,
      height: width * 0.25,
      alignItems: 'center',
      justifyContent: 'center',
    },

    btnContainer: {
      paddingVertical: 20,
    },

    dropdownButtonStyle: {
      width: width * 0.825,
      height: 50,
      backgroundColor: colors.CARD,
      borderRadius: 12,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    dropdownButtonTxtStyle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '500',
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Regular,
    },
    dropdownButtonArrowStyle: {
      fontSize: 28,
    },
    dropdownButtonIconStyle: {
      fontSize: 28,
      marginRight: 8,
    },
    dropdownMenuStyle: {
      backgroundColor: '#E9ECEF',
      borderRadius: 8,
    },
    dropdownItemStyle: {
      width: '100%',
      flexDirection: 'row',
      paddingHorizontal: 12,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 8,
    },
    dropdownItemTxtStyle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '500',
      color: '#151E26',
    },
    dropdownItemIconStyle: {
      fontSize: 28,
      marginRight: 8,
    },
    selectedTextStyle: {fontSize: 14, color: colors.TEXT_BLACK},
    item: {
      padding: 17,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
  });
};
