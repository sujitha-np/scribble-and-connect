import {
  Alert,
  AppState,
  BackHandler,
  FlatList,
  Image,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {C} from '../../constants';
import Modal from 'react-native-modal';
import {io, Socket} from 'socket.io-client';
import {Appconfig} from '../../config/config';
import FastImage from 'react-native-fast-image';
import React, {useEffect, useRef, useState} from 'react';
import {navigate} from '../../utils/navigation';
import {chat} from '../../redux/slices/chat.slice';
import {useDispatch, useSelector} from 'react-redux';
import {authStackEnum} from '../../enums/route.enums';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {dgl, width} from '../../constants/measurements';
import {RootState} from '../../redux/store/rootReducer';
import {toUpper} from '../../utils/functions/functions';
import {ScrollView} from 'react-native-gesture-handler';
import {uploadToMetaRequest} from '../../services/api/chatRequests';
import Button from '../../components/Button/Button.component';
import {useNavigation, useRoute} from '@react-navigation/native';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
import {useUploadMediaFiles} from '../../hooks/useUploadMediaFiles';
import {
  Arrow,
  Cancel,
  Play,
  RightArrow,
  Search,
  WhiteArrow,
} from '../../assets/images';
import {mediaUpload} from '../../redux/slices/mediaUpload.slice';
import InputField from '../../components/TextInput/TextInput.component';
interface item {
  id: string;
  type: string;
  text: string;
}
interface mediaTemplate {
  uri?: string;
  path?: string;
  name?: string;
  type?: string;
}

export const SelectedItemList = ({
  selectedItems,
  toggleSelection,
  styles,
  CancelIcon,
}) => {
  return (
    <FlatList
      horizontal
      showsVerticalScrollIndicator={false}
      data={selectedItems}
      keyExtractor={(item, index) => index.toString()}
      renderItem={({item}) => (
        <TouchableOpacity
          onPress={() => toggleSelection(item)}
          style={styles.catLogContainer1}>
          {CancelIcon && (
            <CancelIcon
              style={{position: 'absolute', top: 0, right: 0, zIndex: 1}}
            />
          )}
          <Image
            resizeMode="cover"
            source={{uri: item?.image_url}}
            width={60}
            height={60}
            style={{borderRadius: 10}}
          />
          <Text
            style={[
              styles.bodyText1,
              {width: width * 0.13, textAlign: 'center'},
            ]}>
            {item.name}
          </Text>
        </TouchableOpacity>
      )}
    />
  );
};

const Template = () => {
  const {key} = useRoute().params;
  const dispatch = useDispatch();
  const {uploadDocument} = useUploadMediaFiles();
  const {theme, currentTheme} = useTheme();
  const styles = templateStyles(theme);
  const navigation = useNavigation();
  const [visible, setVisible] = useState(false);
  const templates = useSelector((state: RootState) => state.chat.templates);
  const catalog = useSelector((state: RootState) => state.chat.catalog);
  const user = useSelector((state: RootState) => state.authSlice.user);
  const mediaTemplate: mediaTemplate | null = useSelector(
    (state: RootState) => state.chat.mediaTemplate,
  );
  const chatMessages = useSelector((state: RootState) => state.chat.data);
  const buisnessProfileDetails = useSelector((state: RootState) => state.chatList?.buisnessProfileDetails);
  const buisnessProfile = useSelector((state: RootState) => state.chatList?.buisnessProfile);

  const [data, setData] = useState();
  const [updatedString, setUpdatedString] = useState('');
  const [active, setSActive] = useState(false);
  const [search, setSearch] = useState('');

  const getPhoneNumberId = () => {
    if (key?.phone_number_id) return key.phone_number_id;
    if (key?.accountId) return key.accountId;
    
    // Fallback to chat messages
    if (chatMessages && Array.isArray(chatMessages)) {
      for (const group of chatMessages) {
        if (group?.messages && Array.isArray(group.messages)) {
          for (const msg of group.messages) {
            if (msg?.phone_number_id) {
              return msg.phone_number_id;
            }
          }
        }
      }
    }

    // Fallback to business details
    if (buisnessProfileDetails) {
      if ((buisnessProfileDetails as any).phone_number_id) return (buisnessProfileDetails as any).phone_number_id;
      if ((buisnessProfileDetails as any).id) return (buisnessProfileDetails as any).id;
      if ((buisnessProfileDetails as any).accountId) return (buisnessProfileDetails as any).accountId;
    }

    // Fallback to business profile data
    const profileData = (buisnessProfile as any)?.data;
    if (profileData && Array.isArray(profileData) && profileData.length > 0) {
      if (profileData[0]?.phone_number_id) return profileData[0].phone_number_id;
      if (profileData[0]?.id) return profileData[0].id;
      if (profileData[0]?.accountId) return profileData[0].accountId;
    }

    return '';
  };

  const [isCatalog, setIsCatalog] = useState(false);
  const [filteredData, setFilteredData] = useState(catalog);
  
  // Socket reference for sending templates
  const socketRef = useRef<Socket | null>(null);

  useEffect(() => {
    setFilteredData(catalog);
  }, [catalog]);

  // Initialize socket connection for template sending
  useEffect(() => {
    const token = user?.token;
    const tenantID = user?.tenantID;

    if (!token || !tenantID) {
      console.log('📡 [Template] Missing auth credentials for socket');
      return;
    }

    console.log('📡 [Template] Initializing socket connection for templates');
    
    const socket = io(Appconfig.URL, {
      path: '/socket/',
      auth: {token: token, tenantId: tenantID},
      transports: ['polling', 'websocket'],
      upgrade: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
    });

    // Handle AppState changes (foreground/background reconnect)
    const handleAppStateChange = (nextAppState: any) => {
      if (nextAppState === 'active' && socketRef.current && !socketRef.current.connected) {
        console.log('📡 [Template] App returned to active state, manually reconnecting socket...');
        socketRef.current.connect();
      }
    };
    const appStateSubscription = AppState.addEventListener('change', handleAppStateChange);

    socketRef.current = socket;

    socket.on('connect', () => {
      console.log('📡 [Template] Socket connected:', socket.id);
      socket.emit('joinRoom', tenantID, (res: {error?: string; room?: string}) => {
        if (res?.room) {
          console.log('📡 [Template] Joined room:', res.room);
        } else if (res?.error) {
          console.log('📡 [Template] Room join error:', res.error);
        }
      });
    });

    socket.on('connect_error', (err) => {
      console.log('📡 [Template] Socket connection error:', err.message);
    });

    return () => {
      appStateSubscription.remove();
      if (socketRef.current) {
        console.log('📡 [Template] Cleaning up socket connection');
        socket.off('connect');
        socket.off('connect_error');
        socket.disconnect();
        socketRef.current = null;
      }
    };
  }, [user?.token, user?.tenantID]);


  useEffect(() => {
    setVisible(true);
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

  const handlePress = async () => {
    await setVisible(false);
    navigation.goBack();
    setIsCatalog(false);
  };
  const handleModalHide = () => {
    // Only navigate away AFTER animation finishes
    // navigation.goBack();
    // setIsCatalog(false);
  };
  const [selectedId, setSelectedId] = useState('');
  const renderItem = (item: any) => {
    return (
      <View style={[styles.btn]}>
        <Pressable
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
          }}
          onPress={() => {
            setSelectedId(item.id);
            setData(item);
          }}>
          <View style={[styles.circle, {}]}>
            {selectedId === item.id && (
              <View
                style={[
                  styles.circle2,
                  {
                    backgroundColor:
                      item.id === selectedId
                        ? theme.TEXT_BLACK
                        : theme.BACKGROUND,
                  },
                ]}
              />
            )}
          </View>

          <Text style={styles.name}>{toUpper(item.name)}</Text>
        </Pressable>
        <Pressable
          disabled={selectedId ? false : true}
          onPress={() => {
            setVisible(false);
          }}
          style={styles.arrow}>
          {currentTheme === 'dark' ? <WhiteArrow /> : <RightArrow />}
        </Pressable>
      </View>
    );
  };
  const renderTemplateItem = (item: any) => {
    return (
      <View>
        <Text style={styles.templateType}>
          {item.type[0] + item.type.slice(1).toLowerCase()}
        </Text>
        {item.type === 'HEADER' ? (
          <View
            style={[
              styles.headerCont,

              {
                height:
                  mediaTemplate === null
                    ? width * 0.3
                    : item.format === 'DOCUMENT'
                    ? width * 0.3
                    : width * 0.4,
              },
            ]}>
            {item.format !== 'TEXT' ? (
              <>
                {mediaTemplate === null ? (
                  <TouchableOpacity
                    onPress={() => {
                      uploadDocument(item.format, 'template');
                    }}
                    style={styles.upload}>
                    <Text style={styles.uploadText}>Upload a file</Text>
                  </TouchableOpacity>
                ) : (
                  <View
                    style={[
                      styles.imageUpload,
                      {
                        backgroundColor:
                          item.format === 'IMAGE'
                            ? 'rgba(0, 0, 0, 0.09)'
                            : 'transparent',
                      },
                    ]}>
                    <TouchableOpacity
                      hitSlop={{top: 15, bottom: 15, left: 15, right: 15}}
                      style={{marginLeft: 'auto'}}
                      onPress={() => {
                        dispatch(chat.actions.setMediaTemplate(null));
                      }}>
                      <Cancel />
                    </TouchableOpacity>

                    {item.format === 'IMAGE' ? (
                      <FastImage
                        source={{
                          uri:
                            mediaTemplate?.path?.startsWith('file://') ||
                            mediaTemplate?.path?.startsWith('content://') ||
                            mediaTemplate?.path?.startsWith('http')
                              ? mediaTemplate.path
                              : `file://${mediaTemplate?.path}`,
                        }}
                        style={styles.image}
                        resizeMode={FastImage.resizeMode.contain}
                      />
                    ) : item.format === 'DOCUMENT' ? (
                      <View style={{paddingHorizontal: width * 0.023}}>
                        <View style={styles.pdfContanier}>
                          <Image
                            resizeMode="contain"
                            style={{
                              width: width * 0.07,
                              height: width * 0.07, // height: width / 4.2,
                            }}
                            source={C.images.chat.pdf}
                          />
                          <Text numberOfLines={1} style={styles.pdf}>
                            {mediaTemplate.name}
                          </Text>
                        </View>
                      </View>
                    ) : (
                      <TouchableOpacity
                        onPress={() => {
                          navigate(authStackEnum.VIDEO, {
                            data: mediaTemplate.path,
                          });
                        }}
                        style={styles.video}>
                        <View style={styles.videoCont}>
                          <Play width={width * 0.1} height={width * 0.1} />
                        </View>
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </>
            ) : (
              <Text style={styles.uploadText}>{item.text}</Text>
            )}
          </View>
        ) : item.type === 'BODY' ? (
          <>
            <View style={styles.headerCont}>
              <Text style={styles.bodyText}>
                {processText(item.text, 'body')}
              </Text>
            </View>
            <View>
              {fields.map((field, index) => (
                <View
                  style={[
                    styles.container1,
                    {
                      borderColor:
                        active &&
                        isBodyFieldsFilled() &&
                        field?.text.length === 0
                          ? 'red'
                          : theme.LIGHT_BORDER,
                    },
                  ]}
                  key={index}>
                  <TextInput
                    placeholderTextColor={theme.LIGHT_BORDER}
                    style={styles.inputStyle}
                    value={field.text}
                    onChangeText={value => handleInputChange(field.id, value)}
                    placeholder={field.id}
                  />
                </View>
              ))}
            </View>
          </>
        ) : item.type === 'FOOTER' ? (
          <View style={styles.headerCont}>
            <Text style={styles.bodyText}>{item.text}</Text>
          </View>
        ) : item.type === 'BUTTONS' ? (
          <View
            style={[
              styles.headerCont,
              {alignItems: 'baseline', paddingBottom: 20},
            ]}>
            {item?.buttons.map((item: any) => {
              return (
                <View style={{}}>
                  <Text style={[styles.bodyText, styles.btnText]}>
                    Type : {item.type}
                  </Text>
                  <View style={styles.buttns}>
                    <Text style={styles.buttonType}>{item.text}</Text>
                  </View>

                  <Text style={[styles.bodyText]}>
                    {item.type !== 'URL'
                      ? item[item.type.toLowerCase()]
                      : processText(item[item.type.toLowerCase()], 'url')}
                  </Text>
                  {item.type === 'URL' &&
                    handleUrlDynamicField(item[item.type.toLowerCase()]) && (
                      <View>
                        {btnFields?.map((field, index) => {
                          return (
                            <View
                              style={[
                                styles.container1,
                                styles.btnContainer,
                                // {borderColor: 'red'},
                                {
                                  borderColor:
                                    active && !field?.text
                                      ? 'red'
                                      : theme.LIGHT_BORDER,
                                },
                                {alignSelf: 'center', marginLeft: width * 0.05},
                              ]}
                              key={index}>
                              <TextInput
                                placeholderTextColor={theme.LIGHT_BORDER}
                                style={[styles.inputStyle, {width: '80%'}]}
                                value={field.text}
                                onChangeText={value =>
                                  handleBtnInputChange(field.id, value)
                                }
                                placeholder={field.id}
                              />
                            </View>
                          );
                        })}
                      </View>
                    )}
                </View>
              );
            })}
          </View>
        ) : null}
      </View>
    );
  };
  const onClickProducts = () => {
    dispatch(chat.actions.fetchCatalog());
    setIsCatalog(true);
  };

  const [fields, setFields] = useState([]);
  const [btnFields, setBtnFields] = useState([]);
  const [btnText, setBtnText] = useState();
  // Extract variable fields like {{1}}, {{2}}, etc.
  const extractVariables = (str: string, key: string) => {
    const regex = /{{(\d+)}}/g;
    const matches = [...str.matchAll(regex)];
    if (key === 'body') {
      return matches.map(match => ({
        id: match[0],
        type: 'text',
        text: '',
      }));
    } else {
      return matches.map(match => ({
        id: match[0],
        type: 'payload',
        payload: '',
      }));
    }
  };
  const [headerType, setHeaderType] = useState();
  const [index, setIndex] = useState(0);
  useEffect(() => {
    data?.components.forEach((item: any) => {
      if (item.type === 'BODY') {
        const variables = extractVariables(item.text, 'body');
        setFields(variables);
        setUpdatedString(item.text);
      } else if (item.type === 'BUTTONS') {
        let count = 0;
        item.buttons.forEach(i => {
          count++;
          if (i.type === 'URL') {
            const regex = /{{\d+}}/g; // Regular expression to match patterns like {{1}}, {{2}}, etc.
            const test = regex.test(i.url);
            if (test) {
              setIndex(count - 1);
              const variables = extractVariables(i.url, 'url');
              setBtnFields(variables);
              setBtnText(i);
            }
          }
        });
      } else if (item.type === 'HEADER') {
        setHeaderType(item.format);
      }
    });
  }, [data]);
  const handleUrlDynamicField = (url: string) => {
    const regex = /{{\d+}}/g; // Regular expression to match patterns like {{1}}, {{2}}, etc.
    return regex.test(url);
  };

  const handleInputChange = (id: string, value: string) => {
    setFields(prevFields =>
      prevFields.map(field =>
        field.id === id ? {...field, text: value} : field,
      ),
    );
  };
  const handleBtnInputChange = (id: string, value: string) => {
    setBtnFields(prevFields =>
      prevFields.map(field =>
        field.id === id ? {...field, text: value} : field,
      ),
    );
  };

  const processText = (text: string, key: string) => {
    const regex = /{{(\d+)}}/g;
    let field = key === 'body' ? fields : btnFields;
    field.forEach((item: item) => {
      const placeholder = item.id;
      const replacement = item.text || placeholder;
      text = text.split(placeholder).join(replacement);
    });
    return text;
  };
  const isBodyFieldsFilled = () => {
    return fields.some(ele => {
      return ele.text.length === 0; // Return true if any field's text is empty
    });
  };

  const onClickSendTemplate = async () => {
    if (
      data?.sub_category === 'PRODUCT_MESSAGE' &&
      selectedItems.length === 0
    ) {
      return Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'At least select one product',
      });
    }

    setSActive(true);
    if (
      headerType !== undefined &&
      headerType !== 'TEXT' &&
      mediaTemplate === null
    ) {
      return Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Please upload file',
      });
    }
    let isFilled = await isBodyFieldsFilled();
    if (isFilled) {
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Validation Error',
        textBody: 'Please fill in all template fields before sending.',
      });
      return false;
    }

    // Check socket connection
    const socketConnected = socketRef.current?.connected;
    
    if (!socketConnected) {
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Connection Error',
        textBody: 'Please check your connection and try again.',
      });
      return;
    }

    const socket = socketRef.current;
    const hasMedia = mediaTemplate !== null;
    let headerAssetId: string | null = null;

    console.log('📡 [Template] Starting template send flow:', {
      hasMedia,
      socketConnected,
      headerType,
    });

    // Step 1: If there's media, upload to Meta first to get uploadAssetId
    if (hasMedia) {
      console.log('📤 [Template] Uploading media to Meta...');
      
      Toast.show({
        type: ALERT_TYPE.INFO,
        title: 'Uploading file...',
      });

      const fileData = {
        uri: mediaTemplate?.uri || mediaTemplate?.path || '',
        name: mediaTemplate?.name || mediaTemplate?.path?.replace(/^.*[\\/]/, '') || 'file',
        type: mediaTemplate?.type || mediaTemplate?.mime || 'application/octet-stream',
      };

      headerAssetId = await uploadToMetaRequest(fileData, getPhoneNumberId());

      if (!headerAssetId) {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: 'Upload Failed',
          textBody: 'Failed to upload media. Please try again.',
        });
        return;
      }

      console.log('✅ [Template] Got uploadAssetId:', headerAssetId);
    }

    // Step 2: Build the template payload for socket - matching web app format
    console.log('📡 [Template] Building socket payload...');

    // Build components array matching Meta/WhatsApp format
    const components: any[] = [];

    // Header component
    if (headerType && headerType !== 'TEXT') {
      // Media header - use the uploadAssetId
      if (headerAssetId) {
        const headerTypeLC = headerType.toLowerCase();
        components.push({
          type: 'header',
          parameters: [{
            type: headerTypeLC,
            [headerTypeLC]: { id: headerAssetId }
          }]
        });
      }
    } else if (headerType === 'TEXT') {
      // Text header with variables (if any)
      // Note: text headers usually don't have parameters unless there are variables
    }

    // Body component with variables
    if (fields && fields.length > 0) {
      components.push({
        type: 'body',
        parameters: fields.map((field: any) => ({ 
          type: 'text', 
          text: field.text || '' 
        }))
      });
    }

    // Button component (URL button with dynamic parameter)
    if (btnText && btnFields && btnFields.length > 0) {
      components.push({
        type: 'button',
        sub_type: 'url',
        index: index,
        parameters: [{ 
          type: 'text', 
          text: btnFields[0]?.payload || btnFields[0]?.text || '' 
        }]
      });
    }

    // Build the socket payload matching web app format
    const templatePayload: any = {
      type: 'template',
      to: key?.phone_number,
      chatId: key?._id,
      phone_number_id: getPhoneNumberId(),
      message: {
        name: data?.name,
        // language: typeof data?.language === 'object' && data?.language ? data?.language : { code: data?.language || 'en' },
        components: components,
        // isProductMsg: selectedItems && selectedItems.length > 0 ? true : false,
        ...(selectedItems && selectedItems.length > 0 ? { products: selectedItems } : {}),
      },
    };


    // Step 3: Send via socket
    Toast.show({
      type: ALERT_TYPE.INFO,
      title: 'Sending template...',
    });

    const sendPromise = new Promise<{success: boolean; data?: any; error?: string}>((resolve) => {
      const timeoutId = setTimeout(() => {
        console.log('📡 [Template] Socket send timeout after 15s');
        resolve({success: false, error: 'timeout'});
      }, 15000);

      socket?.emit('message:send', templatePayload, (res: any) => {
        clearTimeout(timeoutId);
        console.log('📡 [Template] Socket response:', JSON.stringify(res, null, 2));
        
        if (!res || !res.success) {
          console.log('📡 [Template] Socket send failed:', res);
          
          if (res?.code === 'RATE_LIMITED') {
            Toast.show({
              type: ALERT_TYPE.DANGER,
              title: 'Rate Limited',
              textBody: `Please retry in ${res.retryAfterMs}ms`,
            });
            resolve({success: false, error: 'rate_limited'});
          } else if (res?.code === 'OVERLOADED') {
            Toast.show({
              type: ALERT_TYPE.DANGER,
              title: 'Server Overloaded',
              textBody: 'Please try again later.',
            });
            resolve({success: false, error: 'overloaded'});
          } else {
            resolve({success: false, error: res?.message || 'unknown'});
          }
        } else {
          console.log('✅ [Template] Socket send success!');
          resolve({success: true, data: res.data});
        }
      });
    });

    const result = await sendPromise;
    
    if (result.success) {
      // Add the sent message to chat state
      let messageData = {...result.data};
      
      // Ensure message_type is set
      if (!messageData.message_type) {
        messageData.message_type = 'template';
      }
      
      // Ensure createdAt exists
      if (!messageData.createdAt) {
        messageData.createdAt = messageData.created_at ?? new Date().toISOString();
      }

      dispatch(chat.actions.setChatFlag(true));
      dispatch(chat.actions.setChaMessagest(messageData));
      dispatch(chat.actions.setMediaTemplate(null));
      dispatch(mediaUpload.actions.setMediaUpload([]));
      
      Toast.show({
        type: ALERT_TYPE.SUCCESS,
        title: 'Template sent successfully',
      });
      
      // Navigate back to chat screen
      navigate(authStackEnum.CHAT, {key: key});
      return;
    }
    
    // Socket failed - show error
    Toast.show({
      type: ALERT_TYPE.DANGER,
      title: 'Failed to send template',
      textBody: result.error || 'Please try again',
    });
  };

  useEffect(() => {
    const backAction = () => {
      return true; // Prevent default back behavior
    };

    const backHandler = BackHandler.addEventListener(
      'hardwareBackPress',
      backAction,
    );

    return () => backHandler.remove(); // Cleanup
  }, []);
  const [selectedItem, setSelectedItem] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);

  const toggleSelection = item => {
    const exists = selectedItems.find(i => i.id === item.id);
    if (exists) {
      setSelectedItems(selectedItems.filter(i => i.id !== item.id));
    } else {
      const newItem = {
        id: item.id,
        name: item.name,
        image_url: item.image_url,
        price: item?.price,
        retailer_id: item?.retailer_id,
      };
      setSelectedItems([...selectedItems, newItem]);
    }
  };

  const isSelected = id => selectedItems.some(i => i.id === id);

  const renderCatalogItem = item => {
    return (
      <TouchableOpacity
        style={[
          styles.item,
          isSelected(item.id) && styles.selectedItem,
          styles.catLogContainer,
        ]}
        onPress={() => toggleSelection(item)}
        style={styles.catLogContainer}>
        <Image
          resizeMode="cover"
          source={{uri: item?.image_url}}
          width={100}
          height={150}
        />
        <Text style={styles.bodyText1}>{item.name}</Text>
        <Text style={styles.bodyText1}>{item.price}</Text>
      </TouchableOpacity>
    );
  };

  const handleSearch = (text: string) => {
    setSearch(text);
    const filtered = catalog.filter(item =>
      item.name.toLowerCase().includes(text.toLowerCase()),
    );
    setFilteredData(filtered);
  };

  return (
    <SafeAreaView style={styles.container}>
      {!visible && (
        <View
          style={{
            flex: 1,
            width: '88%',
            alignSelf: 'center',
          }}>
          <View style={styles.header}>
            {/* <Arrow  /> */}
            <Arrow
              onPress={() => navigation.goBack()}
              stroke={currentTheme == 'dark' && '#fff'}
            />
            <Text style={styles.headerText}>{data?.name}</Text>
          </View>
          <ScrollView showsVerticalScrollIndicator={false} style={{flex: 1}}>
            <FlatList
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{
                flexGrow: 1,
              }}
              data={data?.components}
              renderItem={({item}) => renderTemplateItem(item)}
              keyExtractor={(item, index) => index.toString()}
            />
            {data?.sub_category === 'PRODUCT_MESSAGE' && (
              <View style={styles.btnCont}>
                <SelectedItemList
                  selectedItems={selectedItems}
                  toggleSelection={toggleSelection}
                  styles={styles}
                  CancelIcon={Cancel}
                />
                <Button
                  onPress={onClickProducts}
                  container={{width: '40%'}}
                  ButtonText={'View Products'}
                />
              </View>
            )}
            {/* {data?.sub_category === 'PRODUCT_MESSAGE' ?} */}
            <View style={styles.btnCont}>
              <Button
                onPress={onClickSendTemplate}
                container={{width: '100%'}}
                ButtonText={'Send'}
              />
            </View>
          </ScrollView>
        </View>
      )}
      <Modal
        // onRequestClose={() => {
        //   console.log('back');
        // }}
        isVisible={visible || isCatalog ? true : false}
        onBackButtonPress={handlePress}
        onBackdropPress={handlePress}
        backdropColor="rgba(0, 0, 0, 0.5)"
        backdropOpacity={0.1}
        useNativeDriver={true}
        animationInTiming={1000}
        animationOutTiming={1000}
        backdropTransitionInTiming={800}
        backdropTransitionOutTiming={800}
        animationIn="slideInUp"
        animationOut="slideOutDown"
        // onModalHide={handleModalHide}
        style={[styles.modal]}>
        <View
          style={[styles.modalContainer, {width: isCatalog ? '85%' : '95%'}]}>
          {!isCatalog ? (
            <>
              <TouchableOpacity onPress={handlePress}>
                <View style={styles.conatiner} />
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => {
                  handlePress();
                  // setVisible(false);

                  // // Optional: delay cleanup logic until after animation
                  // // setTimeout(() => {
                  // setIsCatalog(false);
                  // }, 500); // Half of your animationOutTiming
                }}
                style={styles.header}>
                <Arrow stroke={currentTheme == 'dark' && '#fff'} />
                <Text style={styles.headerText}>TEMPLATES</Text>
              </TouchableOpacity>

              <View style={{flex: 1}}>
                <FlatList
                  showsVerticalScrollIndicator={false}
                  contentContainerStyle={{
                    flexGrow: 1,
                  }}
                  data={templates?.data}
                  renderItem={({item}) => renderItem(item)}
                  keyExtractor={(item, index) => index.toString()}
                />
              </View>
            </>
          ) : (
            <View
              style={{
                flex: 1,
                justifyContent: 'center',
              }}>
              <InputField
                placeholderTextColor={theme.TEXT_BLACK}
                placeholder={'Search..'}
                value={search}
                onChangeText={value => {
                  handleSearch(value);
                }}
                svg={<Search />}
                onPress={() => {}}
              />

              {selectedItems.length > 0 && (
                <View style={styles.selectedBox}>
                  <Text style={styles.bodyText}>Selected Items:</Text>
                  <SelectedItemList
                    selectedItems={selectedItems}
                    toggleSelection={toggleSelection}
                    styles={styles}
                    CancelIcon={Cancel}
                  />
                </View>
              )}

              <FlatList
                numColumns={2}
                showsVerticalScrollIndicator={false}
                contentContainerStyle={{
                  flexGrow: 1,
                }}
                data={filteredData}
                renderItem={({item}) => renderCatalogItem(item)}
                keyExtractor={(item, index) => index.toString()}
              />
              {selectedItems.length > 0 && (
                <View style={{bottom: 0}}>
                  <Button
                    onPress={() => {
                      setIsCatalog(false);
                    }}
                    container={{width: '100%'}}
                    ButtonText={'Submit'}
                  />
                </View>
              )}
            </View>
          )}
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Template;

