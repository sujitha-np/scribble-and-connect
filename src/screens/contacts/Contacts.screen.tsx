import {
  FlatList,
  PermissionsAndroid,
  Platform,
  RefreshControl,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
  ActivityIndicator,
} from 'react-native';
import {contactScreenStyles} from './styles';
import {useUtility} from '../../hooks/useUtility';
import React, {useEffect, useState, useCallback} from 'react';
import {useRoute, useFocusEffect} from '@react-navigation/native';
import {navigate, goBack} from '../../utils/navigation';
import {sendMessagesRequest} from '../../services/api/chatRequests';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
import {Arrow, Search} from '../../assets/images';
import {useDispatch, useSelector} from 'react-redux';
import {authStackEnum} from '../../enums/route.enums';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {RootState} from '../../redux/store/rootReducer';
import {contact} from '../../redux/slices/contact.slice';
import {toUpper} from '../../utils/functions/functions';
import Header from '../../components/Header/Header.component';
import useDebouncedSearch from '../../hooks/useDebouncedSearch';
import Profile from '../../components/Profile/Profile.component';
import LoadingView from '../../components/Skeleton/Skeleton.component';
import InputField from '../../components/TextInput/TextInput.component';
// Only import Contacts on Android - iOS has New Architecture compatibility issues
const Contacts =
  Platform.OS === 'android' ? require('react-native-contacts').default : null;
import {chatList} from '../../redux/slices/chatList.slice';
import {chat} from '../../redux/slices/chat.slice';
import axios from 'axios';
import {Appconfig} from '../../config/config';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {deviceFetch} from '../../redux/slices/deviceFetch.slice ';

