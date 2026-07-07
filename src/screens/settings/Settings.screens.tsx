import {
  Alert,
  FlatList,
  Image,
  SafeAreaView,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useState} from 'react';
import Header from '../../components/Header/Header.component';
import {KeyboardAvoidingScrollView} from 'react-native-keyboard-avoiding-scroll-view';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../redux/store/rootReducer';
import {width} from '../../constants/measurements';
import {settingsScreenStyles} from './styles';
import {DashBoard, Password, Theme} from '../../assets/images';
import {navigate, resetNavigation} from '../../utils/navigation';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {authSlice} from '../../redux/slices/auth.slice';
import {chatList} from '../../redux/slices/chatList.slice';
import {Switch} from 'react-native-switch';
import Button from '../../components/Button/Button.component';
import {themeOptions} from '../../constants/filterOptions';

const Settings = () => {
  const dispatch = useDispatch();
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = settingsScreenStyles(theme);
  const buisnessProfile = useSelector(
    (state: RootState) => state.chatList.buisnessProfile,
  );
  // const [active, setActive] = useState(currentTheme === 'light' ? false : true);
  const user = useSelector((state: RootState) => state.authSlice.user);

  const handleOnClick = (title: string) => {
    if (title === 'Dashboard') {
      navigate(authStackEnum.DASHBOARD);
    } else if (title === 'Change Password') {
      navigate(authStackEnum.FORGOTPASSWORD);
    }
  };
  const Profile = ({svg, title}) => {
    return (
      <TouchableOpacity
        onPress={() => {
          handleOnClick(title);
        }}
        style={styles.profileItem}>
        {svg}
        <Text style={styles.title}>{title}</Text>
      </TouchableOpacity>
    );
  };
  const onClickLogout = async () => {
    try {
      await AsyncStorage.setItem('token', '');
      await AsyncStorage.setItem('tenantID', '');
    } catch (error) {
      console.error('Error clearing token:', error);
    }
    dispatch(authSlice.actions.setAuthToken(''));
    dispatch(authSlice.actions.setUser(null));
    dispatch(chatList.actions.setEmptyChatList({data: []}));
    resetNavigation({
      index: 0,
      routes: [{name: StacKEnum.AUTHSTACK}],
    });
  };
  const handleLogout = () => {
    Alert.alert('Logout!', 'Are you sure you want to logout?', [
      {
        text: 'Cancel',
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: 'Logout',
        onPress: () => {
          onClickLogout();
        },
      },
    ]);
  };
  const handleTheme = (value: string) => {
    changeTheme(
      value === 'Dark' ? 'dark' : value === 'Light' ? 'light' : 'system',
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <Header headerText="SETTINGS" />

      <KeyboardAvoidingScrollView style={styles.mainWrap}>
        <TouchableOpacity
          onPress={() => {
            navigate(authStackEnum.PROFILE, {screens: 'settings', data: ''});
          }}
          style={styles.profileCont}>
          {buisnessProfile.data && (
            <Image
              style={{
                width: width * 0.092,
                height: width * 0.092,
                resizeMode: 'contain',
                borderRadius: 100,
              }}
              source={{
                uri: buisnessProfile?.data[0]?.profile_picture_url,
              }}
            />
          )}
          <View style={styles.profile}>
            <Text style={styles.userName}>{user?.clientName}</Text>
            {buisnessProfile?.data[0]?.email && (
              <Text style={styles.number}>
                {buisnessProfile?.data[0]?.email}
              </Text>
            )}
          </View>
        </TouchableOpacity>
        <View style={styles.line} />
        <View style={styles.profileDetails}>
          <Profile
            svg={<DashBoard width={width * 0.052} height={width * 0.052} />}
            title={'Dashboard'}
          />
          <TouchableOpacity
            style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}>
            <Profile
              svg={<Theme width={width * 0.06} height={width * 0.06} />}
              title={'Theme'}
              // title={`${currentTheme === 'light' ? 'Dark' : 'Light'} mode`}
            />
          </TouchableOpacity>
          <View style={{padding: 0, flexDirection: 'row'}}>
            <FlatList
              data={themeOptions}
              horizontal
              keyExtractor={item => item.value}
              showsHorizontalScrollIndicator={false}
              renderItem={({item}) => {
                const isActive = currentTheme === item.value;
                return (
                  <TouchableOpacity
                    onPress={() => handleTheme(item.item)}
                    style={[
                      styles.theme,
                      {
                        backgroundColor: isActive
                          ? theme.BUTTON_COLOR
                          : theme.FLAS_WHITE,
                      },
                    ]}>
                    <Text
                      style={[
                        styles.themeText,
                        {
                          color: isActive ? theme.WHITE : theme.BTN_DARK_BLUE,
                        },
                      ]}>
                      {item.item}
                    </Text>
                  </TouchableOpacity>
                );
              }}
            />
            {/* {themeOptions.map(item => {
              console.warn("currentTheme",currentTheme);
              
              return (
                <TouchableOpacity onPress={()=>{handleTheme(item.item)}} style={[styles.theme,{backgroundColor: currentTheme === item.value ? theme.BUTTON_COLOR: theme.FLAS_WHITE}]}>
                  <Text style={[styles.themeText,{color: currentTheme === item.value ? theme.WHITE: theme.BTN_DARK_BLUE}]}>{item.item}</Text>
                </TouchableOpacity>
              );
            })} */}
            {/* <Switch
                value={active}
                onValueChange={value => {
                  handleTheme(value);
                  setActive(value);
                }}
                activeText={''}
                backgroundActive={theme.BUTTON_COLOR}
                circleInActiveColor={'#FFFFFF'}
                inActiveText={''}
                circleSize={20}
                circleBorderWidth={2}
                backgroundInactive={theme.FLAS_WHITE}
                circleBorderInactiveColor={'rgba(16, 24, 40, 0.06)'}
                circleBorderActiveColor={theme.BUTTON_COLOR}
                switchWidthMultiplier={1.6}
              /> */}
          </View>

          <Profile
            svg={<Password width={width * 0.06} height={width * 0.06} />}
            title={'Change Password'}
          />
        </View>
        <Button
          onPress={() => {
            handleLogout();
          }}
          container={styles.Btncontainer}
          ButtonText={'Logout'}
        />
      </KeyboardAvoidingScrollView>
    </SafeAreaView>
  );
};
export default Settings;
