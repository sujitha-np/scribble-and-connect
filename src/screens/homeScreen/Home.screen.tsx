// /* eslint-disable prettier/prettier */i
import {
  AppState,
  FlatList,
  Image,
  Platform,
  RefreshControl,
  SafeAreaView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  detectKeyboardActive,
  formatTime,
  toUpper,
} from '../../utils/functions/functions';
import homeScreenStyles from './styles';
import {io} from 'socket.io-client';
import Sound from 'react-native-sound';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
import {Appconfig} from '../../config/config';
import ModalStructure from './Home.component';
import {navigate} from '../../utils/navigation';
import React, {act, useEffect, useRef, useState, useCallback} from 'react';
import {useUtility} from '../../hooks/useUtility';
import {Filter, Search, Theme, Add, Chat} from '../../assets/images';
('../../assets/images');
import {width} from '../../constants/measurements';
import {chat} from '../../redux/slices/chat.slice';
import {useDispatch, useSelector} from 'react-redux';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {RootState} from '../../redux/store/rootReducer';
import {chatList} from '../../redux/slices/chatList.slice';
import Header from '../../components/Header/Header.component';
import Profile from '../../components/Profile/Profile.component';
import useDebouncedSearch from '../../hooks/useDebouncedSearch';
import LoadingView from '../../components/Skeleton/Skeleton.component';
import InputField from '../../components/TextInput/TextInput.component';
import {filterOptions} from '../../constants/filterOptions';
import {Switch} from 'react-native-switch';
import {C} from '../../constants';
import departmentSlice from '../../redux/slices/department.slice';
import quickAssistSlice from '../../redux/slices/quickAssist.slice';
const HomeScreen = () => {
  const {isConnected} = useUtility();
  const dispatch = useDispatch();
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = homeScreenStyles(theme);
  const chatListData = useSelector((state: RootState) => state.chatList.data);
  const user = useSelector((state: RootState) => state.authSlice.user);
  const departments = useSelector(
    (state: RootState) => state.department.departments,
  );
  const quickAssistKeywords = useSelector(
    (state: RootState) => state.quickAssist.keywords,
  );
  const [deptModalVisible, setDeptModalVisible] = useState(false);
  const [selectedDeptId, setSelectedDeptId] = useState('');
  const [selectedDeptName, setSelectedDeptName] = useState('All departments');
  const [qaModalVisible, setQaModalVisible] = useState(false);
  const [selectedKeyword, setSelectedKeyword] = useState('');
  const socketRef = useRef<any>(null);
  const [search, setSearch] = useState('');
  const [refreshing, setRefreshing] = useState(false);
  const chatListFilter = useSelector(
    (state: RootState) => state.chatList.chatListFilter,
  );
  const buisnessProfile = useSelector(
    (state: RootState) => state.chatList.buisnessProfile,
  );
  const buisnessProfileDetails = useSelector(
    (state: RootState) => state.chatList.buisnessProfileDetails,
  );
  const [active, setActive] = useState(currentTheme === 'light' ? false : true);

  const {loading} = useSelector((state: RootState) => state.loader);
  const searchQuery = useDebouncedSearch(search, 500);

  const chatFilter = useSelector(
    (state: RootState) => state.chatList.chatFilter,
  );
  const {loader} = useSelector((state: RootState) => state.chatList);
  const isKeyboardVisible = detectKeyboardActive();
  const [isVisible, setIsVisible] = useState(false);
  const [addMenuVisible, setAddMenuVisible] = useState(false);

  // Track previous search to only refetch when search actually changes
  const prevSearchRef = React.useRef<string | undefined>(undefined);

  // Fetch departments once on mount
  useEffect(() => {
    dispatch(departmentSlice.actions.fetchDepartments());
    dispatch(quickAssistSlice.actions.fetchKeywords());
  }, []);

  useEffect(() => {
    // Only fetch if searchQuery actually changed
    if (
      prevSearchRef.current === searchQuery &&
      prevSearchRef.current !== undefined
    ) {
      return;
    }

    prevSearchRef.current = searchQuery;

    const payload = {
      page: 1,
      hasNextPage: false,
      search: searchQuery || '',
      filter: chatFilter?.filter || '',
    };

    dispatch(chatList.actions.setEmptyChatList({data: []}));
    dispatch(chatList.actions.setChatFilter(payload));
    dispatch(chatList.actions.fetchChatList(payload));
  }, [searchQuery]); // Only depend on searchQuery
  // removed log

  // Track processed message IDs to prevent duplicates
  const processedMessageIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    const token = user?.token;
    const tenantID = user?.tenantID;

    if (!token || !tenantID) {
      return;
    }

    const socket = io(Appconfig.URL, {
      path: '/socket/', // Add the socket path as shown in web
      auth: {token: token, tenantId: tenantID},
      transports: ['polling', 'websocket'], // Try polling first
      upgrade: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    // Handle AppState changes (foreground/background reconnect)
    const handleAppStateChange = (nextAppState: any) => {
      if (nextAppState === 'active' && socketRef.current && !socketRef.current.connected) {
        console.log('🔌 [Socket-Home] App returned to active state, manually reconnecting socket...');
        socketRef.current.connect();
      }
    };
    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

    socketRef.current = socket;

    // Handle connection
    socket.on('connect', () => {
      socket.emit(
        'joinRoom',
        tenantID,
        (res: {error?: string; room?: string}) => {},
      );
    });

    socket.on('connect_error', err => {
      console.log('Socket connect error:', err);
    });

    socket.on('disconnect', reason => {});

    // Handle new message - matches web implementation
    socket.on(
      'newMessage',
      (data: {
        chatId: string;
        count?: number;
        messageId: string;
        assignedUsers?: string[];
        chatDetails?: any;
        timestamp?: string;
        message?: any;
      }) => {
        console.log('🤖 [Webhook/Chatbot Incoming Message Hit - Home]', JSON.stringify(data, null, 2));
        const {chatId, messageId, chatDetails} = data;

        // Deduplication: Check if we've already processed this message
        if (processedMessageIds.current.has(messageId)) {
          return;
        }

        // Mark as processed
        processedMessageIds.current.add(messageId);

        // Clean up old IDs to prevent memory leak (keep last 1000)
        if (processedMessageIds.current.size > 1000) {
          const idsArray = Array.from(processedMessageIds.current);
          processedMessageIds.current = new Set(idsArray.slice(-1000));
        }

        // If we have chat details, prepend the chat to the list
        if (chatDetails) {
          dispatch(chatList.actions.prependChat(chatDetails));
        } else {
          // Otherwise, refetch the chat list to get updated order
          const payload = {
            page: 1,
            hasNextPage: false,
            isMsgRecieved: true,
          };
          dispatch(chatList.actions.fetchChatList(payload));
        }
      },
    );

    // Handle new chat (for completely new chats)
    socket.on('newChat', (chat: any) => {
      console.log('🤖 [Webhook/Chatbot Incoming Chat Hit - Home]', JSON.stringify(chat, null, 2));
      dispatch(chatList.actions.prependChat(chat));
    });

    // Handle status change
    socket.on('statusChange', (message: any) => {
      console.log('🤖 [Webhook/Chatbot Status Change - Home]', JSON.stringify(message, null, 2));
      dispatch(chat.actions.setStatusUpdate(true));
      dispatch(chat.actions.setChaMessagest(message));
    });

    // Handle last message time update
    socket.on(
      'lastMessageTime',
      (data: {chatId: string; fullDocument: any}) => {},
    );

    // Handle DND status change
    socket.on('dnd', (chatData: any) => {
      const payload = {
        page: 1,
        hasNextPage: false,
      };
      dispatch(chatList.actions.fetchChatList(payload));
    });

    // Periodic health check - verify connection every 30 seconds
    const healthCheckInterval = setInterval(() => {
      if (!socket.connected) {
        socket.connect();
      }
    }, 30000);

    return () => {
      clearInterval(healthCheckInterval);
      appStateSubscription.remove();
      if (socketRef.current) {
        socket.off('connect');
        socket.off('connect_error');
        socket.off('disconnect');
        socket.off('newMessage');
        socket.off('newChat');
        socket.off('statusChange');
        socket.off('lastMessageTime');
        socket.off('dnd');
        socket.disconnect();
        socketRef.current = null;
      }
    };
  }, [user?.token, user?.tenantID, dispatch]);
  const handleSearch = (value: string) => {
    setSearch(value);

    const payload = {
      ...chatFilter,
      search: value,
    };
    dispatch(chatList.actions.setChatFilter(payload));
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

    navigate(authStackEnum.CHAT, {key: item?.chat});

    dispatch(
      chat.actions.setChatFilter({
        page: 1,
        hasNextPage: false,
      }),
    );
  };

  const EmptyListMessage = useCallback(() => {
    return (
      <>
        {loading && loader ? (
          <View style={{flex: 1, marginTop: 20}}>
            <LoadingView />
          </View>
        ) : !isConnected ? (
          <Text style={styles.emptyText}>Please Connect to a network</Text>
        ) : (
          !chatFilter?.flag && (
            <Text style={styles.emptyText}>
              Oops! We are sorry - No results found
            </Text>
          )
        )}
      </>
    );
  }, [loading, loader, isConnected, chatFilter?.flag, theme]);

  const renderItem = useCallback(
    ({item}: {item: any}) => {
      return (
        <>
          <TouchableOpacity
            style={styles.chatConatiner}
            activeOpacity={0.7}
            onPress={() => {
              onClickRenderItem(item);
            }}>
            <Profile
              container={
                item.chat.label?.color
                  ? {borderColor: item.chat.label?.color, borderWidth: 1}
                  : {}
              }
              text={item.chat.name || item.chat.username}
            />
            <View style={styles.userDetails}>
              <Text
                style={styles.userName}
                numberOfLines={1}
                ellipsizeMode="tail">
                {toUpper(item.chat.name || item.chat.username)}
              </Text>
              <View
                style={{flexDirection: 'row', alignItems: 'center', gap: 4}}>
                {item.chat.latestQuickAssistKeyword ? (
                  <Text style={styles.number} numberOfLines={1}>
                    {item.chat.latestQuickAssistKeyword}
                  </Text>
                ) : null}
                <Text
                  style={
                    item.chat.isOpen ? styles.statusOpen : styles.statusClosed
                  }>
                  {item.chat.isOpen ? 'Open' : 'Closed'}
                </Text>
              </View>
            </View>
            <View style={{marginLeft: 'auto'}}>
              {item.chat.last_message_at !== undefined && (
                <Text style={styles.time}>
                  {formatTime(item.chat.last_message_at)}
                </Text>
              )}
              <View>
                {item.messageCount >= 1 && (
                  <View style={styles.countCont}>
                    <Text style={styles.count}>{item.messageCount}</Text>
                  </View>
                )}
              </View>
            </View>
          </TouchableOpacity>
        </>
      );
    },
    [onClickRenderItem, theme],
  );

  const handleMenu = (value: boolean) => {
    setIsVisible(value);
  };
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
  const onClickAddContact = () => {
    // Open quick actions menu under the add contact button
    setAddMenuVisible(prev => !prev);
  };
  // navigate(authStackEnum.ADDCONTACT, {key: 'homeScreen'});

  const onRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      setSearch('');
      SetFilterItem('All');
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
  const [filterItem, SetFilterItem] = useState('All');
  const [visible, setVisible] = useState(false);
  const onclickFilter = (item: string) => {
    dispatch(chatList.actions.setEmptyChatList({data: []}));
    SetFilterItem(item);
    if (item === 'Unread') {
      let payload = {
        ...chatFilter,
        page: 1,
        hasNextPage: false,
        filter: 'unread',
      };
      dispatch(chatList.actions.setChatFilter(payload));
      dispatch(chatList.actions.fetchChatList(payload));
    } else {
      let payload = {
        ...chatFilter,
        page: 1,
        hasNextPage: false,
        filter: '',
      };
      dispatch(chatList.actions.setChatFilter(payload));
      dispatch(chatList.actions.fetchChatList(payload));
    }
  };

  const onSelectDepartment = (deptId: string, deptName: string) => {
    setSelectedDeptId(deptId);
    setSelectedDeptName(deptId ? deptName : 'All departments');
    setDeptModalVisible(false);
    const payload = {
      ...chatFilter,
      page: 1,
      hasNextPage: false,
      endCursor: '',
      departmentId: deptId,
    };
    dispatch(chatList.actions.setEmptyChatList({data: []}));
    dispatch(chatList.actions.setChatFilter(payload));
    dispatch(chatList.actions.fetchChatList(payload));
  };

  const onSelectQuickAssist = (keyword: string) => {
    setSelectedKeyword(keyword);
    setQaModalVisible(false);
    const payload = {
      ...chatFilter,
      page: 1,
      hasNextPage: false,
      endCursor: '',
      quickAssistKeyword: keyword,
    };
    dispatch(chatList.actions.setEmptyChatList({data: []}));
    dispatch(chatList.actions.setChatFilter(payload));
    dispatch(chatList.actions.fetchChatList(payload));
  };
  const renderFilterItem = useCallback(
    ({item}: {item: {item: string}}) => {
      return (
        <TouchableOpacity
          onPress={() => {
            onclickFilter(item.item);
          }}
          style={[
            styles.filterCont,
            {
              backgroundColor:
                item.item === filterItem ? theme.BUTTON_COLOR : '#e3e3e3',
            },
            {
              borderColor:
                item.item === filterItem ? theme.BUTTON_COLOR : theme.ASH,
            },
          ]}>
          <Text
            style={{
              color:
                item.item === filterItem ? theme.WHITE : theme.BUTTON_COLOR,
            }}>
            {item.item}
          </Text>
        </TouchableOpacity>
      );
    },
    [filterItem, theme],
  );
  const [isActive, setIsActive] = useState(false);
  const handleTheme = (value: boolean) => {
    changeTheme(value ? 'dark' : 'light');
  };
  const MenuItems = ({text, title}: {text: string; title: string}) => {
    return (
      <View style={{flexDirection: 'row', padding: 10}}>
        <Text style={styles.title}>{title}</Text>
        <Text style={styles.textStyle}>{text}</Text>
      </View>
    );
  };
  return (
    <SafeAreaView style={styles.container}>
      <Header
        onClick={onClickAddContact}
        onCliclickMenu={value => {
          handleMenu(value);
        }}
        headerText="All Messages"
      />

      {/* Quick actions menu opened from the Add Contact header button */}
      <ModalStructure
        isVisible={addMenuVisible}
        modal={{
          maxHeight: '14%',
          width: width * 0.6,
          marginTop: width * 0.22,
          right: 0,
          left: width * 0.26,
        }}
        onBackground_Press={() => setAddMenuVisible(false)}>
        <View style={{paddingVertical: width * 0.02}}>
          <TouchableOpacity
            onPress={() => {
              setAddMenuVisible(false);
              navigate(authStackEnum.ADDCONTACT, {key: 'homeScreen'});
            }}
            style={{
              paddingHorizontal: width * 0.04,
              paddingVertical: width * 0.03,
              flexDirection: 'row',
              alignItems: 'center',
            }}>
            <Add style={{marginRight: width * 0.02}} />
            <Text
              style={{
                fontSize: 14,
                fontFamily: C.font.Medium,
                fontWeight: '600',
                color: theme.TEXT,
              }}>
              Add Contact
            </Text>
          </TouchableOpacity>
          <View
            style={{
              height: 1,
              backgroundColor: theme.ASH,
              opacity: 0.2,
              marginHorizontal: width * 0.04,
            }}
          />
          <TouchableOpacity
            onPress={() => {
              // TODO: implement New Chat flow if needed
              setAddMenuVisible(false);
              navigate(authStackEnum.ADDCONTACT, {
                key: 'homeScreen',
                mode: 'newChat',
              });
            }}
            style={{
              paddingHorizontal: width * 0.04,
              paddingVertical: width * 0.03,
              flexDirection: 'row',
              alignItems: 'center',
            }}>
            <Chat style={{marginRight: width * 0.02}} />
            <Text
              style={{
                fontSize: 14,
                fontWeight: '600',
                color: theme.TEXT,
                fontFamily: C.font.Medium,
              }}>
              New Chat
            </Text>
          </TouchableOpacity>
        </View>
      </ModalStructure>
      <ModalStructure
        isVisible={isVisible}
        modal={{maxHeight: '10%', width: width * 0.7, marginTop: width * 0.3}}
        onBackground_Press={() => {
          setIsVisible(false);
        }}>
        <View style={{padding: width * 0.04}}>
          <TouchableOpacity
            onPress={() => {
              navigate(authStackEnum.PROFILE, {screens: 'settings', data: ''});
              setIsActive(!isActive);
              setIsVisible(false);
            }}
            style={styles.profileCont}>
            {buisnessProfile.data && (
              <Image
                style={{
                  width: width * 0.08,
                  height: width * 0.08,
                  resizeMode: 'contain',
                  borderRadius: 100,
                }}
                source={{
                  uri: (buisnessProfile?.data as any)?.[0]?.profile_picture_url,
                }}
              />
            )}
            <Text style={styles.profileText}>Business Profile</Text>
          </TouchableOpacity>
        </View>
      </ModalStructure>
      <View style={styles.mainWrap}>
        <View
          style={[
            styles.searchBar,
            isKeyboardVisible ? {marginBottom: 12} : {marginBottom: 0},
          ]}>
          <InputField
            inputStyle={styles.inputStyle}
            placeholderTextColor={theme.GRAY_LIGHT}
            containerStyle={styles.containerStyle}
            icon={<Search />}
            placeholder="Search.."
            value={search}
            onChangeText={value => {
              handleSearch(value);
            }}
          />
          <TouchableOpacity
            onPress={() => {
              setVisible(!visible);
            }}>
            <Filter />
          </TouchableOpacity>
        </View>
        {visible && (
          <View style={styles.filterOpt}>
            <FlatList
              horizontal
              data={filterOptions}
              renderItem={renderFilterItem}
              keyExtractor={item => item.item}
            />
          </View>
        )}
        {/* Department + Quick Assist filter row */}
        <View style={styles.filterRow}>
          {/* Department selector */}
          <TouchableOpacity
            onPress={() => setDeptModalVisible(true)}
            style={styles.deptSelector}>
            <Text style={styles.deptLabel}>Department</Text>
            <View style={styles.deptValueRow}>
              <Text style={styles.deptSelectorText} numberOfLines={1}>
                {selectedDeptName}
              </Text>
              <Text style={styles.deptChevron}>▼</Text>
            </View>
          </TouchableOpacity>
          {/* Quick Assist selector */}
          <TouchableOpacity
            onPress={() => setQaModalVisible(true)}
            style={styles.deptSelector}>
            <Text style={styles.deptLabel}>Quick assist</Text>
            <View style={styles.deptValueRow}>
              <Text style={styles.deptSelectorText} numberOfLines={1}>
                {selectedKeyword || 'All quick assists'}
              </Text>
              <Text style={styles.deptChevron}>▼</Text>
            </View>
          </TouchableOpacity>
        </View>
        {/* Department picker modal */}
        <ModalStructure
          isVisible={deptModalVisible}
          modal={{
            maxHeight: '40%',
            width: width * 0.7,
            marginTop: Platform.OS === 'ios' ? width * 0.61 : width * 0.5,
            marginLeft: width * 0.08,
          }}
          onBackground_Press={() => setDeptModalVisible(false)}>
          <View style={{paddingVertical: 8}}>
            <TouchableOpacity
              onPress={() => onSelectDepartment('', 'All departments')}
              style={[
                styles.deptItem,
                !selectedDeptId && {backgroundColor: 'rgba(0,0,0,0.06)'},
              ]}>
              <Text style={styles.deptItemText}>All departments</Text>
            </TouchableOpacity>
            <FlatList
              data={departments}
              keyExtractor={dep => dep._id}
              renderItem={({item}) => (
                <TouchableOpacity
                  onPress={() => onSelectDepartment(item._id, item.name)}
                  style={[
                    styles.deptItem,
                    selectedDeptId === item._id && {
                      backgroundColor: 'rgba(0,0,0,0.06)',
                    },
                  ]}>
                  <Text style={styles.deptItemText}>{item.name}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </ModalStructure>
        {/* Quick Assist picker modal */}
        <ModalStructure
          isVisible={qaModalVisible}
          modal={{
            maxHeight: '40%',
            width: width * 0.5,
            marginTop: Platform.OS === 'ios' ? width * 0.61 : width * 0.5,
            marginLeft: width * 0.45,
          }}
          onBackground_Press={() => setQaModalVisible(false)}>
          <View style={{paddingVertical: 8}}>
            <TouchableOpacity
              onPress={() => onSelectQuickAssist('')}
              style={[
                styles.deptItem,
                !selectedKeyword && {backgroundColor: 'rgba(0,0,0,0.06)'},
              ]}>
              <Text style={styles.deptItemText}>All quick assists</Text>
            </TouchableOpacity>
            <FlatList
              data={quickAssistKeywords}
              keyExtractor={kw => kw._id}
              renderItem={({item}) => (
                <TouchableOpacity
                  onPress={() => onSelectQuickAssist(item.keyword)}
                  style={[
                    styles.deptItem,
                    selectedKeyword === item.keyword && {
                      backgroundColor: 'rgba(0,0,0,0.06)',
                    },
                  ]}>
                  <Text style={styles.deptItemText}>{item.keyword}</Text>
                </TouchableOpacity>
              )}
            />
          </View>
        </ModalStructure>
        <View style={styles.list}>
          <FlatList
            showsVerticalScrollIndicator={false}
            keyboardDismissMode={'on-drag'}
            contentContainerStyle={{paddingBottom: 20}}
            data={chatListData}
            renderItem={renderItem}
            keyExtractor={(item, index) => item?.chat?._id || index.toString()}
            onEndReachedThreshold={0.5}
            onEndReached={() => {
              loadMoredata();
            }}
            ListEmptyComponent={EmptyListMessage}
            initialNumToRender={15}
            maxToRenderPerBatch={10}
            windowSize={10}
            removeClippedSubviews={true}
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
      </View>
    </SafeAreaView>
  );
};

export default HomeScreen;
