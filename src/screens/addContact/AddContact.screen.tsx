import {
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {addContactScreenStyles} from './styles';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import Header from '../../components/Header/Header.component';
import InputField from '../../components/TextInput/TextInput.component';
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import {addContactValidationSchema} from '../../utils/schemas/validationSchema';
import {EmailIcon, Phone, User} from '../../assets/images';
import Button from '../../components/Button/Button.component';
import {KeyboardAvoidingScrollView} from 'react-native-keyboard-avoiding-scroll-view';
import {useDispatch} from 'react-redux';
import {chatList} from '../../redux/slices/chatList.slice';
import {CountryPicker} from 'react-native-country-codes-picker';
import {
  validateEmail,
  validatePhoneNumber,
} from '../../utils/functions/functions';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
import {useNavigation, useRoute} from '@react-navigation/native';
import {width} from '../../constants/measurements';
interface emailValidation {
  isValid: boolean;
  error?: string | undefined;
}

const AddContact = () => {
  const route: any = useRoute();
  const {key, mode} = (route?.params || {}) as any;
  const isNewChat = mode === 'newChat';
  const navigation = useNavigation();
  const dispatch = useDispatch();
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = addContactScreenStyles(theme);
  const [email, setEmail] = useState('');
  const [newChatPhone, setNewChatPhone] = useState('');
  const [show, setShow] = useState(false);
  let flg = {
    dial_code: '+91',
    flag: '🇮🇳',
    code: 'IN',
  };
  const [country, setCountry] = useState(flg);

  const [emailError, setEmailError] = useState<emailValidation>({
    isValid: true,
    error: '',
  });
  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: {
      firstName: '',
      lastName: '',
      phone_number: '',
    },
    resolver: yupResolver(addContactValidationSchema),
  });
  const onSubmit = (data: any) => {
    if (email.length) {
      const emailValidation = validateEmail(email);

      setEmailError(emailValidation);
      if (!emailValidation.isValid) {
        return;
      }
    }

    const isValidPhoneNumber = validatePhoneNumber(
      data?.phone_number,
      country?.code,
    );

    if (isValidPhoneNumber) {
      // Handle a valid phone number..
      let payload = {
        firstname: data.firstName,
        lastname: data.lastName,
        phoneNumber: country.dial_code.slice(1) + data.phone_number,
        email: email,
      };
      dispatch(chatList.actions.addContact({payload, screen: key}));
    } else {
      // Handle an invalid phone number.
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: 'Please enter valid phone number',
      });
    }
  };
  const onNewChatAdd = () => {
    const isValidPhoneNumber = validatePhoneNumber(newChatPhone, country?.code);

    if (isValidPhoneNumber) {
      const payload = {
        phoneNumber: country.dial_code.slice(1) + newChatPhone,
      };

      dispatch(chatList.actions.fetchNewChat(payload));
      // dispatch(chatList.actions.addContact({payload, screen: key}));
    } else {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: 'Please enter valid phone number',
      });
    }
  };
  useEffect(() => {
    // Hide tab bar when on this screen
    const parentNavigation = navigation.getParent();
    parentNavigation?.setOptions({tabBarStyle: {display: 'none'}});

    return () => {
      // Restore tab bar when leaving the screen
      parentNavigation?.setOptions({
        tabBarStyle: {
          display: 'flex',
          backgroundColor: theme.BACKGROUND,
          borderColor: theme.BACKGROUND,
        },
      });
    };
  }, [navigation]);
  useEffect(() => {
    if (email === '') {
      setEmailError({
        isValid: true,
        error: '',
      });
    }
  }, [email]);
  return (
    <SafeAreaView style={styles.container}>
      <Header
        headerTextStyle={{paddingLeft: width * 0.15}}
        arrow={true}
        container={{justifyContent: 'flex-start', paddingHorizontal: 0}}
        headerText={isNewChat ? 'ADD NEW CHAT' : 'ADD CONTACT'}
      />
      <KeyboardAvoidingScrollView style={styles.mainWrap}>
        {isNewChat ? (
          <>
            <Text
              style={{
                color: theme.TEXTCOLOR,
                marginBottom: 8,
                fontWeight: '600',
              }}>
              Enter number and click on the add to start new chat
            </Text>
            <View>
              <TouchableOpacity
                onPress={() => setShow(true)}
                style={styles.flagCont}>
                <Text style={styles.flag}>{country?.flag}</Text>
              </TouchableOpacity>
              <InputField
                containerStyle={styles.containerStyle1}
                icon={<Phone />}
                onChangeText={setNewChatPhone}
                placeholder="Phone"
                keyboard={'numeric'}
              />
            </View>
            <View style={styles.btnCont}>
              <Button
                onPress={onNewChatAdd}
                container={{width: '100%'}}
                ButtonText={'Add'}
              />
            </View>
          </>
        ) : (
          <>
            <Controller
              name="firstName"
              control={control}
              render={({field: {onChange}}) => (
                <InputField
                  containerStyle={styles.containerStyle}
                  icon={<User />}
                  onChangeText={onChange}
                  placeholder="First name"
                  error={errors.firstName?.message}
                />
              )}
            />
            <Controller
              name="lastName"
              control={control}
              render={({field: {onChange}}) => (
                <InputField
                  containerStyle={styles.containerStyle}
                  icon={<User />}
                  onChangeText={onChange}
                  placeholder="Last name"
                  error={errors.lastName?.message}
                />
              )}
            />
            <View style={{}}>
              <TouchableOpacity
                onPress={() => setShow(true)}
                style={styles.flagCont}>
                <Text style={styles.flag}>{country?.flag}</Text>
              </TouchableOpacity>
              <Controller
                name="phone_number"
                control={control}
                render={({field: {onChange}}) => (
                  <InputField
                    containerStyle={styles.containerStyle1}
                    icon={<Phone />}
                    onChangeText={onChange}
                    placeholder="Phone"
                    error={errors.phone_number?.message}
                    errorStyle={styles.errorText}
                    keyboard={'numeric'}
                  />
                )}
              />
            </View>
            <View style={{}}>
              <InputField
                containerStyle={styles.containerStyle}
                value={email}
                icon={<EmailIcon />}
                onChangeText={setEmail}
                placeholder="Email"
                keyboard={'email-address'}
              />
              {email && !emailError?.isValid && (
                <Text style={styles.error}>{emailError.error}</Text>
              )}
            </View>

            <View style={styles.btnCont}>
              <Button
                onPress={handleSubmit(onSubmit)}
                container={{width: '100%'}}
                ButtonText={'Save'}
              />
            </View>
          </>
        )}
        <CountryPicker
          show={show}
          pickerButtonOnPress={item => {
            setCountry({
              dial_code: item?.dial_code,
              flag: item?.flag,
              code: item?.code,
            });
            setShow(false);
          }}
          lang={'en'}
          style={{
            modal: {
              height: 500,
              backgroundColor: theme.BACKGROUND,
            },
            flag: {
              color: theme.TEXTCOLOR,
            },
            countryName: {
              color: theme.TEXTCOLOR,
            },
            dialCode: {
              color: theme.TEXTCOLOR,
            },
            searchMessageText: {
              color: theme.TEXTCOLOR,
            },
            textInput: {
              borderRadius: 10,
              color: theme.TEXTCOLOR,
              backgroundColor: theme.CARD,
              paddingHorizontal: 20,
            },
            countryButtonStyles: {
              backgroundColor: theme.CARD,
            },
          }}
        />
      </KeyboardAvoidingScrollView>
    </SafeAreaView>
  );
};

export default AddContact;

const styles = StyleSheet.create({});
