import {Image, StyleSheet, Text, TouchableOpacity, View, ViewStyle} from 'react-native';
import React from 'react';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {width} from '../../constants/measurements';
import {C} from '../../constants';
import AvatarIcon from '../../assets/images/icons/Avatar';
interface Props {
  text?: string;
  container?: ViewStyle;
}
const Profile = (props: Props) => {
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = InputFieldstyles(theme);
  return (
    <>
      <TouchableOpacity style={[styles.container, props.container]}>
        <AvatarIcon width={width * 0.06} height={width * 0.06} />
      </TouchableOpacity>
    </>
  );
};

export default Profile;

export const InputFieldstyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 100,
      height: width * 0.11,
      marginTop: 10,
      width: width * 0.11,
      backgroundColor: theme.PROFILE_BG,
      alignContent: 'center',
      justifyContent: 'center',

      //   paddingHorizontal: 15,
    },
    textStyle: {
      color: theme.BUTTON_COLOR,
      width: '90%',
      fontFamily: C.font.Regular,
      // justifyContent: 'center',
      fontWeight: '800',
      fontSize: 20,
      padding: 0,
      paddingHorizontal: 11,
      textAlign: 'center',
    },
  });
