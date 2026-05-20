// import {Image, StyleSheet, Text, View} from 'react-native';
// import React, {useEffect, useState} from 'react';
// import {useTheme} from '../../hooks/DarkMode/Dartheme';
// import Header from '../../components/Header/Header.component';
// import {ScrollView} from 'react-native-gesture-handler';
// import {useNavigation, useRoute} from '@react-navigation/native';
// import Profile from '../../components/Profile/Profile.component';
// import {useDispatch, useSelector} from 'react-redux';
// import {RootState} from '../../redux/store/rootReducer';
// import {width} from '../../constants/measurements';
// import InputField from '../../components/TextInput/TextInput.component';
// import {EmailIcon, User} from '../../assets/images';
// import AvatarIcon from '../../assets/images/icons/Avatar';
// import {profilesScreenStyles} from './style';
// import Button from '../../components/Button/Button.component';
// import { chat } from '../../redux/slices/chat.slice';

// const Profilescreens = () => {
//   const dispatch = useDispatch()
//   const {screens, data} = useRoute().params;
//   const navigation = useNavigation();
//   const {theme, changeTheme, currentTheme} = useTheme();
//   const styles = profilesScreenStyles(theme);
//   const buisnessProfile = useSelector(
//     (state: RootState) => state.chatList.buisnessProfile,
//   );
//   const user = useSelector((state: RootState) => state.authSlice.user);
//   const [name,setName] = useState(screens === 'chat' ? data?.name : user.name)
// console.log("key",data);

//   useEffect(() => {
//     // Hide tab bar when on this screen
//     const parentNavigation = navigation.getParent();
//     parentNavigation?.setOptions({tabBarStyle: {display: 'none'}});

//     return () => {
//       // Restore tab bar when leaving the screen
//       parentNavigation?.setOptions({
//         tabBarStyle: {
//           display: 'flex',
//           backgroundColor: theme.BACKGROUND,
//           borderColor: theme.BACKGROUND,
//         },
//       });
//     };
//   }, [navigation]);
//   const handleOnPress =()=>{
//     let payload ={
//       chatId:data?._id,
//       name:name
//     }
//     dispatch(chat.actions.profileUpdate(payload));

//   }

//   return (
//     <View style={styles.container}>
//       <Header container={styles.header} headerText="PROFILE" />

//       <ScrollView contentContainerStyle={styles.mainWrap}>
//         {screens === 'settings' && buisnessProfile.data && (
//           <Image
//             style={{
//               width: width * 0.21,
//               height: width * 0.21,
//               resizeMode: 'contain',
//               borderRadius: 100,
//             }}
//             source={{
//               uri: buisnessProfile?.data[0]?.profile_picture_url,
//             }}
//           />
//         )}
//         {screens === 'chat' && (
//           <View style={styles.client}>
//             <AvatarIcon width={width * 0.16} height={width * 0.16} />
//           </View>
//         )}
//         <Text style={styles.userName}>
//           {screens === 'chat' ? data?.name : user.clientName}
//         </Text>
//         <Text style={styles.number}>
//           {screens === 'chat' ? data?.phone_number : user.email}
//         </Text>
//         <View style={styles.profileContainer}>
//           <InputField
//             containerStyle={styles.containerStyle}
//             icon={<User />}
//             onChangeText={(text) => {setName(text)}}
//             value={name}
//             // placeholder={screens === 'chat' ? data?.name : user.name}
//             editable={screens === 'chat' ? false : true}
//           />
//           <InputField
//             containerStyle={styles.containerStyle}
//             icon={<EmailIcon />}
//             onChangeText={() => {}}
//             placeholder={
//               screens === 'chat' ? data?.phone_number : user.email
//             }
//             editable={true}
//           />
//         </View>
//         <View style={styles.btnContainer}>
//           <Button onPress={handleOnPress} ButtonText="Save" />
//         </View>
//       </ScrollView>
//     </View>
//   );
// };

// export default Profilescreens;

// const styles = StyleSheet.create({});

import {
  Image,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect, useState} from 'react';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import Header from '../../components/Header/Header.component';
import {ScrollView} from 'react-native-gesture-handler';
import {useNavigation, useRoute} from '@react-navigation/native';
import Profile from '../../components/Profile/Profile.component';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../redux/store/rootReducer';
import {width} from '../../constants/measurements';
import InputField from '../../components/TextInput/TextInput.component';
import {
  Arrow,
  Edit,
  EmailIcon,
  Phone,
  RightArrow,
  User,
  WhiteArrow,
} from '../../assets/images';
import AvatarIcon from '../../assets/images/icons/Avatar';
import {profilesScreenStyles} from './style';
import Button from '../../components/Button/Button.component';
import {chat} from '../../redux/slices/chat.slice';
import SelectDropdown from 'react-native-select-dropdown';
import {C} from '../../constants';
import {Dropdown} from 'react-native-element-dropdown';
import ProfileLabelDropdown from '../../components/Dropdown/Dropdown.component';
import MultiSelectDropdown from '../../components/Dropdown/MultiSelect.component';
import {canViewContactNumber, maskPhoneNumber} from '../../utils/permissions';

