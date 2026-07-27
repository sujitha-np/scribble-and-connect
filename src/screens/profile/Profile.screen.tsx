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
  ScrollView,
  TextInput,
  Platform,
  Alert,
} from 'react-native';
import React, {useEffect, useRef, useState} from 'react';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import Header from '../../components/Header/Header.component';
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
import {chatList} from '../../redux/slices/chatList.slice';
import {request} from '../../services/requests/request';
import ModalStructure from '../homeScreen/Home.component';
import SelectDropdown from 'react-native-select-dropdown';
import {C} from '../../constants';
import {Dropdown} from 'react-native-element-dropdown';
import ProfileLabelDropdown from '../../components/Dropdown/Dropdown.component';
import MultiSelectDropdown from '../../components/Dropdown/MultiSelect.component';
import {canViewContactNumber, maskPhoneNumber} from '../../utils/permissions';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';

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
  const [isNameEditable, setIsNameEditable] = useState(false);
  const [notes, setNotes] = useState(data?.notes || '');
  const [activeTab, setActiveTab] = useState<'details' | 'reminders'>(
    'details',
  );

  // --- Reminders state ---
  const REMINDERS_KEY = `reminders_${data?._id || 'unknown'}`;
  const [reminders, setReminders] = useState<
    {id: string; text: string; time: string}[]
  >([]);
  const [reminderText, setReminderText] = useState('');
  const [reminderDate, setReminderDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [datePickerMode, setDatePickerMode] = useState<'date' | 'time'>('date');
  const buisnessProfileDetails = useSelector(
    (state: RootState) => state.chatList.buisnessProfileDetails,
  );

  const [lead, setLead] = useState<any>(null);
  const [leadStatus, setLeadStatus] = useState('New');
  const [leadNotes, setLeadNotes] = useState('');
  const [leadModalVisible, setLeadModalVisible] = useState(false);
  const leadStatuses = [
    'New',
    'Contacted',
    'Qualified',
    'Proposal Sent',
    'Won',
    'Lost',
  ];

  const [isBlocked, setIsBlocked] = useState(data?.isBlocked || false);
  const [assignedUsers, setAssignedUsers] = useState<any[]>(
    data?.assignedTo || [],
  );
  const [assignModalVisible, setAssignModalVisible] = useState(false);
  const [selectedUsers, setSelectedUsers] = useState<string[]>([]);
  const [removeUsers, setRemoveUsers] = useState<string[]>([]);

  useEffect(() => {
    if (screens === 'chat') {
      dispatch(chat.actions.fetchClientUsers({} as any));
    }
  }, [dispatch]);

  useEffect(() => {
    if (data?.assignedTo) {
      setSelectedUsers(data.assignedTo);
      setAssignedUsers(data.assignedTo);
    }
    if (data?.isBlocked !== undefined) {
      setIsBlocked(data.isBlocked);
    }
  }, [data]);

  const onToggleBlock = async () => {
    try {
      const nextBlockState = !isBlocked;
      await request.patch(`/backend/chats/block-unblock/${data._id}`, {
        isBlock: nextBlockState,
      });
      setIsBlocked(nextBlockState);
      dispatch(
        chatList.actions.updateChatBlockInfo({
          chatId: data._id,
          isBlocked: nextBlockState,
        }),
      );
    } catch (err) {
      console.log('Error toggling block status:', err);
    }
  };

  const onSaveAssignment = async () => {
    if (!data?._id) return;
    const payload = {
      chatId: data._id,
      userIdsToAssign: selectedUsers,
      userIdsToRemove: removeUsers,
    };
    try {
      await request.post('/backend/chats/assign', payload);
      setAssignedUsers(selectedUsers);
      dispatch(
        chatList.actions.updateChatAssignmentInfo({
          chatId: data._id,
          assignedTo: selectedUsers,
        }),
      );
      setAssignModalVisible(false);
    } catch (err) {
      console.log('Error saving assignment:', err);
    }
  };

  // ---- Reminder logic ----
  const loadReminders = async () => {
    try {
      const raw = await AsyncStorage.getItem(REMINDERS_KEY);
      if (raw) setReminders(JSON.parse(raw));
    } catch {}
  };

  const persistReminders = async (
    updated: {id: string; text: string; time: string}[],
  ) => {
    await AsyncStorage.setItem(REMINDERS_KEY, JSON.stringify(updated));
    setReminders(updated);
  };

  const addReminder = async () => {
    if (!reminderText.trim()) {
      Alert.alert('Error', 'Please enter a reminder message.');
      return;
    }
    if (reminderDate <= new Date()) {
      Alert.alert('Error', 'Please select a future date/time.');
      return;
    }
    const newReminder = {
      id: Date.now().toString(),
      text: reminderText.trim(),
      time: reminderDate.toISOString(),
      chatData: data,
    };
    const updated = [...reminders, newReminder];
    await persistReminders(updated);
    setReminderText('');
    setReminderDate(new Date());
  };

  const deleteReminder = async (id: string) => {
    const updated = reminders.filter(r => r.id !== id);
    await persistReminders(updated);
  };

  useEffect(() => {
    if (screens !== 'chat') return;
    loadReminders();
  }, [data?._id]);

  const formatDateTime = (iso: string) => {
    const d = new Date(iso);
    const datePart = d.toLocaleDateString('en-US', {
      month: '2-digit',
      day: '2-digit',
      year: 'numeric',
    });
    const timePart = d.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    });
    return `${datePart}  ${timePart}`;
  };

  const [groups, setGroups] = useState<any[]>([]);
  const [selectedGroupIds, setSelectedGroupIds] = useState<string[]>([]);
  const [originalGroupIds, setOriginalGroupIds] = useState<string[]>([]);
  const [groupsModalVisible, setGroupsModalVisible] = useState(false);
  const [savingGroups, setSavingGroups] = useState(false);

  const fetchGroups = async () => {
    if (screens === 'chat' && data?.phone_number) {
      try {
        const res = await request.get('/backend/groups');
        if (res.data?.status === 'success') {
          setGroups(res.data.data);
          const contactPhone = data.phone_number;
          const matched = res.data.data
            .filter((g: any) => g.contacts?.includes(contactPhone))
            .map((g: any) => g._id);
          setSelectedGroupIds(matched);
          setOriginalGroupIds(matched);
        }
      } catch (err) {
        console.log('Error fetching groups:', err);
      }
    }
  };

  useEffect(() => {
    fetchGroups();
  }, [data?._id]);

  const toggleGroupSelection = (groupId: string) => {
    setSelectedGroupIds(prev => {
      if (prev.includes(groupId)) {
        return prev.filter(id => id !== groupId);
      } else {
        return [...prev, groupId];
      }
    });
  };

  const onSaveGroups = async () => {
    const contactPhone = data?.phone_number;
    if (!contactPhone) return;
    setSavingGroups(true);
    try {
      const added = selectedGroupIds.filter(
        id => !originalGroupIds.includes(id),
      );
      const removed = originalGroupIds.filter(
        id => !selectedGroupIds.includes(id),
      );

      for (const groupId of added) {
        await request.put(`/backend/groups/add-contact/${groupId}`, {
          contacts: [contactPhone],
        });
      }
      for (const groupId of removed) {
        await request.put(`/backend/groups/remove-contact/${groupId}`, {
          contact: contactPhone,
        });
      }

      setGroupsModalVisible(false);
      await fetchGroups();
    } catch (err) {
      console.log('Error saving groups:', err);
    } finally {
      setSavingGroups(false);
    }
  };

  const fetchLeadDetails = async () => {
    if (screens === 'chat' && data?._id) {
      try {
        const res = await request.get(`/backend/leads?chatId=${data._id}`);
        if (res.data?.status === 'success' && res.data?.data?.length > 0) {
          setLead(res.data.data[0]);
        } else {
          setLead(null);
        }
      } catch (err) {
        console.log('Error fetching lead details:', err);
        setLead(null);
      }
    }
  };

  useEffect(() => {
    fetchLeadDetails();
  }, [data?._id]);

  const onSaveLead = async () => {
    if (!data?._id) return;
    const payload = {
      chatId: data._id,
      status: leadStatus,
      value: 0,
      notes: leadNotes,
    };
    try {
      if (lead?._id) {
        await request.patch(`/backend/leads/${lead._id}`, payload);
      } else {
        await request.post('/backend/leads', payload);
      }
      dispatch(
        chatList.actions.updateChatLeadInfo({
          chatId: data._id,
          leadInfo: {status: leadStatus, notes: leadNotes},
        }),
      );
      setLeadModalVisible(false);
      fetchLeadDetails();
    } catch (err) {
      console.log('Error saving lead details:', err);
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

  const handleSaveName = () => {
    if (name !== data?.name) {
      let payload = {
        chatId: data?._id,
        name: name,
      };
      dispatch(chat.actions.profileUpdate(payload));
    }
    setIsNameEditable(false);
  };

  const handleSaveNotes = async () => {
    if (notes.trim().length === 0 || !data?._id) return;
    try {
      await request.patch(`/backend/chats/${data._id}/notes`, {notes});
      setNotes('');
      Toast.show({
        type: ALERT_TYPE.SUCCESS,
        title: 'Note saved',
      });
    } catch (err) {
      console.log('Error saving notes:', err);
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Failed to save note',
      });
    }
  };
  useEffect(() => {
    dispatch(chat.actions.profileLabel({} as any));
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

        {/* Tab Bar — only shown in chat context */}
        {screens === 'chat' && (
          <View
            style={{
              flexDirection: 'row',
              width: '100%',
              borderBottomWidth: 1,
              borderBottomColor: 'rgba(0,0,0,0.1)',
              marginTop: 20,
              marginBottom: 4,
            }}>
            {(['details', 'reminders'] as const).map(tab => (
              <TouchableOpacity
                key={tab}
                onPress={() => setActiveTab(tab)}
                style={{
                  flex: 1,
                  paddingVertical: 12,
                  alignItems: 'center',
                  borderBottomWidth: 2.5,
                  borderBottomColor:
                    activeTab === tab
                      ? theme.BUTTON_COLOR || '#0056b3'
                      : 'transparent',
                }}>
                <Text
                  style={{
                    fontFamily: C.font.Medium,
                    fontWeight: '600',
                    fontSize: 14,
                    color:
                      activeTab === tab
                        ? theme.BUTTON_COLOR || '#0056b3'
                        : theme.GRAY_LIGHT,
                    textTransform: 'capitalize',
                  }}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* ===== DETAILS TAB ===== */}
        {(activeTab === 'details' || screens !== 'chat') && (
          <View style={styles.profileContainer}>
            <InputField
              containerStyle={styles.containerStyle}
              icon={<User />}
              onChangeText={text => {
                setName(text);
              }}
              value={name}
              editable={screens === 'chat' ? !isNameEditable : true}
              svg={
                screens === 'chat' && (
                  <TouchableOpacity onPress={() => setIsNameEditable(true)}>
                    <Edit width={width * 0.034} height={width * 0.034} />
                  </TouchableOpacity>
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
                <Text
                  style={{
                    fontFamily: C.font.SemiBold || C.font.Medium,
                    fontWeight: '700',
                    fontSize: 12,
                    color: theme.TEXT_BLACK,
                    marginTop: 16,
                    marginBottom: 4,
                  }}>
                  Notes
                </Text>
                <InputField
                  containerStyle={[styles.containerStyle, {height: 100}]}
                  value={notes}
                  placeholder="Add notes for this contact..."
                  onChangeText={text => setNotes(text)}
                  multiline
                  numberOfLines={3}
                />
              </>
            )}
            {(isNameEditable || notes.trim().length > 0) && (
              <View
                style={{
                  flexDirection: 'row',
                  gap: 12,
                  marginTop: 6,
                  marginBottom: 12,
                  width: width * 0.825,
                  alignSelf: 'center',
                }}>
                {isNameEditable && (
                  <TouchableOpacity
                    onPress={handleSaveName}
                    style={{
                      flex: 1,
                      backgroundColor: theme.BUTTON_COLOR || '#0056b3',
                      borderRadius: 12,
                      paddingVertical: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text
                      style={{
                        color: '#fff',
                        fontSize: 14,
                        fontWeight: 'bold',
                        fontFamily: C.font.Medium,
                      }}>
                      Save name
                    </Text>
                  </TouchableOpacity>
                )}
                {notes.trim().length > 0 && (
                  <TouchableOpacity
                    onPress={handleSaveNotes}
                    style={{
                      flex: 1,
                      backgroundColor: theme.BUTTON_COLOR || '#0056b3',
                      borderRadius: 12,
                      paddingVertical: 12,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}>
                    <Text
                      style={{
                        color: '#fff',
                        fontSize: 14,
                        fontWeight: 'bold',
                        fontFamily: C.font.Medium,
                      }}>
                      Save notes
                    </Text>
                  </TouchableOpacity>
                )}
              </View>
            )}
            {screens === 'chat' && (
              <View style={styles.leadCard}>
                <Text style={styles.leadHeader}>Lead management</Text>
                {lead ? (
                  <>
                    <View
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        marginTop: 10,
                      }}>
                      <Text style={styles.leadStatusLabel}>Status</Text>
                      <View style={styles.leadStatusBadge}>
                        <Text style={styles.leadStatusText}>{lead.status}</Text>
                      </View>
                    </View>
                    {lead.notes ? (
                      <Text style={styles.leadNotesText} numberOfLines={2}>
                        Notes: {lead.notes}
                      </Text>
                    ) : null}
                    <TouchableOpacity
                      onPress={() => {
                        setLeadStatus(lead.status || 'New');
                        setLeadNotes(lead.notes || '');
                        setLeadModalVisible(true);
                      }}
                      style={styles.leadButton}>
                      <Text style={styles.leadButtonText}>
                        ✏️ Edit lead details
                      </Text>
                    </TouchableOpacity>
                  </>
                ) : (
                  <>
                    <Text style={styles.leadEmptyText}>
                      This contact is not marked as a lead.
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        setLeadStatus('New');
                        setLeadNotes('');
                        setLeadModalVisible(true);
                      }}
                      style={styles.leadButton}>
                      <Text style={styles.leadButtonText}>🏷️ Mark as lead</Text>
                    </TouchableOpacity>
                  </>
                )}
              </View>
            )}
            {screens === 'chat' && (
              <View style={styles.leadCard}>
                <Text style={styles.leadHeader}>Useful actions</Text>
                <View style={{flexDirection: 'column', gap: 6, marginTop: 10}}>
                  <TouchableOpacity
                    onPress={() => setAssignModalVisible(true)}
                    style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>
                      👤{' '}
                      {assignedUsers.length > 0
                        ? `Assigned to ${assignedUsers.length} user${
                            assignedUsers.length > 1 ? 's' : ''
                          }`
                        : 'Assign chat'}
                    </Text>
                  </TouchableOpacity>

                  <ProfileLabelDropdown
                    handleSelect={handleSelect}
                    data={data}
                    profileLabel={profileLabel}
                    renderButton={(selectedItem: any, isOpened: boolean) => (
                      <View
                        style={[
                          styles.actionBtn,
                          {marginTop: 0, marginVertical: 0},
                        ]}>
                        <Text style={styles.actionBtnText}>
                          🏷️{' '}
                          {selectedItem?.labelCategory ||
                            data?.label?.labelCategory ||
                            'Category label'}
                        </Text>
                        <View style={{marginLeft: 'auto'}}>
                          {currentTheme === 'dark' ? (
                            <WhiteArrow
                              transform={[
                                {rotate: isOpened ? '270deg' : '90deg'},
                              ]}
                            />
                          ) : (
                            <RightArrow
                              transform={[
                                {rotate: isOpened ? '270deg' : '90deg'},
                              ]}
                            />
                          )}
                        </View>
                      </View>
                    )}
                  />

                  <TouchableOpacity
                    onPress={() => setGroupsModalVisible(true)}
                    style={styles.actionBtn}>
                    <Text style={styles.actionBtnText}>👥 Manage groups</Text>
                  </TouchableOpacity>
                </View>
              </View>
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
                <InputField
                  containerStyle={styles.containerStyle}
                  onChangeText={() => {}}
                  placeholder={`Quality rating  : ${buisnessProfileDetails?.quality_rating}`}
                  editable={true}
                />
              </View>
            )}
          </View>
        )}

        {/* ===== REMINDERS TAB ===== */}
        {screens === 'chat' && activeTab === 'reminders' && (
          <View style={{width: '100%', paddingTop: 16}}>
            {/* Add New Reminder Card */}
            <View style={[styles.leadCard, {marginBottom: 16}]}>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  marginBottom: 14,
                }}>
                <Text style={{fontSize: 16, marginRight: 8}}>🔔</Text>
                <Text style={styles.leadHeader}>Set a New Reminder</Text>
              </View>

              {/* Reminder text input */}
              <TextInput
                value={reminderText}
                onChangeText={setReminderText}
                placeholder="Reminder text"
                placeholderTextColor={theme.GRAY_LIGHT}
                multiline
                numberOfLines={3}
                style={{
                  borderWidth: 1,
                  borderColor: 'rgba(0,0,0,0.12)',
                  borderRadius: 10,
                  padding: 12,
                  minHeight: 80,
                  textAlignVertical: 'top',
                  color: theme.TEXT_BLACK,
                  fontFamily: C.font.Regular,
                  fontSize: 14,
                  backgroundColor: theme.BACKGROUND,
                  marginBottom: 14,
                }}
              />

              {/* Date & Time selectors */}
              <Text
                style={{
                  fontSize: 11,
                  color: theme.GRAY_LIGHT,
                  marginBottom: 4,
                  fontFamily: C.font.Regular,
                }}>
                Reminder Time
              </Text>
              <View
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  borderWidth: 1,
                  borderColor: 'rgba(0,0,0,0.12)',
                  borderRadius: 10,
                  paddingHorizontal: 14,
                  paddingVertical: 12,
                  marginBottom: 14,
                  backgroundColor: theme.BACKGROUND,
                }}>
                <Text
                  style={{
                    flex: 1,
                    color: theme.TEXT_BLACK,
                    fontFamily: C.font.Regular,
                    fontSize: 14,
                  }}>
                  {reminderDate.toLocaleDateString('en-US', {
                    month: '2-digit',
                    day: '2-digit',
                    year: 'numeric',
                  })}
                  {'  '}
                  {reminderDate.toLocaleTimeString('en-US', {
                    hour: '2-digit',
                    minute: '2-digit',
                    hour12: true,
                  })}
                </Text>
                <View style={{flexDirection: 'row', gap: 8}}>
                  <TouchableOpacity
                    onPress={() => {
                      setDatePickerMode('date');
                      setShowDatePicker(true);
                    }}
                    style={{padding: 4}}>
                    <Text style={{fontSize: 20}}>📅</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setDatePickerMode('time');
                      setShowDatePicker(true);
                    }}
                    style={{padding: 4}}>
                    <Text style={{fontSize: 20}}>🕐</Text>
                  </TouchableOpacity>
                </View>
              </View>

              {/* Add button */}
              <TouchableOpacity
                onPress={addReminder}
                style={{
                  backgroundColor: theme.BUTTON_COLOR || '#6b8db5',
                  borderRadius: 12,
                  paddingVertical: 14,
                  alignItems: 'center',
                }}>
                <Text
                  style={{
                    color: '#fff',
                    fontWeight: 'bold',
                    fontFamily: C.font.Medium,
                    fontSize: 15,
                  }}>
                  Add Reminder
                </Text>
              </TouchableOpacity>
            </View>

            {/* Upcoming Reminders */}
            <Text
              style={{
                fontFamily: C.font.SemiBold || C.font.Medium,
                fontWeight: '700',
                fontSize: 16,
                color: theme.TEXT_BLACK,
                marginBottom: 12,
              }}>
              Upcoming Reminders
            </Text>

            {reminders.filter(r => new Date(r.time) >= new Date()).length ===
            0 ? (
              <View style={{alignItems: 'center', paddingVertical: 32}}>
                <Text style={{fontSize: 36, marginBottom: 10}}>🔕</Text>
                <Text
                  style={{
                    color: theme.GRAY_LIGHT,
                    fontFamily: C.font.Regular,
                    fontSize: 14,
                  }}>
                  No upcoming reminders.
                </Text>
              </View>
            ) : (
              reminders
                .filter(r => new Date(r.time) >= new Date())
                .slice()
                .sort(
                  (a, b) =>
                    new Date(a.time).getTime() - new Date(b.time).getTime(),
                )
                .map(r => {
                  const isPast = new Date(r.time) < new Date();
                  return (
                    <View
                      key={r.id}
                      style={{
                        backgroundColor: isPast
                          ? 'rgba(0,0,0,0.04)'
                          : theme.BACKGROUND,
                        borderWidth: 1,
                        borderColor: isPast
                          ? 'rgba(0,0,0,0.08)'
                          : (theme.BUTTON_COLOR || '#0056b3') + '40',
                        borderRadius: 12,
                        padding: 14,
                        marginBottom: 10,
                        flexDirection: 'row',
                        alignItems: 'center',
                      }}>
                      <View style={{flex: 1}}>
                        <Text
                          style={{
                            color: isPast ? theme.GRAY_LIGHT : theme.TEXT_BLACK,
                            fontFamily: C.font.Medium,
                            fontSize: 14,
                            marginBottom: 4,
                          }}>
                          {r.text}
                        </Text>
                        <Text
                          style={{
                            color: isPast
                              ? theme.GRAY_LIGHT
                              : theme.BUTTON_COLOR || '#0056b3',
                            fontFamily: C.font.Regular,
                            fontSize: 12,
                          }}>
                          {isPast ? '✅ ' : '⏰ '}
                          {formatDateTime(r.time)}
                        </Text>
                      </View>
                      <TouchableOpacity
                        onPress={() => deleteReminder(r.id)}
                        style={{padding: 8, marginLeft: 8}}>
                        <Text style={{fontSize: 18, color: '#e53935'}}>🗑️</Text>
                      </TouchableOpacity>
                    </View>
                  );
                })
            )}
            <View style={{height: 30}} />
          </View>
        )}
      </ScrollView>

      {/* Mark as Lead / Edit Lead Modal */}
      <ModalStructure
        isVisible={leadModalVisible}
        modal={{
          maxHeight: '48%',
          width: width * 0.8,
          alignSelf: 'center',
          marginTop: width * 0.4,
        }}
        onBackground_Press={() => setLeadModalVisible(false)}>
        <View style={{padding: 16}}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: theme.TEXT_BLACK,
              marginBottom: 16,
            }}>
            {lead ? 'Edit Lead Details' : 'Mark as Lead'}
          </Text>

          {/* Status Dropdown */}
          <Text
            style={{fontSize: 12, color: theme.GRAY_LIGHT, marginBottom: 6}}>
            Lead Status
          </Text>
          <View
            style={{
              borderWidth: 1,
              borderColor: 'rgba(0,0,0,0.1)',
              borderRadius: 8,
              overflow: 'hidden',
              marginBottom: 16,
            }}>
            <Dropdown
              data={leadStatuses.map(s => ({label: s, value: s}))}
              labelField="label"
              valueField="value"
              value={leadStatus}
              onChange={item => setLeadStatus(item.value)}
              placeholder="Select status"
              style={{
                height: 40,
                paddingHorizontal: 8,
                backgroundColor: theme.BACKGROUND,
              }}
              selectedTextStyle={{color: theme.TEXT_BLACK}}
              placeholderStyle={{color: theme.GRAY_LIGHT}}
            />
          </View>

          {/* Notes Input */}
          <Text
            style={{fontSize: 12, color: theme.GRAY_LIGHT, marginBottom: 6}}>
            Leads Notes
          </Text>
          <InputField
            containerStyle={{height: 80, marginVertical: 0, marginBottom: 20}}
            inputStyle={{
              height: 70,
              textAlignVertical: 'top',
              paddingVertical: 8,
            }}
            onChangeText={text => setLeadNotes(text)}
            value={leadNotes}
            placeholder="Add pipeline notes..."
            multiline={true}
            numberOfLines={3}
          />

          {/* Actions */}
          <View
            style={{flexDirection: 'row', justifyContent: 'flex-end', gap: 12}}>
            <TouchableOpacity
              onPress={() => setLeadModalVisible(false)}
              style={{paddingVertical: 8, paddingHorizontal: 16}}>
              <Text style={{color: theme.GRAY_LIGHT, fontWeight: 'bold'}}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSaveLead}
              style={{
                backgroundColor: theme.BUTTON_COLOR || '#0056b3',
                borderRadius: 20,
                paddingVertical: 8,
                paddingHorizontal: 16,
              }}>
              <Text style={{color: '#fff', fontWeight: 'bold'}}>Save Lead</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ModalStructure>

      {/* Assign Chat Modal */}
      <ModalStructure
        isVisible={assignModalVisible}
        modal={{
          maxHeight: '48%',
          width: width * 0.825,
          alignSelf: 'center',
          marginTop: width * 0.4,
        }}
        onBackground_Press={() => setAssignModalVisible(false)}>
        <View style={{padding: 16}}>
          <Text
            style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: theme.TEXT_BLACK,
              marginBottom: 16,
            }}>
            Assign Chat
          </Text>

          <MultiSelectDropdown
            data={clientUsers}
            selectedItems={selectedUsers}
            setSelectedItems={setSelectedUsers}
            userDetails={data}
            renderItem={(item: any) => (
              <View style={{padding: 12}}>
                <Text style={{color: theme.TEXT_BLACK}}>{item.username}</Text>
              </View>
            )}
            setRemoveItems={setRemoveUsers}
          />

          {/* Actions */}
          <View
            style={{
              flexDirection: 'row',
              justifyContent: 'flex-end',
              gap: 12,
              marginTop: 16,
            }}>
            <TouchableOpacity
              onPress={() => setAssignModalVisible(false)}
              style={{paddingVertical: 8, paddingHorizontal: 16}}>
              <Text style={{color: theme.GRAY_LIGHT, fontWeight: 'bold'}}>
                Cancel
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSaveAssignment}
              style={{
                backgroundColor: theme.BUTTON_COLOR || '#0056b3',
                borderRadius: 20,
                paddingVertical: 8,
                paddingHorizontal: 16,
              }}>
              <Text style={{color: '#fff', fontWeight: 'bold'}}>Save</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ModalStructure>

      {/* Assign to Groups Modal */}
      <ModalStructure
        isVisible={groupsModalVisible}
        modal={{
          maxHeight: '55%',
          width: width * 0.85,
          alignSelf: 'center',
          marginTop: width * 0.4,
        }}
        onBackground_Press={() => setGroupsModalVisible(false)}>
        <View style={{padding: 20}}>
          <Text
            style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: theme.TEXT_BLACK,
              marginBottom: 8,
            }}>
            Assign to Groups
          </Text>
          <Text
            style={{fontSize: 13, color: theme.GRAY_LIGHT, marginBottom: 16}}>
            Select the groups for {data?.name || data?.phone_number} to be added
            to or removed from.
          </Text>

          <ScrollView
            style={{
              maxHeight: 220,
              borderWidth: 1,
              borderColor: 'rgba(0,0,0,0.1)',
              borderRadius: 8,
              padding: 8,
              marginBottom: 20,
            }}>
            {groups.length === 0 ? (
              <Text
                style={{
                  textAlign: 'center',
                  color: theme.GRAY_LIGHT,
                  marginVertical: 16,
                }}>
                No groups available
              </Text>
            ) : (
              groups.map((group: any) => {
                const isChecked = selectedGroupIds.includes(group._id);
                return (
                  <TouchableOpacity
                    key={group._id}
                    onPress={() => toggleGroupSelection(group._id)}
                    style={{
                      flexDirection: 'row',
                      alignItems: 'center',
                      paddingVertical: 12,
                      borderBottomWidth: 1,
                      borderBottomColor: 'rgba(0,0,0,0.05)',
                    }}>
                    <View
                      style={{
                        width: 20,
                        height: 20,
                        borderWidth: 2,
                        borderColor: isChecked
                          ? theme.BUTTON_COLOR || '#0056b3'
                          : theme.GRAY_LIGHT,
                        borderRadius: 4,
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginRight: 12,
                        backgroundColor: isChecked
                          ? theme.BUTTON_COLOR || '#0056b3'
                          : 'transparent',
                      }}>
                      {isChecked && (
                        <Text
                          style={{
                            color: '#fff',
                            fontSize: 12,
                            fontWeight: 'bold',
                          }}>
                          ✓
                        </Text>
                      )}
                    </View>
                    <Text
                      style={{
                        fontSize: 14,
                        color: theme.TEXT_BLACK,
                        fontWeight: '500',
                      }}>
                      {group.group_name}
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </ScrollView>

          {/* Actions */}
          <View
            style={{flexDirection: 'row', justifyContent: 'flex-end', gap: 12}}>
            <TouchableOpacity
              onPress={() => setGroupsModalVisible(false)}
              style={{paddingVertical: 8, paddingHorizontal: 16}}>
              <Text style={{color: theme.GRAY_LIGHT, fontWeight: 'bold'}}>
                Close
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={onSaveGroups}
              disabled={savingGroups}
              style={{
                backgroundColor: theme.BUTTON_COLOR || '#0056b3',
                borderRadius: 20,
                paddingVertical: 8,
                paddingHorizontal: 16,
              }}>
              <Text style={{color: '#fff', fontWeight: 'bold'}}>
                {savingGroups ? 'Saving...' : 'Save'}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ModalStructure>

      {/* Date/Time Picker Modal */}
      {showDatePicker && (
        <ModalStructure
          isVisible={showDatePicker}
          modal={{
            maxHeight: '50%',
            width: width * 0.85,
            alignSelf: 'center',
            marginTop: width * 0.5,
          }}
          onBackground_Press={() => setShowDatePicker(false)}>
          <View style={{padding: 20}}>
            <Text
              style={{
                fontSize: 16,
                fontWeight: 'bold',
                color: theme.TEXT_BLACK,
                marginBottom: 16,
              }}>
              {datePickerMode === 'date' ? '📅 Select Date' : '🕐 Select Time'}
            </Text>

            {datePickerMode === 'date' ? (
              <View>
                {/* Simple date increment/decrement */}
                {(['year', 'month', 'day'] as const).map(part => {
                  const current = reminderDate;
                  const labels = {year: 'Year', month: 'Month', day: 'Day'};
                  const getValue = () => {
                    if (part === 'year') return current.getFullYear();
                    if (part === 'month') return current.getMonth() + 1;
                    return current.getDate();
                  };
                  const adjust = (delta: number) => {
                    const d = new Date(reminderDate);
                    if (part === 'year') d.setFullYear(d.getFullYear() + delta);
                    else if (part === 'month') d.setMonth(d.getMonth() + delta);
                    else d.setDate(d.getDate() + delta);
                    setReminderDate(d);
                  };
                  return (
                    <View
                      key={part}
                      style={{
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: 12,
                      }}>
                      <Text
                        style={{
                          color: theme.GRAY_LIGHT,
                          fontFamily: C.font.Regular,
                          width: 60,
                        }}>
                        {labels[part]}
                      </Text>
                      <TouchableOpacity
                        onPress={() => adjust(-1)}
                        style={{
                          padding: 10,
                          backgroundColor: 'rgba(0,0,0,0.06)',
                          borderRadius: 8,
                        }}>
                        <Text style={{fontSize: 18, color: theme.TEXT_BLACK}}>
                          ‹
                        </Text>
                      </TouchableOpacity>
                      <Text
                        style={{
                          fontSize: 18,
                          fontWeight: 'bold',
                          color: theme.TEXT_BLACK,
                          minWidth: 50,
                          textAlign: 'center',
                        }}>
                        {getValue()}
                      </Text>
                      <TouchableOpacity
                        onPress={() => adjust(1)}
                        style={{
                          padding: 10,
                          backgroundColor: 'rgba(0,0,0,0.06)',
                          borderRadius: 8,
                        }}>
                        <Text style={{fontSize: 18, color: theme.TEXT_BLACK}}>
                          ›
                        </Text>
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            ) : (
              <View>
                {/* Hour row - 12hr format */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 12,
                  }}>
                  <Text
                    style={{
                      color: theme.GRAY_LIGHT,
                      fontFamily: C.font.Regular,
                      width: 60,
                    }}>
                    Hour
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      const d = new Date(reminderDate);
                      const h = d.getHours();
                      const isPM = h >= 12;
                      let h12 = h % 12 || 12;
                      h12 = h12 === 1 ? 12 : h12 - 1;
                      d.setHours(
                        isPM
                          ? h12 === 12
                            ? 12
                            : h12 + 12
                          : h12 === 12
                          ? 0
                          : h12,
                      );
                      setReminderDate(d);
                    }}
                    style={{
                      padding: 10,
                      backgroundColor: 'rgba(0,0,0,0.06)',
                      borderRadius: 8,
                    }}>
                    <Text style={{fontSize: 18, color: theme.TEXT_BLACK}}>
                      ‹
                    </Text>
                  </TouchableOpacity>
                  <Text
                    style={{
                      fontSize: 22,
                      fontWeight: 'bold',
                      color: theme.TEXT_BLACK,
                      minWidth: 50,
                      textAlign: 'center',
                    }}>
                    {String(reminderDate.getHours() % 12 || 12).padStart(
                      2,
                      '0',
                    )}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      const d = new Date(reminderDate);
                      const h = d.getHours();
                      const isPM = h >= 12;
                      let h12 = h % 12 || 12;
                      h12 = h12 === 12 ? 1 : h12 + 1;
                      d.setHours(
                        isPM
                          ? h12 === 12
                            ? 12
                            : h12 + 12
                          : h12 === 12
                          ? 0
                          : h12,
                      );
                      setReminderDate(d);
                    }}
                    style={{
                      padding: 10,
                      backgroundColor: 'rgba(0,0,0,0.06)',
                      borderRadius: 8,
                    }}>
                    <Text style={{fontSize: 18, color: theme.TEXT_BLACK}}>
                      ›
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* Minute row */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 12,
                  }}>
                  <Text
                    style={{
                      color: theme.GRAY_LIGHT,
                      fontFamily: C.font.Regular,
                      width: 60,
                    }}>
                    Minute
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      const d = new Date(reminderDate);
                      d.setMinutes((d.getMinutes() - 1 + 60) % 60);
                      setReminderDate(d);
                    }}
                    style={{
                      padding: 10,
                      backgroundColor: 'rgba(0,0,0,0.06)',
                      borderRadius: 8,
                    }}>
                    <Text style={{fontSize: 18, color: theme.TEXT_BLACK}}>
                      ‹
                    </Text>
                  </TouchableOpacity>
                  <Text
                    style={{
                      fontSize: 22,
                      fontWeight: 'bold',
                      color: theme.TEXT_BLACK,
                      minWidth: 50,
                      textAlign: 'center',
                    }}>
                    {String(reminderDate.getMinutes()).padStart(2, '0')}
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      const d = new Date(reminderDate);
                      d.setMinutes((d.getMinutes() + 1) % 60);
                      setReminderDate(d);
                    }}
                    style={{
                      padding: 10,
                      backgroundColor: 'rgba(0,0,0,0.06)',
                      borderRadius: 8,
                    }}>
                    <Text style={{fontSize: 18, color: theme.TEXT_BLACK}}>
                      ›
                    </Text>
                  </TouchableOpacity>
                </View>

                {/* AM / PM toggle */}
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    marginBottom: 12,
                  }}>
                  <Text
                    style={{
                      color: theme.GRAY_LIGHT,
                      fontFamily: C.font.Regular,
                      width: 60,
                    }}>
                    AM/PM
                  </Text>
                  <View style={{flexDirection: 'row', gap: 8}}>
                    {(['AM', 'PM'] as const).map(period => {
                      const isActive =
                        period === 'AM'
                          ? reminderDate.getHours() < 12
                          : reminderDate.getHours() >= 12;
                      return (
                        <TouchableOpacity
                          key={period}
                          onPress={() => {
                            const d = new Date(reminderDate);
                            const h = d.getHours();
                            if (period === 'AM' && h >= 12) d.setHours(h - 12);
                            if (period === 'PM' && h < 12) d.setHours(h + 12);
                            setReminderDate(d);
                          }}
                          style={{
                            paddingVertical: 8,
                            paddingHorizontal: 20,
                            borderRadius: 8,
                            backgroundColor: isActive
                              ? theme.BUTTON_COLOR || '#0056b3'
                              : 'rgba(0,0,0,0.06)',
                          }}>
                          <Text
                            style={{
                              fontWeight: 'bold',
                              fontSize: 15,
                              color: isActive ? '#fff' : theme.TEXT_BLACK,
                            }}>
                            {period}
                          </Text>
                        </TouchableOpacity>
                      );
                    })}
                  </View>
                  <View style={{width: 44}} />
                </View>
              </View>
            )}

            <TouchableOpacity
              onPress={() => setShowDatePicker(false)}
              style={{
                backgroundColor: theme.BUTTON_COLOR || '#0056b3',
                borderRadius: 12,
                paddingVertical: 12,
                alignItems: 'center',
                marginTop: 8,
              }}>
              <Text
                style={{
                  color: '#fff',
                  fontWeight: 'bold',
                  fontFamily: C.font.Medium,
                }}>
                Done
              </Text>
            </TouchableOpacity>
          </View>
        </ModalStructure>
      )}
    </SafeAreaView>
  );
};

export default Profilescreens;
