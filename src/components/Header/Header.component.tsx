import {
  Platform,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import MenuIcon from '../../assets/images/icons/MenuIcon';
import {Add, Arrow, WhiteArrow, Plus} from '../../assets/images';
import {width} from '../../constants/measurements';
import {C} from '../../constants';
import {chatList} from '../../redux/slices/chatList.slice';
import {useDispatch} from 'react-redux';
import {goBack, navigate, navigateBack} from '../../utils/navigation';
// import {chatList} from '../../redux/slices/chatList.slice';
interface Props {
  headerText?: string;
  onCliclickMenu?: (value: boolean) => void;
  onClick?: () => void;
  container?: ViewStyle;
  arrow?: any;
  headerTextStyle?: TextStyle;
}
const Header = (props: Props) => {
  const dispatch = useDispatch();
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = Headerstyles(theme);
  const [isActive, setIsActive] = useState(false);

  useEffect(() => {
    // Some TS setups infer a payload is required; pass empty object to satisfy typing if needed
    dispatch(chatList.actions.featchBuisnessProfile({} as any));
    dispatch(chatList.actions.featchBuisnessProfileDetails({} as any));
  }, []);

  const handlePress = () => {
    props.onCliclickMenu && props.onCliclickMenu(!isActive);
    setIsActive(false);
  };
  return (
    <View
      style={[
        styles.container,
        props.container,
        {marginTop: Platform.OS === 'ios' ? width * 0.038 : width * 0.09},
      ]}>
      {props.arrow && (
        <TouchableOpacity
          style={{}}
          onPress={() => {
            goBack();
          }}>
          <Arrow stroke={currentTheme === 'dark' ? '#fff' : '#303535'} />
        </TouchableOpacity>
      )}
      <View>
        {props.onCliclickMenu && (
          <TouchableOpacity style={{padding: 10}} onPress={handlePress}>
            <MenuIcon stroke={currentTheme === 'dark' ? '#fff' : '#303535'} />
          </TouchableOpacity>
        )}
      </View>
      {props.headerText && (
        <Text style={[styles.headerTextStyle, props.headerTextStyle]}>
          {props.headerText}
        </Text>
      )}

      <View>
        {props.onClick && (
          <TouchableOpacity onPress={props.onClick} style={{padding: 6}}>
            <View
              style={{
                backgroundColor: theme.BUTTON_COLOR,
                width: width * 0.078,
                height: width * 0.076,
                borderRadius: 8,
                alignItems: 'center',
                justifyContent: 'center',
              }}>
              <Plus color={theme.WHITE} />
            </View>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export default Header;

export const Headerstyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingVertical: width * 0.02,
      paddingHorizontal: width * 0.01,

      alignItems: 'center',
      alignContent: 'center',
      width: width * 0.89,
      alignSelf: 'center',
    },
    headerTextStyle: {
      color: theme.TEXTCOLOR,
      fontFamily: C.font.SemiBold,
      justifyContent: 'center',
      fontWeight: '600',
      fontSize: 18,
      letterSpacing: 1,
      textAlign: 'center',
    },
  });