const Profilescreens = () => {
  const dispatch = useDispatch();
  const {screens, data} = useRoute().params;
  const navigation = useNavigation();
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = profilesScreenStyles(theme);
  const buisnessProfile = useSelector(
    (state: RootState) => state.chatList.buisnessProfile,
  );
  const profileLabel = useSelector((state: RootState) => state.chat.label);
  const clientUsers = useSelector((state: RootState) => state.chat.clientUsers);

  const user = useSelector((state: RootState) => state.authSlice.user);
  const canViewPhone = canViewContactNumber(user);

  const [name, setName] = useState(
    screens === 'chat' ? data?.name : user.clientName,
  );
  const buisnessProfileDetails = useSelector(
    (state: RootState) => state.chatList.buisnessProfileDetails,
  );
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

  const handleOnPress = () => {
    if (name !== data?.name) {
      let payload = {
        chatId: data?._id,
        name: name,
      };

      dispatch(chat.actions.profileUpdate(payload));
    } else {
      navigation.goBack();
    }
  };
  useEffect(() => {
    dispatch(chat.actions.profileLabel());
  }, []);

  const handleSelect = (selectedItem: {_id: any}) => {
    if (!selectedItem) return;
    const payload = {
      id: data?._id,
      labelId: selectedItem._id,
    };
    dispatch(chat.actions.profileLabelAddUpdate(payload));
  };

  const renderButton = (
    selectedItem: {
      icon:
        | string
        | number
        | boolean
        | React.ReactElement<any, string | React.JSXElementConstructor<any>>
        | Iterable<React.ReactNode>
        | React.ReactPortal
        | null
        | undefined;
      labelCategory: any;
    },
    isOpened: any,
  ) => (
    <View style={styles.dropdownButtonStyle}>
      <Text style={styles.dropdownButtonTxtStyle}>
        {selectedItem?.labelCategory ||
          data?.label?.labelCategory ||
          'Category'}
      </Text>
      {currentTheme === 'dark' ? (
        <WhiteArrow transform={[{rotate: isOpened ? '270deg' : '90deg'}]} />
      ) : (
        <RightArrow transform={[{rotate: isOpened ? '270deg' : '90deg'}]} />
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <Header
        arrow={true}
        container={styles.header}
        headerText="PROFILE"
        headerTextStyle={styles.headerText}
      />

      <ScrollView contentContainerStyle={styles.mainWrap}>
        {screens === 'settings' && buisnessProfile.data && (
          <Image
            style={{
              width: width * 0.21,
              height: width * 0.21,
              resizeMode: 'contain',
              borderRadius: 100,
            }}
            source={{
              uri: buisnessProfile?.data[0]?.profile_picture_url,
            }}
          />
        )}
        {screens === 'chat' && (
          <View style={styles.client}>
            <AvatarIcon width={width * 0.16} height={width * 0.16} />
          </View>
        )}
        <Text style={styles.userName}>
          {screens === 'chat' ? data?.name : user.clientName}
        </Text>
        <Text style={styles.number}>
          {screens === 'chat'
            ? canViewPhone
              ? data?.phone_number
              : maskPhoneNumber(data?.phone_number)
            : buisnessProfile?.data[0]?.about}
        </Text>

        <View style={styles.profileContainer}>
          <InputField
            containerStyle={styles.containerStyle}
            icon={<User />}
            onChangeText={text => {
              setName(text);
            }}
            value={name}
            editable={screens === 'chat' ? false : true}
            svg={
              screens === 'chat' && (
                <Edit width={width * 0.034} height={width * 0.034} />
              )
            }
          />
          {
            <InputField
              containerStyle={styles.containerStyle}
              icon={<EmailIcon />}
              onChangeText={() => {}}
              placeholder={
                screens === 'chat'
                  ? canViewPhone
                    ? data?.phone_number
                    : maskPhoneNumber(data?.phone_number)
                  : buisnessProfile?.data[0]?.email
              }
              editable={true}
            />
          }
          {screens === 'chat' && (
            <>
              <ProfileLabelDropdown
                handleSelect={handleSelect}
                data={data}
                profileLabel={profileLabel}
                renderButton={renderButton}
              />
            </>
          )}
          {screens !== 'chat' && (
            <View style={styles.details}>
              <InputField
                containerStyle={styles.containerStyle}
                icon={<Phone />}
                onChangeText={() => {}}
                placeholder={buisnessProfileDetails?.display_phone_number}
                editable={true}
              />
              {/* <InputField
                containerStyle={styles.containerStyle}
                // icon={<EmailIcon />}
                onChangeText={() => {}}
                placeholder=
                  
                {`platform_type : ${buisnessProfileDetails?.platform_type}`}
                editable={true}
              /> */}
              <InputField
                containerStyle={styles.containerStyle}
                // icon={<EmailIcon />}
                onChangeText={() => {}}
                placeholder={`Quality rating  : ${buisnessProfileDetails?.quality_rating}`}
                editable={true}
              />
            </View>
          )}
        </View>
        {screens === 'chat' && (
          <View style={styles.btnContainer}>
            <Button onPress={handleOnPress} ButtonText="Save" />
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profilescreens;