const ContactScreen = () => {
  const dispatch = useDispatch();
  const route = useRoute<any>();
  const {isConnected} = useUtility();
  const {theme, currentTheme} = useTheme();
  const styles = contactScreenStyles(theme);
  const [search, setSearch] = useState('');
  const [isSearch, setIsSearch] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Forward message state
  const isForwardMode = route.params?.forward === true;
  const forwardMessage = route.params?.forwardMessage;
  const [selectedContacts, setSelectedContacts] = useState<string[]>([]);
  const [isForwarding, setIsForwarding] = useState(false);
  const contactFilter = useSelector(
    (state: RootState) => state.contact.contactFilter,
  );
  const {data, count} = useSelector((state: RootState) => state.chatList);
  const searchQuery = useDebouncedSearch(search, 400);
  const {loading} = useSelector((state: RootState) => state.loader);
  const chatListData = useSelector((state: RootState) => state.chatList.data);
  const chatListFilter = useSelector(
    (state: RootState) => state.chatList.chatListFilter,
  );
  const chatFilter = useSelector(
    (state: RootState) => state.chatList.chatFilter,
  );
  const isDeviceFetch = useSelector(
    (state: RootState) => state.deviceFetch.isDeviceFetch,
  );

  // useEffect(() => {
  //   if (contactFilter?.search?.length) {
  //     // dispatch(contact.actions.setEmptyContactList({data: []}));
  //     let payload = {
  //       page: 1,
  //       hasNextPage: false,
  //       search: contactFilter.search,
  //     };
  //     dispatch(contact.actions.setContactFilter(payload));
  //     dispatch(contact.actions.fetchContactList(payload));
  //   } else {
  //     dispatch(contact.actions.setEmptyContactList({data: []}));
  //     let payload = {
  //       page: 1,
  //       hasNextPage: false,
  //       search: '',
  //     };
  //     dispatch(contact.actions.setContactFilter(payload));
  //     dispatch(contact.actions.fetchContactList(payload));
  //   }
  // }, [searchQuery]);

  // Reset selected contacts when screen gains focus in forward mode
  useFocusEffect(
    useCallback(() => {
      if (isForwardMode) {
        setSelectedContacts([]);
      }
    }, [isForwardMode]),
  );

  useEffect(() => {
    if (chatListFilter?.search != '') {
      dispatch(chatList.actions.setEmptyChatList({data: []}));

      let payload = {
        page: 1,
        hasNextPage: false,
        search: chatListFilter.search,
      };
      dispatch(chatList.actions.setChatFilter(payload));
      dispatch(chatList.actions.fetchChatList(payload));
    } else {
      dispatch(chatList.actions.setChatListFilter({search: ''}));
      dispatch(chatList.actions.setEmptyChatList({data: []}));
      let payload = {
        page: 1,
        hasNextPage: false,
        search: '',
      };
      dispatch(chatList.actions.setChatFilter(payload));
      dispatch(chatList.actions.fetchChatList(payload));
    }
  }, [searchQuery]);
  const onClickAddContact = () => {
    navigate(authStackEnum.ADDCONTACT, {key: 'contactScreen'});
  };
  const EmptyListMessage = () => {
    return (
      <>
        {loading ? (
          <View style={{flex: 1, marginTop: 20}}>
            <LoadingView />
          </View>
        ) : !isConnected ? (
          <Text style={styles.emptyText}>Please Connect to a network</Text>
        ) : (
          <Text style={styles.emptyText}>
            Oops! We are sorry - No results found
          </Text>
        )}
      </>
    );
  };

  const onClickRenderItem = async (item: any) => {
    let payload = {id: item?.chat?._id, page: 1};
    dispatch(chat.actions.fetchChatMessages(payload));

    dispatch(
      chat.actions.fetchTemplateMessages({
        phoneNumberId: item?.chat?.accountId,
      }),
    );
    dispatch(chat.actions.setChatEmptyMessagest({cout: 0, data: []}));

    navigate(authStackEnum.CHAT, {key: item?.chat, screen: 'contact'});
    setSearch('');
    dispatch(
      chat.actions.setChatFilter({
        page: 1,
        hasNextPage: false,
      }),
    );
    let pyload = {
      page: 1,
      hasNextPage: false,
      search: '',
    };

    dispatch(chatList.actions.setChatFilter(pyload));
    dispatch(chatList.actions.setChatListFilter({search: ''}));
  };
  // Toggle contact selection for forward mode
  const toggleContactSelection = (chatId: string) => {
    setSelectedContacts(prev =>
      prev.includes(chatId)
        ? prev.filter(id => id !== chatId)
        : [...prev, chatId],
    );
  };

  // Handle forward message to selected contacts
  const handleForwardMessage = async () => {
    if (selectedContacts.length === 0) {
      Toast.show({
        type: ALERT_TYPE.WARNING,
        title: 'No contacts selected',
        textBody: 'Please select at least one contact to forward the message.',
      });
      return;
    }

    setIsForwarding(true);
    let payload: any = {};
    try {
      // Build targetContacts array
      const targetContacts = selectedContacts.map(chatId => {
        const selectedChat = chatListData.find(
          (c: any) => c.chat._id === chatId,
        );
        return {
          phone: selectedChat?.chat?.phone_number?.startsWith('+')
            ? selectedChat.chat.phone_number
            : `+${selectedChat?.chat?.phone_number}`,
          chatId: chatId,
        };
      });

      // Build forward payload based on message type
      // forwardMessage is the msg object directly from Chat.screen.tsx

      payload = {
        targetContacts,
        phone_number_id:
          forwardMessage?.phone_number_id || route.params?.phoneNumberId,
      };

      if (!payload.phone_number_id) {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: 'Missing ID',
          textBody: `forwardMsg ID: ${forwardMessage?.phone_number_id}, route ID: ${route.params?.phoneNumberId}`,
        });
        return;
      }

      // Check the message structure - it's forwardMessage.message.text/image/etc
      const msg = forwardMessage?.message;

      // Debug: Log all possible mediaId locations

      if (msg?.text) {
        payload.msgType = 'text';
        payload.text = msg.text.body || msg.text;
        payload.messageObj = {text: msg.text.body || msg.text};
      } else if (msg?.image) {
        payload.msgType = 'image';
        // Check all possible mediaId property names: mediaId, uploaded_id, id
        const imageMediaId =
          msg.image.mediaId || msg.image.uploaded_id || msg.image.id;
        payload.messageObj = {
          mediaId: imageMediaId,
          caption: msg.image.caption || '',
          filename: msg.image.filename || msg.image.name || 'image.jpg',
        };
      } else if (msg?.document) {
        payload.msgType = 'document';
        const docMediaId =
          msg.document.mediaId || msg.document.uploaded_id || msg.document.id;
        payload.messageObj = {
          mediaId: docMediaId,
          caption: msg.document.caption || '',
          filename: msg.document.filename || msg.document.name || 'document',
        };
      } else if (msg?.video) {
        payload.msgType = 'video';
        const videoMediaId =
          msg.video.mediaId || msg.video.uploaded_id || msg.video.id;
        payload.messageObj = {
          mediaId: videoMediaId,
          caption: msg.video.caption || '',
          filename: msg.video.filename || msg.video.name || 'video.mp4',
        };
      } else if (msg?.audio) {
        payload.msgType = 'audio';
        const audioMediaId =
          msg.audio.mediaId || msg.audio.uploaded_id || msg.audio.id;
        payload.messageObj = {
          mediaId: audioMediaId,
          caption: msg.audio.caption || '',
          filename: msg.audio.filename || msg.audio.name || 'audio.mp3',
        };
      } else {
        // Fallback - try to detect type from forwardMessage directly
        if (typeof forwardMessage?.text === 'string') {
          payload.msgType = 'text';
          payload.text = forwardMessage.text;
          payload.messageObj = {text: forwardMessage.text};
        }
      }

      // Call forward API
      const token = await AsyncStorage.getItem('token');
      const parsedToken = token && JSON.parse(token);
      const tenantID = await AsyncStorage.getItem('tenantID');

      const response = await axios.post(
        `${Appconfig.BASE_URL}/backend/messages/forward?phone_number_id=${payload.phone_number_id}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${parsedToken}`,
            'Content-Type': 'application/json',
            'X-Tenant-Id': tenantID,
          },
        },
      );

      if (response?.data?.status === 'success') {
        // Append forwarded messages to chat state for each target contact
        // Note: Socket may or may not emit for forwarded messages, so we manually append
        const results = response.data.results || [];
        results.forEach((result: any) => {
          if (result.status === 'success' && result.messageId) {
            // Build message object matching socket format
            // For media messages, ImageComponent expects uploaded_id not mediaId
            let messageContent: any;
            if (payload.msgType === 'text') {
              messageContent = {text: payload.text};
            } else {
              // Convert mediaId to uploaded_id for ImageComponent compatibility
              const mediaObj = {...payload.messageObj};
              if (mediaObj.mediaId) {
                mediaObj.uploaded_id = mediaObj.mediaId;
                delete mediaObj.mediaId;
              }
              messageContent = {[payload.msgType]: mediaObj};
            }

            const newMessage = {
              _id: result.messageId,
              message_type: payload.msgType,
              message: messageContent,
              flag: 'outgoing',
              status: 'sent',
              createdAt: new Date().toISOString(),
              chatId: result.chatId,
            };

            // Use same pattern as socket: setChatFlag(true) then single message object
            dispatch(chat.actions.setChatFlag(true));
            dispatch(chat.actions.setChaMessagest(newMessage));
          }
        });

        Toast.show({
          type: ALERT_TYPE.SUCCESS,
          title: 'Message forwarded',
          textBody:
            response.data.message ||
            `Message sent to ${selectedContacts.length} contact(s)`,
        });

        // Refresh chat list to update last message preview
        dispatch(
          chatList.actions.fetchChatList({
            page: 1,
            hasNextPage: false,
            search: '',
          }),
        );

        goBack();
      } else {
        throw new Error('Forward failed');
      }
    } catch (error: any) {
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Forward failed',
        textBody:
          error?.response?.data?.message ||
          'Failed to forward message. Please try again.',
      });
    } finally {
      setIsForwarding(false);
    }
  };

  const renderItem = (item: any) => {
    const isSelected = selectedContacts.includes(item.chat._id);
    return (
      <>
        <TouchableOpacity
          style={[
            styles.chatConatiner,
            isForwardMode && isSelected && {backgroundColor: theme.ASH},
          ]}
          onPress={() => {
            if (isForwardMode) {
              toggleContactSelection(item.chat._id);
            } else {
              onClickRenderItem(item);
            }
          }}>
          {isForwardMode && (
            <View
              style={{
                width: 24,
                height: 24,
                borderRadius: 12,
                borderWidth: 2,
                borderColor: isSelected
                  ? theme.PRIMARY_COLOR
                  : theme.GRAY_LIGHT,
                backgroundColor: isSelected
                  ? theme.PRIMARY_COLOR
                  : 'transparent',
                marginRight: 10,
                justifyContent: 'center',
                alignItems: 'center',
              }}>
              {isSelected && (
                <Text style={{color: '#fff', fontSize: 14, fontWeight: 'bold'}}>
                  ✓
                </Text>
              )}
            </View>
          )}
          <Profile
            text={
              item.chat?.name || item.chat?.username || item.chat?.phone_number
            }
          />
          <View style={styles.userDetails}>
            <Text
              style={styles.userName}
              numberOfLines={1}
              ellipsizeMode="tail">
              {toUpper(
                item.chat?.name ||
                  item.chat?.username ||
                  `+${item.chat?.phone_number}`,
              )}
            </Text>
          </View>
        </TouchableOpacity>
      </>
    );
  };
  // const loadMoredata = () => {
  //   if (contactFilter.hasNextPage) {
  //     dispatch(
  //       contact.actions.fetchContactList({
  //         ...contactFilter,
  //         page: contactFilter.page + 1,
  //       }),
  //     );
  //   }
  // };

  const loadMoredata = () => {
    if (chatFilter.hasNextPage && chatFilter.endCursor) {
      dispatch(
        chatList.actions.fetchChatList({
          ...chatFilter,
          page: chatFilter.page,
          cursor: chatFilter.endCursor, // Pass cursor for next page
        }),
      );
    }
  };
  // const handleSearch = (value: string) => {
  //   setSearch(value);
  //   const payload = {
  //     ...contactFilter,
  //     // pageNumber: 1,
  //     search: value,
  //   };
  //   dispatch(contact.actions.setContactFilter(payload));
  // };

  const handleSearch = (value: string) => {
    setSearch(value);
    const payload = {
      ...chatListFilter,
      // pageNumber: 1,
      search: value,
    };
    dispatch(chatList.actions.setChatListFilter(payload));
  };

  // const onRefresh = () => {
  //   setRefreshing(true);
  //   setTimeout(() => {
  //     setSearch('');
  //     dispatch(contact.actions.setEmptyContactList({data: []}));
  //     let payload = {
  //       page: 1,
  //       hasNextPage: false,
  //       search: '',
  //     };
  //     dispatch(contact.actions.setContactFilter(payload));
  //     dispatch(contact.actions.fetchContactList(payload));

  //     setRefreshing(false);
  //   }, 1000);
  // };

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setSearch('');
      dispatch(chatList.actions.setChatListFilter({search: ''}));
      dispatch(chatList.actions.setEmptyChatList({data: []}));
      let payload = {
        page: 1,
        hasNextPage: false,
        search: '',
      };
      dispatch(chatList.actions.setChatFilter(payload));
      dispatch(chatList.actions.fetchChatList(payload));
      setRefreshing(false);
    }, 1000);
  };

  const [contacts, setContacts] = useState();
  // React.useEffect(() => {
  //   if (Platform.OS === 'android') {
  //     PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS, {
  //       title: 'Contacts',
  //       message: 'ContactsList app would like to access your contacts.',
  //       buttonPositive: 'Accept',
  //     }).then(value => {
  //       if (value === 'granted') {
  //         Contacts.getAll().then(setContacts);
  //       }
  //     });
  //   } else {
  //     Contacts.getAll().then(setContacts);
  //   }
  // }, [])

  // const [contacts, setContacts] = useState([]);
  const [permissionGranted, setPermissionGranted] = useState(false);
  const BATCH_SIZE = 200;
  let granted = false;
  useEffect(() => {
    const fetchContacts = async () => {
      try {
        let granted;
        if (Platform.OS === 'android') {
          const permission = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
            {
              title: 'Contacts',
              message: 'ContactsList app would like to access your contacts.',
              buttonPositive: 'Accept',
            },
          );
          granted = permission === 'granted';
        }

        if (!granted) return;

        setPermissionGranted(true);
        if (Contacts) {
          const deviceContacts = await Contacts.getAll();
          setContacts(deviceContacts);
        }
      } catch (err) {}
    };

    fetchContacts();
  }, []);
  // 1. Request permission and get contacts
  // useEffect(() => {
  //   const fetchContacts = async () => {
  //     try {
  //       if (Platform.OS === 'android') {
  //         const permission = await PermissionsAndroid.request(
  //           PermissionsAndroid.PERMISSIONS.READ_CONTACTS,
  //           {
  //             title: 'Contacts',
  //             message: 'ContactsList app would like to access your contacts.',
  //             buttonPositive: 'Accept',
  //           }
  //         );
  //         if (permission !== 'granted') return;
  //       }

  //       const deviceContacts = await Contacts.getAll();
  //       setContacts(deviceContacts);
  //     } catch (err) {
  //     }
  //   };

  //   fetchContacts();
  // }, []);

  // 2. Format contacts for backend
  const formatContacts = (
    rawContacts: {displayName: string; phoneNumbers: {number: string}[]}[],
  ) => {
    return rawContacts
      .map((c: {displayName: string; phoneNumbers: {number: string}[]}) => ({
        name: c.displayName,
        phoneNumber: c.phoneNumbers[0]?.number.replace(/[^0-9]/g, ''),
      }))
      .filter((c: {phoneNumber: string}) => c.phoneNumber);
  };

  // 3. Upload contacts in batches
  const uploadContactsInBatches = async (formattedContacts: string | any[]) => {
    const token = await AsyncStorage.getItem('token');
    const parsedToken = token && JSON.parse(token);
    const total = formattedContacts.length;
    const totalBatches = Math.ceil(total / BATCH_SIZE);
    let successCount = 0;

    for (let i = 0; i < totalBatches; i++) {
      const start = i * BATCH_SIZE;
      const end = start + BATCH_SIZE;
      const batch = formattedContacts.slice(start, end);

      try {
        await axios.post(
          `${Appconfig.BASE_URL}/backend/contacts/sync`,
          {contacts: batch},
          {
            headers: {
              Authorization: `Bearer ${parsedToken}`,
              'Content-Type': 'application/json',
            },
          },
        );

        successCount += batch.length;
      } catch (err) {
        // Optional: retry logic here
      }
    }

    return successCount;
  };

  // 4. Upload contacts only once and only if permission granted

  useEffect(() => {
    if (
      !permissionGranted ||
      isDeviceFetch ||
      !contacts ||
      contacts.length === 0
    )
      return;

    const runUpload = async () => {
      if (!isDeviceFetch) {
        const formatted = formatContacts(contacts);
        const uploadedCount = await uploadContactsInBatches(formatted);
      }
    };

    runUpload();
  }, [permissionGranted, contacts]);

  return (
    <SafeAreaView style={styles.container}>
      {isForwardMode ? (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            paddingHorizontal: 15,
            paddingVertical: 15,
            backgroundColor: theme.BACKGROUND,
          }}>
          <TouchableOpacity onPress={goBack} style={{marginRight: 15}}>
            <Arrow stroke={currentTheme === 'dark' ? '#fff' : '#000'} />
          </TouchableOpacity>
          <Text
            style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: theme.TEXTCOLOR,
            }}>
            FORWARD TO
          </Text>
        </View>
      ) : (
        <Header headerText="CONTACTS" onClick={onClickAddContact} />
      )}
      <View style={styles.mainWrap}>
        <View style={styles.searchBar}>
          <InputField
            placeholderTextColor={
              isSearch ? theme.TEXT_BLACK : theme.PLACEHOLDER_TEXT
            }
            editable={isSearch}
            containerStyle={styles.containerStyle}
            icon={
              !isSearch && (
                <Arrow
                  onPress={() => {
                    setIsSearch(true);
                    setSearch('');
                  }}
                  stroke={currentTheme == 'dark' && '#fff'}
                />
              )
            }
            placeholder={!isSearch ? 'Search..' : count + ' ' + 'Contacts'}
            value={search}
            onChangeText={value => {
              handleSearch(value);
            }}
            svg={isSearch && <Search />}
            onPress={() => {
              setIsSearch(false);
            }}
          />
        </View>
        <View style={{flex: 1}}>
          <FlatList
            showsVerticalScrollIndicator={false}
            keyboardDismissMode={'on-drag'}
            contentContainerStyle={{paddingBottom: isForwardMode ? 80 : 20}}
            data={chatListData}
            renderItem={({item}) => renderItem(item)}
            keyExtractor={(item, index) => item?.chat?._id || index.toString()}
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              loadMoredata();
            }}
            ListEmptyComponent={EmptyListMessage()}
            refreshControl={
              !search.length ? (
                <RefreshControl
                  refreshing={refreshing}
                  onRefresh={onRefresh}
                  colors={[theme.REFRESH]}
                  progressBackgroundColor={theme.BACKGROUND}
                />
              ) : undefined
            }
          />
        </View>
        {/* Forward button */}
        {isForwardMode && (
          <TouchableOpacity
            style={{
              position: 'absolute',
              bottom: 20,
              right: 20,
              left: 20,
              backgroundColor: theme.PRIMARY_COLOR,
              paddingVertical: 15,
              borderRadius: 10,
              alignItems: 'center',
              justifyContent: 'center',
              flexDirection: 'row',
            }}
            onPress={handleForwardMessage}
            disabled={isForwarding || selectedContacts.length === 0}>
            {isForwarding ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text
                style={{
                  color: '#fff',
                  fontSize: 16,
                  fontWeight: 'bold',
                }}>
                Forward to {selectedContacts.length} contact
                {selectedContacts.length !== 1 ? 's' : ''}
              </Text>
            )}
          </TouchableOpacity>
        )}
      </View>
    </SafeAreaView>
  );
};

