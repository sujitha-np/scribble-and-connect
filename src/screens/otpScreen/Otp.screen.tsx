import {ScrollView, StyleSheet, Text, View} from 'react-native';
import React, {useState} from 'react';
import Header from '../../components/Header/Header.component';
import {useNavigation, useRoute} from '@react-navigation/native';
import {otpScreenStyles} from './style';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import OtpInputs from 'react-native-otp-inputs';
import Button from '../../components/Button/Button.component';
import {useDispatch, useSelector} from 'react-redux';
import {authSlice} from '../../redux/slices/auth.slice';
import {RootState} from '../../redux/store/rootReducer';
import {authStackEnum} from '../../enums/route.enums';
import {navigate} from '../../utils/navigation';

const OtpScreen = () => {
  const dispatch = useDispatch();
  const user = useSelector((state: RootState) => state.authSlice.user);
  const {theme, changeTheme, currentTheme} = useTheme();
  const style = otpScreenStyles(theme);
  const [otp, setOtp] = useState('');

  const [optError, setOtpError] = useState('');
  const validateOtp = async () => {
    if (otp.length < 6) {
      setOtpError('Please enter valid OTP');
      return false;
    }
    let payload = {
      email: user?.email,
      otp: otp,
    };
    // navigate(authStackEnum.RESETPASSWRD);
    dispatch(authSlice.actions.verifyOtp(payload));
    setOtpError('');
    return true;
  };
  const color = optError ? theme.PRIMARY_COLOR : theme.BUTTON_COLOR1;
  return (
    <View style={style.container}>
      <Header container={style.header} headerText="OTP Verification" />

      <ScrollView contentContainerStyle={style.mainWrap}>
        <Text style={style.subTitle}>
          Please enter OTP to proceed with your verification
        </Text>
        <OtpInputs
          autofillFromClipboard
          numberOfInputs={6}
          style={style.content}
          inputContainerStyles={style.box}
          inputStyles={[style.text, {color: color}]}
          focusStyles={[style.focus, {borderColor: color}]}
          handleChange={(value: string) => setOtp(value)}
        />
        {optError && (
          <View style={style.content}>
            <Text style={style.errorStyle}>{optError}</Text>
          </View>
        )}
        <View style={style.btnCont}>
          <Button
            container={style.containerStyle}
            onPress={validateOtp}
            ButtonText={'Send'}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default OtpScreen;

const styles = StyleSheet.create({});
