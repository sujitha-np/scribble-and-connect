import React from 'react';
import {Password} from '../../assets/images';
import {ScrollView, Text, View} from 'react-native';
import {forgotPasswordScreenStyles} from './styles';
import {useDispatch, useSelector} from 'react-redux';
import {Controller, useForm} from 'react-hook-form';
import {yupResolver} from '@hookform/resolvers/yup';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {RootState} from '../../redux/store/rootReducer';
import {authSlice} from '../../redux/slices/auth.slice';
import Header from '../../components/Header/Header.component';
import Button from '../../components/Button/Button.component';
import InputField from '../../components/TextInput/TextInput.component';
import {updatePasswordvalidatiopnSchema} from '../../utils/schemas/validationSchema';

const ResetPassword = () => {
  const dispatch = useDispatch();
  const {theme} = useTheme();
  const styles = forgotPasswordScreenStyles(theme);
  const user = useSelector((state: RootState) => state.authSlice.user);

  const {
    control,
    handleSubmit,
    formState: {errors},
  } = useForm({
    defaultValues: {
      new_password: '',
      confirm_new_password: '',
    },
    resolver: yupResolver(updatePasswordvalidatiopnSchema),
  });
  const onSubmit = (data: any) => {
    let payload = {
      confirmPassword: data?.confirm_new_password,
      password: data?.new_password,
      token: null,
      userId: user?.userId,
    };
    dispatch(authSlice.actions.resetPassword(payload));
  };
  return (
    <View style={styles.container}>
      <Header container={styles.header} headerText="RESET PASSWORD" />

      <ScrollView contentContainerStyle={styles.mainWrap}>
        <Text style={styles.subTitle}>
          Enter your credentials to access your account
        </Text>
        <View>
          <Controller
            name="new_password"
            control={control}
            render={({field: {onChange}}) => (
              <InputField
                containerStyle={styles.containerStyle}
                icon={<Password />}
                onChangeText={onChange}
                placeholder={'Enter New Password'}
                error={errors.new_password?.message}
              />
            )}
          />
          <Controller
            name="confirm_new_password"
            control={control}
            render={({field: {onChange}}) => (
              <InputField
                containerStyle={styles.containerStyle}
                icon={<Password />}
                onChangeText={onChange}
                placeholder={'Enter New Password'}
                error={errors.confirm_new_password?.message}
              />
            )}
          />
        </View>
        <View style={styles.btnCont}>
          <Button onPress={handleSubmit(onSubmit)} ButtonText={'Send'} />
        </View>
      </ScrollView>
    </View>
  );
};

export default ResetPassword;