export default ContactScreen;

// import {
//   FlatList,
//   PermissionsAndroid,
//   Platform,
//   RefreshControl,
//   Text,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import {contactScreenStyles} from './styles';
// import {useUtility} from '../../hooks/useUtility';
// import React, {useEffect, useState} from 'react';
// import {navigate} from '../../utils/navigation';
// import {Arrow, Search} from '../../assets/images';
// import {useDispatch, useSelector} from 'react-redux';
// import {authStackEnum} from '../../enums/route.enums';
// import {useTheme} from '../../hooks/DarkMode/Dartheme';
// import {RootState} from '../../redux/store/rootReducer';
// import {contact} from '../../redux/slices/contact.slice';
// import {toUpper} from '../../utils/functions/functions';
// import Header from '../../components/Header/Header.component';
// import useDebouncedSearch from '../../hooks/useDebouncedSearch';
// import Profile from '../../components/Profile/Profile.component';
// import LoadingView from '../../components/Skeleton/Skeleton.component';
// import InputField from '../../components/TextInput/TextInput.component';
// import Contacts from 'react-native-contacts';
// const ContactScreen = () => {
//   const dispatch = useDispatch();
//   const {isConnected} = useUtility();
//   const {theme, currentTheme} = useTheme();
//   const styles = contactScreenStyles(theme);
//   const [search, setSearch] = useState('');
//   const [isSearch, setIsSearch] = useState(true);
//   const [refreshing, setRefreshing] = useState(false);
//   const contactFilter = useSelector(
//     (state: RootState) => state.contact.contactFilter,
//   );
//   const {data, count} = useSelector((state: RootState) => state.contact);
//   const searchQuery = useDebouncedSearch(search, 400);
//   const {loading} = useSelector((state: RootState) => state.loader);

