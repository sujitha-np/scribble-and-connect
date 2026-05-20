import React, { useState } from 'react';
import {EmailIcon} from '../../assets/images';
import {forgotPasswordScreenStyles} from './styles';
import {useDispatch, useSelector} from 'react-redux';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {authSlice} from '../../redux/slices/auth.slice';
import {RootState} from '../../redux/store/rootReducer';
import Header from '../../components/Header/Header.component';
import Button from '../../components/Button/Button.component';
import {ScrollView, StyleSheet, Text, View} from 'react-native';
import InputField from '../../components/TextInput/TextInput.component';

const ForgotPassword = () => {
  const dispatch = useDispatch();
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = forgotPasswordScreenStyles(theme);
  const user = useSelector((state: RootState) => state.authSlice.user);
const [ email,setEmail] = useState('')
  const handleSubmit = () => {
    let payload = {
      email: email,
    };
    dispatch(authSlice.actions.sendOtp(payload));
  };
  return (
    <View style={styles.container}>
      <Header container={styles.header} headerText="FORGOT PASSWORD" />

      <ScrollView contentContainerStyle={styles.mainWrap}>
        <Text style={styles.subTitle}>
          Enter your Email Address to receive a password reset OTP
        </Text>
        <View>
          <InputField
            containerStyle={styles.containerStyle}
            icon={<EmailIcon />}
            onChangeText={(text) => {setEmail(text)}}
            placeholder={user?.email || 'Enter email address'}
            editable={false}
            value={email}
          />
        </View>
        <View style={styles.btnCont}>
          <Button onPress={handleSubmit} ButtonText={'Send'} />
        </View>
      </ScrollView>
    </View>
  );
};

export default ForgotPassword;
