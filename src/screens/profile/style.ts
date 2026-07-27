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
    leadCard: {
      width: width * 0.825,
      backgroundColor: colors.CARD || '#fff',
      borderRadius: 16,
      padding: 16,
      marginVertical: 12,
      borderWidth: 1,
      borderColor: 'rgba(0, 0, 0, 0.05)',
      alignSelf: 'center',
    },
    leadHeader: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.TEXT_BLACK,
      fontFamily: C.font.Medium,
    },
    leadEmptyText: {
      fontSize: 13,
      color: colors.GRAY_LIGHT,
      textAlign: 'center',
      marginVertical: 14,
      fontFamily: C.font.Regular,
    },
    leadButton: {
      backgroundColor: colors.BUTTON_COLOR || '#0056b3',
      borderRadius: 999,
      paddingVertical: 12,
      alignItems: 'center',
      justifyContent: 'center',
      flexDirection: 'row',
      marginTop: 8,
    },
    leadButtonText: {
      color: '#fff',
      fontSize: 14,
      fontWeight: 'bold',
      fontFamily: C.font.Medium,
    },
    leadStatusLabel: {
      fontSize: 13,
      color: colors.GRAY_LIGHT,
      fontFamily: C.font.Regular,
      marginRight: 8,
    },
    leadStatusBadge: {
      backgroundColor: 'rgba(33, 150, 243, 0.1)',
      borderRadius: 6,
      paddingHorizontal: 8,
      paddingVertical: 4,
    },
    leadStatusText: {
      color: '#2196f3',
      fontSize: 12,
      fontWeight: 'bold',
      fontFamily: C.font.Medium,
    },
    leadNotesText: {
      fontSize: 13,
      color: colors.GRAY_LIGHT,
      marginTop: 8,
      fontFamily: C.font.Regular,
    },
    actionBtn: {
      width: '100%',
      backgroundColor: colors.BACKGROUND,
      borderRadius: 12,
      borderWidth: 1,
      borderColor: 'rgba(0, 0, 0, 0.08)',
      paddingVertical: 12,
      paddingHorizontal: 16,
      flexDirection: 'row',
      alignItems: 'center',
      marginVertical: 4,
    },
    actionBtnText: {
      color: colors.TEXT_BLACK,
      fontSize: 14,
      fontWeight: '500',
      fontFamily: C.font.Medium,
    },
  });
};