//   useEffect(() => {
//     if (contactFilter?.search?.length) {
//       // dispatch(contact.actions.setEmptyContactList({data: []}));
//       let payload = {
//         page: 1,
//         hasNextPage: false,
//         search: contactFilter.search,
//       };
//       dispatch(contact.actions.setContactFilter(payload));
//       dispatch(contact.actions.fetchContactList(payload));
//     } else {
//       dispatch(contact.actions.setEmptyContactList({data: []}));
//       let payload = {
//         page: 1,
//         hasNextPage: false,
//         search: '',
//       };
//       dispatch(contact.actions.setContactFilter(payload));
//       dispatch(contact.actions.fetchContactList(payload));
//     }
//   }, [searchQuery]);
//   const onClickAddContact = () => {
//     navigate(authStackEnum.ADDCONTACT, {key: 'contactScreen'});
//   };
//   const EmptyListMessage = () => {
//     return (
//       <>
//         {loading ? (
//           <View style={{flex: 1, marginTop: 20}}>
//             <LoadingView />
//           </View>
//         ) : !isConnected ? (
//           <Text style={styles.emptyText}>Please Connect to a network</Text>
//         ) : (
//           <Text style={styles.emptyText}>
//             Oops! We are sorry - No results found
//           </Text>
//         )}
//       </>
//     );
//   };

