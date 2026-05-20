import loginstyles from './styles';
import {C} from '../../constants';
import React, {useState} from 'react';
import {useDispatch} from 'react-redux';
import {
  Image,
  Text,
  View,
  TouchableWithoutFeedback,
  Keyboard,
} from 'react-native';
import {EmailIcon, Lock} from '../../assets/images';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {authSlice} from '../../redux/slices/auth.slice';
import Button from '../../components/Button/Button.component';
import InputField from '../../components/TextInput/TextInput.component';
import {validateEmail, validatePassword} from '../../utils/functions/functions';
// import Reactotron from 'reactotron-react-native';
import {Appconfig} from '../../config/config';
const Login = () => {
  const dispatch = useDispatch();
  const {theme} = useTheme();
  const styles = loginstyles(theme);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [passwordError, setPasswordError] = useState<string | undefined>('');

  const [emailError, setEmailError] = useState('');

  // Reactotron.log('Hello, Reactotron!');
  const handleOnPress = () => {
    const emailValidation = validateEmail(email);
    const passwordValidation = validatePassword(password);
    if (emailValidation.isValid && passwordValidation.isValid) {
      try {
        let payload = {
          email: email,
          password: password,
        };

        dispatch(authSlice.actions.login(payload));
      } catch (error) {}
    } else {
      setEmailError(emailValidation.error || '');
      setPasswordError(passwordValidation.error || '');
    }
  };
  return (
    <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
      <View style={[styles.container]}>
        <View>
          <View style={{alignSelf: 'center'}}>
            <Image
              source={C.images.login.logo}
              resizeMode="contain"
              style={{width: 260, height: 120, alignItems: 'center', marginBottom: 20}}
            />
          </View>
          <View>
            <InputField
              keyboard={'email-address'}
              value={email}
              onChangeText={text => setEmail(text)}
              icon={<EmailIcon />}
              placeholder="Enter Email"
              focus={() => {
                setEmailError('');
              }}
            />
            {emailError && <Text style={styles.error}>{emailError}</Text>}
          </View>
          <View>
            <InputField
              SecureTextEntry
              value={password}
              onChangeText={text => setPassword(text)}
              icon={<Lock />}
              placeholder="Enter Password"
              focus={() => {
                setPasswordError('');
              }}
            />
            {passwordError && <Text style={styles.error}>{passwordError}</Text>}
          </View>
          <View style={styles.btnContainer}>
            <Button onPress={handleOnPress} ButtonText="Login" />
          </View>
        </View>
      </View>
    </TouchableWithoutFeedback>
  );
};

export default Login;
