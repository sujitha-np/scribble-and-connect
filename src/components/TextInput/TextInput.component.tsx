import {
  KeyboardTypeOptions,
  StyleProp,
  StyleSheet,
  Text,
  TextInput,
  TextStyle,
  TouchableOpacity,
  View,
  ViewStyle,
} from 'react-native';
import React, {useState} from 'react';
import {width} from '../../constants/measurements';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {C} from '../../constants';
import {Eye, EyeOpen} from '../../assets/images';
import {SvgProps} from 'react-native-svg';

interface CustomTextInputProps {
  SecureTextEntry?: boolean;
  value?: string;
  onChangeText: (value: string) => void;
  containerStyle?: StyleProp<ViewStyle>;
  inputStyle?: StyleProp<TextStyle>;
  placeholder?: string;
  icon?: any;
  error?: string;
  maxLength?: number;
  keyboard?: KeyboardTypeOptions | undefined;
  placeholderTextColor?: string;
  onPressIcon?: any;
  onPress?: any;
  count?: number;
  focus?: (item: boolean | undefined) => void | null;
  // onBlur?: () => void;
  errorStyle?: TextStyle;
  editable?: boolean | undefined;
  svg?: SvgProps | any;
  multiline?: boolean;
  numberOfLines?: number;
}

const InputField = (props: CustomTextInputProps) => {
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = InputFieldstyles(theme);
  const [open, setOpen] = useState(true);
  const [focused, setFocused] = useState(false);

  return (
    <>
      <View
        style={[
          styles.container,
          props.containerStyle,

          props.error ? styles.error : null,
        ]}>
        <TouchableOpacity onPress={props.onPressIcon}>
          {props.icon && props.icon}
        </TouchableOpacity>
        <TextInput
          editable={props.editable ? false : true}
          onChangeText={(value: string) => props.onChangeText(value)}
          value={props.value}
          keyboardType={props.keyboard}
          maxLength={props.maxLength}
          style={[styles.inputStyle, props.inputStyle]}
          placeholder={props.placeholder}
          placeholderTextColor={
            props.placeholderTextColor || theme.PLACEHOLDER_TEXT
          }
          secureTextEntry={props.SecureTextEntry ? open : false}
          onFocus={() => {
            setFocused(true);
            props.focus && props.focus(true);
          }}
          onBlur={() => {
            setFocused(false);
            props.focus && props.focus(false);
          }}
          multiline={props.multiline}
          numberOfLines={props.numberOfLines}
        />
        {props.SecureTextEntry ? (
          <TouchableOpacity
            onPress={() => {
              setOpen(!open);
            }}
            style={{
              alignSelf: 'center',
              alignItems: 'flex-start',
              paddingRight: width * 0.01,
            }}
            hitSlop={{top: 10, bottom: 20, left: 10, right: 20}}>
            {open ? <Eye /> : <EyeOpen width={width * 0.05} />}
          </TouchableOpacity>
        ) : null}

        {props.count ? (
          <View
            style={{
              alignSelf: 'center',
              paddingRight: width * 0.05,
              position: 'absolute',
              right: 0,
            }}>
            <Text style={styles.count}>{props.count}</Text>
          </View>
        ) : null}
        {props.svg && (
          <TouchableOpacity onPress={props.onPress}>
            {props.svg}
          </TouchableOpacity>
        )}
      </View>
      {props.error && (
        <Text style={[props.errorStyle ? props.errorStyle : styles.errorText]}>
          {props.error}
        </Text>
      )}
    </>
  );
};

export default InputField;

export const InputFieldstyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 16,
      height: width * 0.12,
      marginTop: 10,
      width: width * 0.82,
      backgroundColor: theme.ASH,
      paddingHorizontal: 15,
    },
    inputStyle: {
      color: theme.PLACEHOLDER_TEXT,
      width: '89%',
      fontFamily: C.font.Regular,
      justifyContent: 'center',
      fontWeight: '400',
      fontSize: 14,
      padding: 0,
      paddingHorizontal: 11,
    },
    count: {
      fontFamily: C.font.Regular,
      justifyContent: 'center',
      fontWeight: '400',
      fontSize: 14,
      color: theme.PLACEHOLDER_TEXT,
      // paddingRight: width * 0.,
    },
    error: {
      borderColor: '#ff3333',
      borderWidth: 0.5,
    },
    errorText: {
      fontFamily: C.font.Regular,
      fontSize: 12,
      marginLeft: 8,
      marginTop: 2,
      color: '#ff3333',
    },
  });