//   const renderItem = (item: any) => {
//     return (
//       <>
//         <TouchableOpacity
//           style={styles.chatConatiner}
//           onPress={() => {
//             // onClickRenderItem(item);
//           }}>
//           <Profile text={item.name || item.phone_number} />
//           <View style={styles.userDetails}>
//             <Text style={styles.userName}>
//               {toUpper(item.name || item.phone_number)}
//             </Text>
//             <Text style={styles.number}>{item.phone_number}</Text>
//           </View>
//         </TouchableOpacity>
//       </>
//     );
//   };
//   const loadMoredata = () => {
//     if (contactFilter.hasNextPage) {
//       dispatch(
//         contact.actions.fetchContactList({
//           ...contactFilter,
//           page: contactFilter.page + 1,
//         }),
//       );
//     }
//   };
//   const handleSearch = (value: string) => {
//     setSearch(value);
//     const payload = {
//       ...contactFilter,
//       // pageNumber: 1,
//       search: value,
//     };
//     dispatch(contact.actions.setContactFilter(payload));
//   };

//   const onRefresh = () => {
//     setRefreshing(true);
//     setTimeout(() => {
//       setSearch('');
//       dispatch(contact.actions.setEmptyContactList({data: []}));
//       let payload = {
//         page: 1,
//         hasNextPage: false,
//         search: '',
//       };
//       dispatch(contact.actions.setContactFilter(payload));
//       dispatch(contact.actions.fetchContactList(payload));

