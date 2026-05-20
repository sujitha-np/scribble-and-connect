import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import React from 'react';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {width} from '../../constants/measurements';
import {C} from '../../constants';
import {RootState} from '../../redux/store/rootReducer';
import {useSelector} from 'react-redux';
interface ButtonProps {
  ButtonText: string;
  container?: ViewStyle;
  onPress?: () => void;
}
const LoaderIndicator = () => {
  return <ActivityIndicator color={'#fff'} size={'small'} />;
};
const Button = (props: ButtonProps) => {
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = Buttonstyles(theme);
  const {loading} = useSelector((state: RootState) => state.loader);

  return (
    <View>
      <TouchableOpacity
        onPress={props.onPress}
        style={[styles.container, props.container]}>
        {loading ? (
          <LoaderIndicator />
        ) : (
          <Text style={[styles.buttonLabel]}>{props.ButtonText}</Text>
        )}
      </TouchableOpacity>
    </View>
  );
};

export default Button;

const Buttonstyles = (theme: any) =>
  StyleSheet.create({
    container: {
      width: width * 0.82,
      borderRadius: 24,
      padding: width * 0.0367,
      backgroundColor: theme.BUTTON_COLOR,
      alignItems: 'center',
      justifyContent: 'center',
    },
    buttonLabel: {
      alignSelf: 'center',
      padding: 0,
      fontFamily: C.font.Regular,
      color: theme.WHITE,
      textAlign: 'center',
      fontWeight: '700',
      fontSize: 16,
    },
  });