export const templateStyles = (theme: any) =>
  StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: theme.BACKGROUND,
    },
    modal: {
      margin: 0,
      backgroundColor: theme.BACKGROUND,
      borderWidth: 1,
      borderColor: theme.BORDER,
      marginTop: width * 0.2,
      borderTopEndRadius: 32,
      borderTopLeftRadius: 32,
      flex: 1,
    },
    conatiner: {
      width: width * 0.13,
      height: width * 0.01,
      backgroundColor: theme.SMOKE,
      alignSelf: 'center',
      borderRadius: 20,
    },
    modalContainer: {
      flex: 1,
      overflow: 'scroll',
      paddingTop: width * 0.02,
      // width: '95%',
      alignSelf: 'center',
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      marginTop: width * 0.13,
      paddingBottom: width * 0.015,
    },
    headerText: {
      color: theme.TEXTCOLOR,
      fontSize: 17,
      fontFamily: C.font.SemiBold,
      alignItems: 'center',
      textAlign: 'center',
      paddingHorizontal: width * 0.04,
    },
    circle: {
      width: width * 0.04,
      height: width * 0.04,
      borderRadius: 100,
      borderWidth: 1,
      borderColor: theme.TEXT_BLACK,
      alignItems: 'center',
      justifyContent: 'center',
    },
    circle2: {
      width: width * 0.028,
      height: width * 0.028,
      borderRadius: 100,
      borderWidth: 1,
      borderColor: theme.TEXT_BLACK,
    },
    arrow: {
      marginLeft: 'auto',
      right: width * 0.02,
    },
    btn: {
      flexDirection: 'row',
      marginVertical: width * 0.01,
      alignItems: 'center',
      paddingBottom: width * 0.044,
    },
    name: {
      fontSize: 16,
      fontFamily: C.font.Medium,
      paddingHorizontal: width * 0.04,
      color: theme.TEXT_BLACK,
    },
    templateType: {
      fontSize: 15,
      fontFamily: C.font.Medium,
      color: theme.TEXT_BLACK,
      paddingBottom: width * 0.01,
      paddingTop: width * 0.08,
    },
    headerCont: {
      backgroundColor: theme.LIGHT_BLUE,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: width * 0.012,
    },
    upload: {
      borderRadius: 5,
      borderColor: theme.BUTTON_COLOR1,
      borderWidth: 0.9,
    },
    uploadText: {
      fontSize: 12,
      fontFamily: C.font.Medium,
      color: theme.BUTTON_COLOR1,
      paddingHorizontal: width * 0.05,
      paddingVertical: width * 0.02,
    },
    imageUpload: {
      backgroundColor: 'rgba(0, 0, 0, 0.09)',
      alignSelf: 'center',
    },
    image: {
      resizeMode: 'contain',
      width: dgl * 0.5,
      height: dgl * 0.15,
      alignSelf: 'center',
      // zIndex: -1,
    },
    pdfContanier: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingBottom: 1,
      backgroundColor: 'rgba(0, 0, 0, 0.09)',
      width: dgl * 0.45,
      height: dgl * 0.08,
      alignSelf: 'center',
      paddingHorizontal: dgl * 0.03,
    },
    pdf: {
      paddingHorizontal: 10,
      fontFamily: C.font.Medium,
      fontSize: 12,
      color: theme.TEXT_BLACK,
    },
    videoCont: {
      width: width * 0.45,
      height: width * 0.3,
      backgroundColor: 'black',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 5,
    },
    video: {
      paddingHorizontal: dgl * 0.02,
    },
    bodyText: {
      paddingHorizontal: width * 0.05,
      fontFamily: C.font.Regular,
      fontSize: 14,
      color: theme.TEXT_BLACK,
      paddingVertical: width * 0.05,
      lineHeight: 20,
    },
    container1: {
      width: '100%',
      flexDirection: 'row',
      alignItems: 'center',
      borderRadius: 10,
      height: width * 0.13,
      marginTop: 15,
      paddingHorizontal: 10,
      borderWidth: 0.8,
      borderColor: '#25252580',
    },
    btnContainer: {
      width: width * 0.77,
      marginRight: 15,
    },
    inputStyle: {
      color: theme.TEXT_BLACK,
      width: '90%',
      fontFamily: C.font.Regular,
      justifyContent: 'center',
      fontWeight: '400',
      fontSize: 14,
      padding: 0,
      paddingHorizontal: 11,
    },
    buttonType: {
      fontSize: 13,
      fontFamily: C.font.Regular,
      color: theme.TEXT_BLACK,
      paddingVertical: width * 0.02,

      borderWidth: 1,
      borderColor: theme.TEXT_BLACK,
      borderRadius: 5,
      paddingHorizontal: width * 0.06,
    },
    buttns: {
      marginLeft: width * 0.05,
      alignItems: 'baseline',
      justifyContent: 'flex-start',
    },
    btnText: {
      paddingBottom: width * 0.02,
      paddingTop: width * 0.03,
    },
    btnSubText: {},
    btnCont: {
      paddingVertical: width * 0.1,
    },
    catLogContainer: {
      borderRadius: 10,
      width: '43%',
      padding: 30,
      borderWidth: 1,
      margin: 10,
      backgroundColor: theme.CARD,
      borderColor: '#DBDBDB',
      shadowColor: 'rgba(0, 0, 0, 0.6)',
      shadowOffset: {
        width: 2,
        height: 4,
      },
      shadowOpacity: 0.1,
      shadowRadius: 6.65,

      elevation: 8,
    },
    catLogContainer1: {
      padding: 10,
    },
    bodyText1: {
      fontFamily: C.font.Regular,
      fontSize: 14,
      color: theme.TEXT_BLACK,
      lineHeight: 20,
    },
    selectedBox: {},
  });