//       setRefreshing(false);
//     }, 1000);
//   };

//     const [contacts, setContacts] = useState()
//     React.useEffect(() => {
//       if (Platform.OS === 'android') {
//         PermissionsAndroid.request(PermissionsAndroid.PERMISSIONS.READ_CONTACTS, {
//           title: 'Contacts',
//           message: 'ContactsList app would like to access your contacts.',
//           buttonPositive: 'Accept',
//         }).then(value => {
//           if (value === 'granted') {
//             Contacts.getAll().then(setContacts);
//           }
//         });
//       } else {
//         Contacts.getAll().then(setContacts);
//       }
//     }, [])

//   return (
//     <View style={styles.container}>
//       <Header headerText="CONTACTS" onClick={onClickAddContact} />
//       <View style={styles.mainWrap}>
//         <View style={styles.searchBar}>
//           <InputField
//             placeholderTextColor={
//               isSearch ? theme.TEXT_BLACK : theme.PLACEHOLDER_TEXT
//             }
//             editable={isSearch}
//             containerStyle={styles.containerStyle}
//             icon={
//               !isSearch && (
//                 <Arrow
//                   onPress={() => {
//                     setIsSearch(true);
//                     setSearch('');
//                   }}
//                   stroke={currentTheme == 'dark' && '#fff'}
//                 />
//               )
//             }
//             placeholder={!isSearch ? 'Search..' : count + ' ' + 'Contacts'}
//             value={search}
//             onChangeText={value => {
//               handleSearch(value);
//             }}
//             svg={isSearch && <Search />}
//             onPress={() => {
//               setIsSearch(false);
//             }}
//           />
//         </View>
//         <View>
//           <FlatList
//             showsVerticalScrollIndicator={false}
//             keyboardDismissMode={'on-drag'}
//             contentContainerStyle={{paddingBottom: 20}}
//             data={data}
//             renderItem={({item}) => renderItem(item)}
//             keyExtractor={(item, index) => index.toString()}
//             onEndReachedThreshold={0.5}
//             onEndReached={() => {
//               loadMoredata();
//             }}
//             ListEmptyComponent={EmptyListMessage()}
//             refreshControl={
//               !search.length ? (
//                 <RefreshControl
//                   refreshing={refreshing}
//                   onRefresh={onRefresh}
//                   colors={[theme.REFRESH]}
//                   progressBackgroundColor={theme.BACKGROUND}
//                 />
//               ) : undefined
//             }
//           />
//         </View>
//       </View>
//     </View>
//   );
// };

// export default ContactScreen;
