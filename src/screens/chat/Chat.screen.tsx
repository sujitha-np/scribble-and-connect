// import {
//   ChatBotMessages,
//   DocumentComponent,
//   ImageComponent,
//   InteractiveMessage,
//   LocationMessage,
//   OrderMessages,
//   TemplateMessages,
//   TextComponent,
//   VideoComponent,
// } from './chat.component';
// import {
//   checkChatExpired,
//   detectKeyboardActive,
//   formatDate,
//   toUpper,
// } from '../../utils/functions/functions';
// import {canViewContactNumber, maskPhoneNumber} from '../../utils/permissions';
// import {io} from 'socket.io-client';
// import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
// import Sound from 'react-native-sound';
// import chatScreenStyles from './styles';
// import {
//   ActivityIndicator,
//   Alert, // Added for debugging
//   FlatList,
//   Image,
//   KeyboardAvoidingView,
//   Platform,
//   SafeAreaView,
//   TouchableWithoutFeedback,
// } from 'react-native';
// import {Appconfig} from '../../config/config';
// import {navigate} from '../../utils/navigation';
// import React, {useEffect, useRef, useState} from 'react';
// import AudioPlayer from './AudioPlayer.component';
// import {useUtility} from '../../hooks/useUtility';
// import {chat} from '../../redux/slices/chat.slice';
// import {useTheme} from '../../hooks/DarkMode/Dartheme';
// import {useDispatch, useSelector} from 'react-redux';
// import {RootState} from '../../redux/store/rootReducer';
// import {chatList} from '../../redux/slices/chatList.slice';
// import {
//   useFocusEffect,
//   useNavigation,
//   useRoute,
// } from '@react-navigation/native';
// import Profile from '../../components/Profile/Profile.component';
// import {
//   Arrow,
//   FileIcon,
//   Menu,
//   Play,
//   Plus,
//   SendIcon,
//   SwipeArrow,
// } from '../../assets/images';
// import {buttons, menuOptions} from '../../constants/filterOptions';
// import {useUploadMediaFiles} from '../../hooks/useUploadMediaFiles';
// import {uploadToMetaRequest} from '../../services/api/chatRequests';
// import {
//   BackHandler,
//   Text,
//   TextInput,
//   TouchableOpacity,
//   View,
// } from 'react-native';
// import InputField from '../../components/TextInput/TextInput.component';
// import Cancel from '../../assets/images/icons/ArrowIcon';
// import {width} from '../../constants/measurements';
// import {mediaUpload} from '../../redux/slices/mediaUpload.slice';
// import Modal from 'react-native-modal';
// import MultiSelectDropdown from '../../components/Dropdown/MultiSelect.component';
// import Button from '../../components/Button/Button.component';
// import {authStackEnum, StacKEnum} from '../../enums/route.enums';
// import RequestModal from './LocationAddress.screen';
// import QuickMessagesModal from './QuickMessages.screen';
// import RNFS from 'react-native-fs';

// export interface sidebarItems {
//   label: string;
//   svg: any;
//   color: string;
// }
// interface keyItems {
//   isBlocked: any;
//   isOpen?: boolean;
//   name: string | undefined;
//   username: string | undefined;
//   _id: string;
//   phone_number: string;
//   last_msg_received_at: string;
//   accountId?: string;
//   phone_number_id?: string;
// }
// interface ReplayItem {
//   id?: string;
//   text?: string;
//   type?: string;
//   document?: {
//     filename?: string;
//     // image:{
//     //   uploaded_id: string
//     // }
//   };
//   image?: {
//     uploaded_id?: string;
//   };
//   video?: {
//     uploaded_id?: string;
//   };
// }
// interface MessageItem {
//   _id: string;
//   messages: any[]; // or a more specific type
// }
// const ChatScreen = () => {
//   const {uploadDocument} = useUploadMediaFiles();
//   const navigation = useNavigation();
//   const {theme, currentTheme} = useTheme();
//   const styles = chatScreenStyles(theme);
//   // const {key, screen} = useRoute().params;
//   const {key, screen} = (useRoute().params ?? {}) as {
//     key: keyItems;
//     screen: string;
//   };
//   const isKeyboardVisible = detectKeyboardActive();
//   const dispatch = useDispatch();
//   const chatMessages: MessageItem[] = useSelector(
//     (state: RootState) => state.chat.data,
//   );
//   const chatFilter = useSelector((state: RootState) => state.chat.chatFilter);
//   const loading = useSelector((state: RootState) => state.chat.loader);
//   const isFetch = useSelector((state: RootState) => state.chat.isFetch);
//   const {isConnected} = useUtility();
//   const count = useSelector((state: RootState) => state.chat.count);
//   const [messages, setMessages] = useState('');
//   const [isChatEnable, setIsChatEnable] = useState(
//     checkChatExpired(key?.last_msg_received_at),
//   );
//   const [flag, setFlag] = useState(false);
//   const searchCount = useSelector((state: RootState) => state.chat.searchCount);
//   const user = useSelector((state: RootState) => state.authSlice.user);
//   const canViewPhone = canViewContactNumber(user);
//   const [isOpen, setIsOpen] = useState<boolean>(key?.isOpen ?? false);
//   const [modal, setModal] = useState(false);
//   const [replYFlag, seReplayFlag] = useState(false);
//   const [replyItem, setReplayItem] = useState<ReplayItem>({});
//   const [messenger, setMessenger] = useState();
//   const chatListFilter = useSelector(
//     (state: RootState) => state.chatList.chatFilter,
//   );
//   const isLoading = useSelector((state: RootState) => state.loader.loading);
//   const uploadMedia = useSelector(
//     (state: RootState) => state.mediaUpload.media,
//   );
//   const quickMessages = useSelector(
//     (state: RootState) => state.chat.quickMessages,
//   );
//   const reminders = useSelector((state: RootState) => state.chat.reminders);
//   const [reminderModal, setReminderModal] = useState(false);
//   const [reminderText, setReminderText] = useState('');
//   const [reminderDate, setReminderDate] = useState(() => {
//     const d = new Date();
//     d.setMinutes(d.getMinutes() + 30);
//     return d;
//   });
//   // Updated: use '/' instead of backslash for command trigger (mobile keyboards often hide '\\')
//   const placeholder = "Write message or type '/' for commands";

//   const [removeItems, setRemoveItems] = useState<string[]>([]);
//   const [modalVisible, setModalVisible] = useState(false);
//   const [lastSlashIndex, setLastSlashIndex] = useState(-1);
//   const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
//     null,
//   );
//   const [selectedMessageObj, setSelectedMessageObj] = useState<any | null>(
//     null,
//   );
//   const [visible, setVisible] = useState(false);
//   const [search, setSearch] = useState('');
//   const [selectedItems, setSelectedItems] = useState<string[]>([]);
//   const clientUsers = useSelector((state: RootState) => state.chat.clientUsers);
//   const [active, setActive] = useState(false);
//   const [sending, setSending] = useState(false);
//   const [thumbnails, setThumbnail] = useState<any>({});
//   const handleThumbnailReady = (thumbnail: string, messageId: any) => {
//     setThumbnail((prev: any) => ({
//       ...prev,
//       [messageId]: thumbnail,
//     }));
//   };
//   function handleBackButtonClick() {
//     dispatch(chatList.actions.setEmptyChatList({data: []}));
//     let payload = {
//       ...chatListFilter,
//       page: 1,
//       hasNextPage: false,
//       // searchKey: '',
//     };

//     // Ensure Home reads page=1 by updating the filter first, then fetch
//     dispatch(chatList.actions.setChatFilter(payload as any));
//     dispatch(chatList.actions.fetchChatList(payload as any));

//     // Always go to Home screen via BottomStack -> HomeStack -> HOME
//     navigate(StacKEnum.BOTTOMSTACK as any, {
//       screen: StacKEnum.HOMESTACK,
//       params: {
//         screen: authStackEnum.HOME,
//       },
//     });

//     return true;
//   }

//   // Ensure Android hardware back also returns to Home
//   useFocusEffect(
//     React.useCallback(() => {
//       const onBackPress = () => {
//         handleBackButtonClick();
//         return true;
//       };

//       // Use the subscription API; removeEventListener no longer exists in RN 0.78+
//       const subscription = BackHandler.addEventListener(
//         'hardwareBackPress',
//         onBackPress,
//       );

//       return () => {
//         subscription.remove();
//       };
//     }, [chatListFilter]),
//   );

//   const notificationSound = new Sound('msg.mp3', Sound.MAIN_BUNDLE, error => {
//     if (error) {
//       return;
//     }
//   });
//   const notificationMsgSend = new Sound(
//     'messagesend.mp3',
//     Sound.MAIN_BUNDLE,
//     error => {
//       if (error) {
//         return;
//       }
//     },
//   );

//   const chatFilterRef = useRef(chatFilter.page);
//   // Fetch reminders when chat opens
//   useEffect(() => {
//     if (key?._id) {
//       dispatch(chat.actions.fetchReminders(key._id as any));
//     }
//   }, [key?._id]);

//   useEffect(() => {
//     chatFilterRef.current = chatFilter.page;
//   }, [chatFilter.page]);
//   const socketRef = useRef<any>(null);

//   // Keep key in a ref to avoid stale closure in socket listener
//   const keyRef = useRef(key);
//   useEffect(() => {
//     keyRef.current = key;
//   }, [key]);

//   // Track processed message IDs to prevent duplicates
//   const processedMessageIds = useRef<Set<string>>(new Set());

//   useEffect(() => {
//     const token = user?.token;
//     const tenantID = user?.tenantID;

//     if (!token || !tenantID) {
//       return;
//     }

//     const socket = io(Appconfig.URL, {
//       path: '/socket/',
//       auth: {token: token, tenantId: tenantID},
//       transports: ['websocket', 'polling'],
//       upgrade: true,
//       reconnectionAttempts: 5,
//       reconnectionDelay: 1000,
//     });

//     socketRef.current = socket;

//     // Handle connection
//     socket.on('connect', () => {
//       socket.emit(
//         'joinRoom',
//         tenantID,
//         (res: {error?: string; room?: string}) => {},
//       );
//     });

//     socket.on('connect_error', err => {});

//     socket.on('disconnect', reason => {});

//     // Handle last message time update
//     socket.on('lastMessageTime', chatData => {
//       const {chatId, fullDocument} = chatData;
//       if (chatId === keyRef.current?._id) {
//         const {last_msg_received_at} = fullDocument;
//         const chatEnabled = checkChatExpired(last_msg_received_at);
//         setIsChatEnable(chatEnabled);
//       }
//     });

//     // Handle new message
//     socket.on(
//       'newMessage',
//       (message: {
//         chatId: string;
//         messageId: string;
//         flag?: string;
//         timestamp?: string;
//         message?: any;
//         message_type?: string;
//         status?: number;
//         location?: any;
//       }) => {
//         // Log ALL incoming socket messages first, before any filtering

//         const {
//           chatId,
//           messageId,
//           flag: msgFlag,
//           timestamp,
//           message: messageData,
//         } = message;

//         // Debug: Log comparison values

//         // Only process messages for this chat (use keyRef.current to avoid stale closure)
//         if (chatId === keyRef.current?._id && msgFlag === 'incoming') {
//           // Deduplication: Check if we've already processed this message
//           if (processedMessageIds.current.has(messageId)) {
//             return;
//           }

//           // Mark as processed
//           processedMessageIds.current.add(messageId);

//           // Clean up old IDs to prevent memory leak (keep last 1000)
//           if (processedMessageIds.current.size > 1000) {
//             const idsArray = Array.from(processedMessageIds.current);
//             processedMessageIds.current = new Set(idsArray.slice(-1000));
//           }
//           const chatEnabled = checkChatExpired(timestamp);
//           setIsChatEnable(chatEnabled);
//           notificationMsgSend.play();

//           // Debug log the raw socket message

//           // Build normalized message from the socket payload (top-level properties)
//           // Socket payload structure: { messageId, chatId, flag, status, message_type, message: {...}, timestamp }
//           // Handle both ISO string and Unix timestamp formats
//           const rawTimestamp = message.timestamp || messageData?.timestamp;
//           let createdAt: string;
//           if (!rawTimestamp) {
//             createdAt = new Date().toISOString();
//           } else if (
//             typeof rawTimestamp === 'string' &&
//             rawTimestamp.includes('T')
//           ) {
//             // Already an ISO string
//             createdAt = rawTimestamp;
//           } else {
//             // Unix timestamp (seconds) - convert to ISO
//             createdAt = new Date(Number(rawTimestamp) * 1000).toISOString();
//           }

//           // Determine message type - check multiple possible locations
//           // IMPORTANT: Also check for location data in the message object
//           let messageType =
//             message.message_type ||
//             messageData?.type ||
//             messageData?.message_type;

//           // Special handling for location messages - detect by location data presence
//           // Check multiple possible locations for the location data
//           const hasLocationData = messageData?.location || message.location;
//           if (!messageType && hasLocationData) {
//             messageType = 'location';
//           }

//           // Check for interactive message responses (location_request, address, etc.)
//           if (!messageType && messageData?.interactive) {
//             messageType = 'interactive';
//           }

//           // Build normalized message - ensure location data is properly structured
//           let normalizedMessageData = messageData;

//           // If location is at top level of message, wrap it properly
//           if (
//             messageType === 'location' &&
//             !messageData?.location &&
//             message.location
//           ) {
//             normalizedMessageData = {
//               ...messageData,
//               location: message.location,
//             };
//           }

//           const normalizedMessage = {
//             _id: messageId,
//             message_type: messageType,
//             message: normalizedMessageData,
//             flag: msgFlag,
//             status: message.status,
//             createdAt,
//           };

//           if (normalizedMessage._id && normalizedMessage.message_type) {
//             dispatch(chat.actions.setChatFlag(true));
//             dispatch(chat.actions.setChaMessagest(normalizedMessage));
//           } else {
//             // Fallback: fetch the message via API
//             dispatch(
//               chat.actions.fetchLastChatMessages({id: messageId} as any),
//             );
//           }
//         }

//         // Handle outgoing messages received via socket (e.g. sent from another device)
//         else if (msgFlag === 'outgoing' && chatId === keyRef.current?._id) {
//           // Check if we already have this message (deduplication)
//           if (processedMessageIds.current.has(messageId)) {
//             return;
//           }
//           processedMessageIds.current.add(messageId);

//           notificationSound.play();

//           // Build normalized message from the socket payload for outgoing messages
//           // Handle both ISO string and Unix timestamp formats
//           const rawTimestamp = message.timestamp || messageData?.timestamp;
//           let createdAt: string;
//           if (!rawTimestamp) {
//             createdAt = new Date().toISOString();
//           } else if (
//             typeof rawTimestamp === 'string' &&
//             rawTimestamp.includes('T')
//           ) {
//             // Already an ISO string
//             createdAt = rawTimestamp;
//           } else {
//             // Unix timestamp (seconds) - convert to ISO
//             createdAt = new Date(Number(rawTimestamp) * 1000).toISOString();
//           }

//           // Determine message type - check multiple possible locations
//           let outgoingMessageType = message.message_type || messageData?.type;

//           // Special handling for location messages
//           if (
//             !outgoingMessageType &&
//             (messageData?.location || message.location)
//           ) {
//             outgoingMessageType = 'location';
//           }

//           // Check for interactive messages
//           if (!outgoingMessageType && messageData?.interactive) {
//             outgoingMessageType = 'interactive';
//           }

//           let normalizedMessageData = messageData;
//           if (
//             outgoingMessageType === 'location' &&
//             !messageData?.location &&
//             message.location
//           ) {
//             normalizedMessageData = {
//               ...messageData,
//               location: message.location,
//             };
//           }

//           const normalizedMessage = {
//             _id: messageId,
//             message_type: outgoingMessageType,
//             message: normalizedMessageData,
//             flag: msgFlag,
//             status: message.status,
//             createdAt,
//           };

//           if (normalizedMessage._id && normalizedMessage.message_type) {
//             dispatch(chat.actions.setChatFlag(true));
//             dispatch(chat.actions.setChaMessagest(normalizedMessage));
//           }
//         }
//       },
//     );

//     // Handle status change (read receipts / tick updates)
//     socket.on('statusChange', (message: any) => {
//       // Normalize: ensure _id exists (server may send messageId or id)
//       const normalizedStatus = {
//         _id: message._id || message.messageId || message.id,
//         status: message.status,
//       };

//       if (normalizedStatus._id && normalizedStatus.status !== undefined) {
//         dispatch(chat.actions.setStatusUpdate(true));
//         dispatch(chat.actions.setChaMessagest(normalizedStatus));
//       } else {
//       }
//     });

//     // Handle DND status change
//     socket.on('dnd', (chatData: any) => {});

//     // Periodic health check - verify connection every 30 seconds
//     const healthCheckInterval = setInterval(() => {
//       if (!socket.connected) {
//         socket.connect();
//       }
//     }, 30000);

//     return () => {
//       clearInterval(healthCheckInterval);
//       if (socketRef.current) {
//         socket.off('connect');
//         socket.off('connect_error');
//         socket.off('disconnect');
//         socket.off('newMessage');
//         socket.off('statusChange');
//         socket.off('lastMessageTime');
//         socket.off('dnd');
//         socket.disconnect();
//         socketRef.current = null;
//       }
//     };
//   }, [user?.token, user?.tenantID, dispatch]);

//   const handleData = () => {
//     let messageCount = 0;
//     chatMessages.forEach(msg => {
//       messageCount += msg?.messages?.length;
//     });

//     return messageCount;
//   };

//   const loadMoredata = () => {
//     let data = handleData();

//     if (count > data) {
//       // setIsActive(true);
//       // dispatch(loader.actions.setLoader({loading: true}));
//       dispatch(
//         chat.actions.fetchChatMessages({
//           page: chatFilter.page + 1,
//           id: key?._id,
//         } as any),
//       );

//       dispatch(
//         chat.actions.setChatFilter({
//           page: chatFilter.page + 1,
//           isFetch: true,
//         }),
//       );
//     }
//   };

//   const handleSendMessage = async (interactiveData?: any) => {
//     const socket = socketRef.current;

//     // Check socket connection
//     if (!socket || !socket.connected) {
//       Toast.show({
//         type: ALERT_TYPE.DANGER,
//         title: 'Connection Error',
//         textBody: 'Please check your connection.',
//       });
//       return;
//     }

//     setSending(true);
//     try {
//       // Helper function to send via socket with timeout
//       const sendViaSocket = (payload: any): Promise<boolean> => {
//         return new Promise(resolve => {
//           const emitPromise = new Promise<boolean>(emitResolve => {
//             socket.emit('message:send', payload, (res: any) => {
//               if (!res || !res.success) {
//                 if (res?.code === 'RATE_LIMITED') {
//                   Toast.show({
//                     type: ALERT_TYPE.DANGER,
//                     title: 'Rate Limited',
//                     textBody: `Please retry in ${res.retryAfterMs}ms`,
//                   });
//                 } else if (res?.code === 'OVERLOADED') {
//                   Toast.show({
//                     type: ALERT_TYPE.DANGER,
//                     title: 'Server Overloaded',
//                     textBody: 'Please try again later.',
//                   });
//                 } else {
//                   Toast.show({
//                     type: ALERT_TYPE.DANGER,
//                     title: 'Send Failed',
//                     textBody: 'Message failed to send.',
//                   });
//                 }
//                 emitResolve(false);
//               } else {
//                 // Normalize the response message structure
//                 // Response structure from logs:
//                 // {
//                 //   "_id": "6978...",
//                 //   "chat_id": "...",
//                 //   "flag": "outgoing",
//                 //   "message_type": "interactive",
//                 //   "message": { "type": "interactive", "interactive": { ... } },
//                 //   "createdAt": "..."
//                 // }
//                 let messageData = {...res.data};

//                 // Ensure message_type is set (prioritize root level, fallback to inside message)
//                 if (!messageData.message_type && messageData.message?.type) {
//                   messageData.message_type = messageData.message.type;
//                 }

//                 // Specific fix for interactive messages: ensure message_type is 'interactive'
//                 // if the inner message has 'interactive' property or type is 'interactive'
//                 if (
//                   (messageData.message?.interactive ||
//                     messageData.message?.type === 'interactive') &&
//                   messageData.message_type !== 'interactive'
//                 ) {
//                   messageData.message_type = 'interactive';
//                 }

//                 // Specific fix for location messages
//                 if (
//                   (messageData.message?.location ||
//                     messageData.message?.type === 'location') &&
//                   messageData.message_type !== 'location'
//                 ) {
//                   messageData.message_type = 'location';
//                 }

//                 // Ensure createdAt exists
//                 if (!messageData.createdAt) {
//                   messageData.createdAt =
//                     messageData.created_at ??
//                     messageData.timestamp ??
//                     new Date().toISOString();
//                 }

//                 // Set flag to true so reducer handles single message correctly
//                 dispatch(chat.actions.setChatFlag(true));
//                 // Add the new message to state
//                 dispatch(chat.actions.setChaMessagest(messageData));
//                 emitResolve(true);
//               }
//             });
//           });

//           const timeoutPromise = new Promise<boolean>(timeoutResolve => {
//             setTimeout(() => {
//               timeoutResolve(false);
//             }, 10000);
//           });

//           // Race the emit against the timeout
//           Promise.race([emitPromise, timeoutPromise]).then(resolve);
//         });
//       };

//       // Handle interactive messages (location request, address)
//       if (
//         interactiveData?.type === 'location_request_message' ||
//         interactiveData?.type === 'address_message'
//       ) {
//         const payload = {
//           type: 'interactive',
//           to: key?.phone_number,
//           chatId: key?._id,
//           message: {
//             replyMsgId: null,
//             interactive: interactiveData,
//           },
//         };

//         await sendViaSocket(payload);
//         setMessages('');
//         return;
//       }

//       // Handle text messages (no media)
//       if (
//         (uploadMedia?.type === undefined && messages.length > 0) ||
//         (uploadMedia?.type === undefined && replYFlag)
//       ) {
//         const payload = {
//           type: 'text',
//           to: key?.phone_number,
//           chatId: key?._id,
//           message: {
//             replyMsgId: replYFlag ? replyItem.id : null,
//             text: {
//               body: messages,
//             },
//           },
//         };

//         if (replYFlag) {
//           seReplayFlag(false);
//         }

//         await sendViaSocket(payload);
//       } else if (uploadMedia?.res || replYFlag) {
//         // Handle media messages - upload file first, then send via socket
//         // Step 1: Upload file to upload-to-meta API
//         // Step 2: Send message via socket with uploaded media ID

//         // Ensure we have valid media data before proceeding
//         if (!uploadMedia?.res && !replYFlag) {
//           return;
//         }

//         let fileToUpload: {uri: string; name: string; type: string} | null =
//           null;
//         let mediaType = 'image'; // default

//         if (uploadMedia?.type === 'document') {
//           mediaType = 'document';
//           fileToUpload = {
//             uri: uploadMedia?.res?.uri || '',
//             name: uploadMedia?.res?.name || 'document',
//             type: uploadMedia?.res?.type || 'application/octet-stream',
//           };
//         } else if (uploadMedia?.res) {
//           const res = uploadMedia.res;
//           let fileUri = res.path;
//           const fileType = res.mime || 'image/jpeg';
//           let fileName = fileUri
//             ? fileUri.split('/').pop() || `media_${Date.now()}`
//             : `media_${Date.now()}`;

//           if (!fileUri) {
//             Toast.show({
//               type: ALERT_TYPE.DANGER,
//               title: 'Error',
//               textBody: 'Could not get media path',
//             });
//             return;
//           }

//           // On Android, the photo picker may return a synthetic/virtual path
//           // or content URI (e.g., content://media/...) that axios cannot read directly.
//           // Always copy to cache first to ensure we have a readable file path.
//           if (Platform.OS === 'android') {
//             const cachePath = `${
//               RNFS.CachesDirectoryPath
//             }/${Date.now()}_${fileName}`;
//             try {
//               // Handle both file:// URIs and content:// URIs
//               const sourcePath = fileUri.startsWith('file://')
//                 ? fileUri.replace('file://', '')
//                 : fileUri;

//               // Always attempt to copy to cache - this handles content URIs
//               // and virtual paths that RNFS/axios cannot access directly
//               await RNFS.copyFile(sourcePath, cachePath);
//               fileUri = `file://${cachePath}`;
//             } catch (copyError) {
//               // If copy fails, the original URI might still work for some cases
//               // Log for debugging but don't block - axios may still handle it
//               console.warn('[Android] File copy to cache failed:', copyError);
//             }
//           }

//           // Check if file exists
//           const checkPath = fileUri.replace('file://', '');
//           try {
//             const exists = await RNFS.exists(checkPath);
//             if (!exists) {
//               Toast.show({
//                 type: ALERT_TYPE.DANGER,
//                 title: 'Error',
//                 textBody: 'File not found',
//               });
//               return;
//             }
//           } catch (fsError) {}

//           mediaType = fileType.split('/')[0] || 'image';
//           fileToUpload = {
//             uri: fileUri,
//             name: fileName,
//             type: fileType,
//           };
//         }

//         if (!fileToUpload) {
//           return;
//         }

//         // Log file size for debugging
//         try {
//           const stat = await RNFS.stat(fileToUpload.uri.replace('file://', ''));
//           const sizeMB = (stat.size / (1024 * 1024)).toFixed(2);
//           if (stat.size > 10 * 1024 * 1024) {
//             Toast.show({
//               type: ALERT_TYPE.DANGER,
//               title: 'File Too Large',
//               textBody: `File is ${sizeMB}MB. Please pick a smaller file (Max 10MB).`,
//             });
//             return;
//           }
//         } catch (statErr) {}

//         // Step 1: Upload file to upload-to-meta
//         const phoneNumberId = key?.phone_number_id || key?.accountId;
//         const uploadedMediaId = await uploadToMetaRequest(
//           fileToUpload,
//           phoneNumberId,
//         );

//         if (!uploadedMediaId) {
//           return;
//         }

//         // Step 2: Send message via socket with the uploaded media ID
//         const mediaPayload: any = {
//           type: mediaType,
//           to: key?.phone_number,
//           chatId: key?._id,
//           message: {
//             replyMsgId: replYFlag ? replyItem.id : null,
//           },
//         };

//         // Build the media object based on type
//         if (mediaType === 'image') {
//           mediaPayload.message.image = {
//             id: uploadedMediaId,
//             caption: messages || '',
//           };
//         } else if (mediaType === 'video') {
//           mediaPayload.message.video = {
//             id: uploadedMediaId,
//             caption: messages || '',
//           };
//         } else if (mediaType === 'document') {
//           mediaPayload.message.document = {
//             id: uploadedMediaId,
//             filename: fileToUpload.name,
//             caption: messages || '',
//           };
//         }

//         if (replYFlag) {
//           seReplayFlag(false);
//         }

//         await sendViaSocket(mediaPayload);
//         dispatch(mediaUpload.actions.setMediaUpload(null));
//       }
//       setMessages('');
//       if (chatFilter.page > 1) {
//         setFlag(true);
//       }
//     } finally {
//       setSending(false);
//     }
//   };

//   const renderItem = (item: any, index: any) => {
//     return (
//       <View key={`${item._id}-${index}`}>
//         <View style={{alignSelf: 'center'}}>
//           <Text style={styles.date}>{formatDate(item._id)}</Text>
//         </View>
//         {item?.messages?.length > 0
//           ? item.messages.map(
//               (
//                 msg: {
//                   message_type: string;
//                   _id?: string;
//                   flag?: string;
//                   reply_to?: any;
//                 },
//                 msgIndex: any,
//               ) => {
//                 const isSelected = selectedMessageId === (msg?._id || null);
//                 return (
//                   <View
//                     key={`${item._id}-${msg._id || 'msg'}-${msgIndex}`}
//                     style={
//                       isSelected
//                         ? {
//                             backgroundColor: theme.GRAY_LIGHT,
//                             marginLeft: -width * 0.05,
//                             marginRight: -width * 0.05,
//                             paddingHorizontal: width * 0.05,
//                           }
//                         : undefined
//                     }>
//                     {msg?.message_type === 'text' && (
//                       <TextComponent
//                         search={search}
//                         item={msg}
//                         reply={value => {
//                           seReplayFlag(value);
//                         }}
//                         playItem={(item: any) => {
//                           setReplayItem(item);
//                         }}
//                         messenger={item => {
//                           setMessenger(item);
//                         }}
//                         onSelect={() => {
//                           if (selectedMessageId === (msg?._id || null)) {
//                             setSelectedMessageId(null);
//                             setSelectedMessageObj(null);
//                           } else {
//                             setSelectedMessageId(msg?._id || null);
//                             setSelectedMessageObj(msg);
//                           }
//                         }}
//                       />
//                     )}
//                     {msg?.message_type === 'image' && (
//                       <ImageComponent
//                         item={msg}
//                         phoneNumberId={key?.accountId}
//                         reply={value => {
//                           seReplayFlag(value);
//                         }}
//                         playItem={(item: any) => {
//                           setReplayItem(item);
//                         }}
//                         onThumbnailReady={(thumb, id) =>
//                           handleThumbnailReady(thumb, id)
//                         }
//                         messenger={item => {
//                           setMessenger(item);
//                         }}
//                         search={search}
//                         onSelect={() => {
//                           if (selectedMessageId === (msg?._id || null)) {
//                             setSelectedMessageId(null);
//                             setSelectedMessageObj(null);
//                           } else {
//                             setSelectedMessageId(msg?._id || null);
//                             setSelectedMessageObj(msg);
//                           }
//                         }}
//                       />
//                     )}
//                     {msg?.message_type === 'document' && (
//                       <DocumentComponent
//                         item={msg}
//                         phoneNumberId={key?.accountId}
//                         reply={value => {
//                           seReplayFlag(value);
//                         }}
//                         playItem={(item: any) => {
//                           setReplayItem(item);
//                         }}
//                         messenger={item => {
//                           setMessenger(item);
//                         }}
//                         search={search}
//                         onSelect={() => {
//                           if (selectedMessageId === (msg?._id || null)) {
//                             setSelectedMessageId(null);
//                             setSelectedMessageObj(null);
//                           } else {
//                             setSelectedMessageId(msg?._id || null);
//                             setSelectedMessageObj(msg);
//                           }
//                         }}
//                       />
//                     )}
//                     {msg?.message_type === 'audio' && (
//                       <AudioPlayer audio={msg} />
//                     )}
//                     {msg?.message_type === 'video' && (
//                       <VideoComponent
//                         item={msg}
//                         phoneNumberId={key?.accountId}
//                         reply={value => {
//                           seReplayFlag(value);
//                         }}
//                         playItem={(item: any) => {
//                           setReplayItem(item);
//                         }}
//                         onThumbnailReady={(thumb, id) =>
//                           handleThumbnailReady(thumb, id)
//                         }
//                         messenger={item => {
//                           setMessenger(item);
//                         }}
//                         // thumbnail={videoThumbnail}
//                         // setThumbnail={setvideoThumbnail}
//                         search={search}
//                         onSelect={() => {
//                           if (selectedMessageId === (msg?._id || null)) {
//                             setSelectedMessageId(null);
//                             setSelectedMessageObj(null);
//                           } else {
//                             setSelectedMessageId(msg?._id || null);
//                             setSelectedMessageObj(msg);
//                           }
//                         }}
//                       />
//                     )}
//                     {msg?.message_type === 'interactive' && (
//                       <ChatBotMessages search={search} item={msg} />
//                     )}
//                     {msg?.message_type === 'location' && (
//                       <LocationMessage search={search} content={msg} />
//                     )}
//                     {msg?.message_type === 'template' && (
//                       <TemplateMessages
//                         item={msg}
//                         reply={value => {
//                           seReplayFlag(value);
//                         }}
//                         playItem={(item: any) => {
//                           setReplayItem(item);
//                         }}
//                         messenger={item => {
//                           setMessenger(item);
//                         }}
//                         search={search}
//                         onSelect={() => {
//                           if (selectedMessageId === (msg?._id || null)) {
//                             setSelectedMessageId(null);
//                             setSelectedMessageObj(null);
//                           } else {
//                             setSelectedMessageId(msg?._id || null);
//                             setSelectedMessageObj(msg);
//                           }
//                         }}
//                       />
//                     )}
//                     {msg?.message_type === 'order' && (
//                       <OrderMessages
//                         item={msg}
//                         // reply={value => {
//                         //   seReplayFlag(value);
//                         // }}
//                         // playItem={(item: boolean) => {
//                         //   setReplayItem(item);
//                         // }}
//                         messenger={item => {
//                           setMessenger(item);
//                         }}
//                         search={search}
//                       />
//                     )}

//                     {/* Inline forward action removed in favor of header icon */}
//                   </View>
//                 );
//               },
//             )
//           : null}
//       </View>
//     );
//     // } catch (error) {
//     // }
//   };

//   const onClickProfile = async (item: string) => {
//     if (item === 'Templates') {
//       dispatch(
//         chat.actions.fetchTemplateMessages({phoneNumberId: key?.accountId}),
//       );
//       navigate(authStackEnum.TEMPLATE, {key: key});
//     } else if (item === 'Image/Video') {
//       uploadDocument('media', key, replYFlag, replyItem, seReplayFlag);
//     } else if (item === 'File') {
//       uploadDocument('doc', key, replYFlag, replyItem, seReplayFlag);
//     } else if (item === 'Request Location') {
//       handlePress('location');
//       // dispatch(chat.actions.fetchQuickMessages());\
//       // await dispatch(chat.actions.fetchQuickMessages(undefined));
//       // setModalVisible(true);
//       // navigate(authStackEnum.QUICKMESSAGES, {key: key});
//       // uploadDocument('audio', key);
//     } else if (item === 'Request Address') {
//       handlePress('address');
//     }
//   };

//   const renderButtonItem = (item: sidebarItems) => {
//     // const formattedLabel = item.label.replace(/[\/ ]/g, '\n'); //  replace / or space with newline

//     return (
//       // <View>
//       <View style={styles.buttonContainer}>
//         <TouchableOpacity
//           disabled={item.label !== 'Templates' && isChatEnable ? true : false}
//           onPress={() => onClickProfile(item.label)}
//           style={[
//             styles.sidebarItems,
//             {
//               backgroundColor: item.color,
//               opacity: item.label !== 'Templates' && isChatEnable ? 0.25 : 1,
//             },
//           ]}>
//           <item.svg width={width * 0.05} height={width * 0.05} />
//         </TouchableOpacity>
//         <Text
//           style={[
//             styles.label,
//             {opacity: item.label !== 'Templates' && isChatEnable ? 0.25 : 1},
//           ]}>
//           {item.label}
//         </Text>
//       </View>
//       // </View>
//     );
//   };
//   useEffect(() => {
//     if (search.length) {
//       dispatch(
//         chat.actions.fetchChatSearch({chatId: key?._id, search: search}),
//       );
//     } else {
//       dispatch(chat.actions.setChatSerachCount(0));
//     }
//   }, [search]);
//   const [isVisibile, setIsVisible] = useState(false);
//   const handleOnClickMenu = ({item}: {item: string}) => {
//     if (item === 'Search') {
//       setVisible(true);
//     } else if (item === 'Reminder') {
//       setReminderModal(true);
//     } else if (item === 'User Assign' && user?.allowChatAssign) {
//       dispatch(chat.actions.fetchClientUsers({} as any));
//       setIsVisible(true);
//       // navigate(authStackEnum.PROFILE, {screens: 'chat', data: key});
//     } else if (item === 'Block') {
//       let payload = {
//         chatId: key?._id,
//         isBlock: key?.isBlocked ? false : true,
//       };
//       dispatch(chat.actions.blockUnblock(payload as any));
//     }
//     setModal(false);
//   };
//   const handleSearch = (value: string) => {
//     setSearch(value);
//   };

//   const handleMediaSend = () => {
//     dispatch(mediaUpload.actions.setMediaUpload(null));
//   };

//   const EmptyListMessage = () => {
//     return (
//       <>
//         {loading ? (
//           <></>
//         ) : // <View style={{}}>
//         //   <ActivityIndicator color={'#0293D2'} size={'large'} />
//         // </View>
//         !isConnected ? (
//           <Text style={styles.emptyText}>Please Connect to a network</Text>
//         ) : null}
//       </>
//     );
//   };
//   const onBackgroundPress = () => {
//     setIsVisible(false);
//   };
//   const handleOnPress = () => {
//     let payload = {
//       chatId: key?._id,
//       userIdsToAssign: selectedItems.length > 0 ? selectedItems : [],
//       userIdsToRemove: removeItems?.length > 0 ? removeItems : [],
//     };
//     dispatch(chat.actions.userAssign(payload as any));
//     setIsVisible(false);
//   };
//   const renderAssignItem = (item: {
//     _id: string;
//     username:
//       | string
//       | number
//       | boolean
//       | React.ReactElement<any, string | React.JSXElementConstructor<any>>
//       | Iterable<React.ReactNode>
//       | React.ReactPortal
//       | null
//       | undefined;
//   }) => {
//     return (
//       <View
//         style={[
//           styles.item,
//           {
//             backgroundColor: selectedItems.includes(item?._id)
//               ? '#E9ECEF'
//               : theme.CARD,
//           },
//         ]}>
//         <Text
//           style={[
//             styles.selectedTextStyle,
//             {
//               color: selectedItems.includes(item?._id)
//                 ? theme.GRAY_DARK
//                 : theme.TEXT_BLACK,
//             },
//           ]}>
//           {item.username}
//         </Text>
//       </View>
//     );
//   };
//   const handleOnpress = () => {
//     navigate(authStackEnum.PROFILE, {screens: 'chat', data: key});
//   };

//   // store previous text (not for rendering)
//   const prevTextRef = useRef('');
//   // store the last handled slash position so we don't re-handle the same '/'
//   const lastHandledSlashPos = useRef(-1);

//   const handleChangeText = (newText: string) => {
//     const prevText = prevTextRef.current;

//     // find first index where strings differ (or prev ended)
//     const maxLen = Math.max(prevText.length, newText.length);
//     let firstDiffIndex = -1;
//     for (let i = 0; i < maxLen; i++) {
//       const prevChar = prevText[i];
//       const newChar = newText[i];
//       if (prevChar !== newChar) {
//         firstDiffIndex = i;
//         break;
//       }
//     }

//     // Update the stored value early (so future changes compare correctly)
//     prevTextRef.current = newText;
//     setMessages(newText);

//     if (firstDiffIndex === -1) {
//       // texts are identical => nothing to do
//       return;
//     }

//     // Scan from firstDiffIndex to the end of newText, find any '/' that is newly present
//     for (let i = firstDiffIndex; i < newText.length; i++) {
//       const newChar = newText[i];
//       const prevChar = prevText[i];

//       // If newChar is '/' and prevChar isn't '/' (or prevChar is undefined)
//       if (newChar === '/' && prevChar !== '/') {
//         // Only handle if we haven't already handled this exact position
//         if (lastHandledSlashPos.current !== i) {
//           lastHandledSlashPos.current = i;
//           setModalVisible(true);
//         }
//         // once we found the first new slash, stop scanning
//         return;
//       }
//     }

//     // If there is no '/' in the newText at all, then reset lastHandledSlashPos
//     // so the modal can be shown for future new '/' typed later.
//     if (!newText.includes('/')) {
//       lastHandledSlashPos.current = -1;
//     }

//     // If user deleted the backslash (newText shorter or modified) we don't open modal here.
//   };
//   const [requestModal, setRequestModal] = useState(false);
//   const [selectedType, setSelectedType] = useState<
//     'location' | 'address' | null
//   >(null);

//   const handlePress = (type: 'location' | 'address') => {
//     setSelectedType(type);
//     setRequestModal(true);
//   };

//   const handleSubmit = async (data: any) => {
//     let interactiveData;
//     if (data) {
//       if (selectedType === 'location') {
//         interactiveData = await {
//           type: 'location_request_message',
//           body: {text: data?.message},
//           action: {name: 'send_location'},
//         };
//       } else {
//         interactiveData = await {
//           type: 'address_message',
//           body: {text: data?.address},
//           action: {
//             name: 'address_message',
//             parameters: {country: data?.country?.code},
//           },
//         };
//       }

//       handleSendMessage(interactiveData);
//     }
//     setRequestModal(false);
//   };

//   return (
//     <SafeAreaView
//       style={[
//         styles.container,
//         {marginTop: Platform.OS === 'ios' ? width * 0.038 : width * 0.1},
//       ]}>
//       {!visible ? (
//         <View style={styles.profileHeader}>
//           <View style={styles.profile}>
//             <TouchableOpacity
//               onPress={handleBackButtonClick}
//               hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
//               style={{paddingHorizontal: 4}}>
//               <Arrow fill={theme.TEXTCOLOR} stroke={theme.TEXTCOLOR} />
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={{
//                 flexDirection: 'row',
//                 justifyContent: 'center',
//                 alignItems: 'center',
//               }}
//               onPress={handleOnpress}>
//               <Profile
//                 container={styles.profileCont}
//                 text={key?.name || key?.username}
//               />
//               <Text style={styles.profileName}>
//                 {toUpper(
//                   key?.name ||
//                     key?.username ||
//                     (canViewPhone
//                       ? '+' + key?.phone_number
//                       : maskPhoneNumber(key?.phone_number)),
//                 )}
//               </Text>
//             </TouchableOpacity>
//             {selectedMessageId && (
//               <TouchableOpacity
//                 style={[styles.menu, {marginRight: 10}]}
//                 onPress={() => {
//                   // Capture current selection, then clear highlight immediately
//                   const forwardPayload = selectedMessageObj;
//                   setSelectedMessageId(null);
//                   setSelectedMessageObj(null);
//                   // Navigate to the Contacts tab's inner stack screen with nested params
//                   navigate(StacKEnum.CONTACTS as any, {
//                     screen: authStackEnum.CONTACTS,
//                     params: {
//                       forward: true,
//                       forwardMessage: forwardPayload,
//                       phoneNumberId: key?.accountId,
//                     },
//                   });
//                 }}>
//                 <SwipeArrow
//                   fill={theme.TEXTCOLOR}
//                   stroke={theme.TEXTCOLOR}
//                   style={{transform: [{rotate: '180deg'}]}} /* point right */
//                 />
//               </TouchableOpacity>
//             )}
//             <TouchableOpacity
//               style={{
//                 paddingHorizontal: 10,
//                 paddingVertical: 5,
//                 borderRadius: 20,
//                 backgroundColor: isOpen ? '#22C55E' : '#9CA3AF',
//                 marginRight: 6,
//                 flexDirection: 'row',
//                 alignItems: 'center',
//               }}
//               onPress={() => {
//                 const newStatus = !isOpen;
//                 setIsOpen(newStatus);
//                 dispatch(
//                   chat.actions.toggleChatStatus({
//                     chatId: key?._id,
//                     isOpen: newStatus,
//                     phone_number_id:
//                       key?.accountId || key?.phone_number_id || '',
//                   }),
//                 );
//               }}>
//               <Text style={{color: '#fff', fontSize: 12, fontWeight: '600'}}>
//                 {isOpen ? 'Open' : 'Closed'}
//               </Text>
//             </TouchableOpacity>
//             <TouchableOpacity
//               style={styles.menu}
//               onPress={() => {
//                 // opening menu should not keep a lingering selection
//                 setSelectedMessageId(null);
//                 setSelectedMessageObj(null);
//                 setModal(!modal);
//               }}>
//               <Menu
//                 style={styles.menu}
//                 fill={theme.TEXTCOLOR}
//                 stroke={theme.TEXTCOLOR}
//               />
//             </TouchableOpacity>
//           </View>
//         </View>
//       ) : (
//         <InputField
//           inputStyle={styles.inputStyle}
//           placeholderTextColor={theme.GRAY_LIGHT}
//           containerStyle={styles.containerStyle}
//           icon={<Arrow stroke={currentTheme == 'dark' && '#fff'} />}
//           placeholder="Search.."
//           value={search}
//           onPressIcon={() => {
//             setVisible(false);
//             dispatch(chat.actions.setChatSerachCount(0));
//             setSearch('');
//           }}
//           onChangeText={value => {
//             handleSearch(value);
//           }}
//           count={searchCount}
//         />
//       )}
//       {isFetch && (
//         <View>
//           <ActivityIndicator color={'#0293D2'} size={'large'} />
//         </View>
//       )}
//       {modal && (
//         <View style={styles.menuContainer}>
//           {menuOptions.map((item, index) => {
//             const shouldHide =
//               item.item === 'User Assign' && !user?.allowChatAssign;

//             if (shouldHide) {
//               return null;
//             }

//             const label =
//               item.item === 'Block'
//                 ? key?.isBlocked
//                   ? 'UnBlock'
//                   : 'Block'
//                 : item.item;

//             return (
//               <TouchableOpacity
//                 key={index}
//                 onPress={() => handleOnClickMenu(item)}
//                 style={styles.menuCont}>
//                 <Text style={styles.menuText}>{label}</Text>
//               </TouchableOpacity>
//             );
//           })}
//         </View>
//       )}
//       <QuickMessagesModal
//         visible={modalVisible}
//         onClose={() => setModalVisible(false)}
//         onSend={(msg?: {text: string}) => {
//           if (msg?.text) {
//             // Insert quick message into input field for manual send
//             setMessages(msg.text);
//           }
//           // Close the quick messages modal after inserting text
//           setModalVisible(false);
//         }}
//       />
//       <RequestModal
//         visible={requestModal}
//         type={selectedType}
//         onClose={() => setRequestModal(false)}
//         onSubmit={handleSubmit}
//       />

//       {/* ── Reminder Modal ── */}
//       <Modal
//         isVisible={reminderModal}
//         onBackdropPress={() => setReminderModal(false)}
//         onBackButtonPress={() => setReminderModal(false)}
//         style={{margin: 0, justifyContent: 'flex-end'}}
//         animationIn="slideInUp"
//         animationOut="slideOutDown">
//         <View
//           style={{
//             backgroundColor: '#EAF4FB',
//             borderTopLeftRadius: 20,
//             borderTopRightRadius: 20,
//             padding: 20,
//             maxHeight: '85%',
//           }}>
//           {/* Header */}
//           <View style={{flexDirection: 'row', alignItems: 'center', marginBottom: 16}}>
//             <Text style={{fontSize: 18, fontWeight: '700', color: '#1A2E4A', marginLeft: 8}}>
//               🔔  Set a New Reminder
//             </Text>
//           </View>

//           {/* Reminder text input */}
//           <View
//             style={{
//               backgroundColor: '#fff',
//               borderRadius: 10,
//               paddingHorizontal: 12,
//               paddingVertical: 10,
//               marginBottom: 14,
//             }}>
//             <TextInput
//               placeholder="Reminder text"
//               placeholderTextColor="#90A9C0"
//               value={reminderText}
//               onChangeText={setReminderText}
//               style={{color: '#1A2E4A', fontSize: 14, minHeight: 60}}
//               multiline
//             />
//           </View>

//           {/* DateTime picker row */}
//           <View
//             style={{
//               borderWidth: 1,
//               borderColor: '#90A9C0',
//               borderRadius: 10,
//               padding: 12,
//               marginBottom: 16,
//               backgroundColor: '#fff',
//             }}>
//             <Text style={{fontSize: 11, color: '#90A9C0', marginBottom: 6}}>Reminder Time</Text>
//             {/* Date row: MM / DD / YYYY */}
//             <View style={{flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8}}>
//               {/* Month */}
//               <View style={{alignItems: 'center'}}>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setMonth(d.getMonth() + 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▲</Text></TouchableOpacity>
//                 <Text style={{fontSize: 16, fontWeight: '600', color: '#1A2E4A', marginHorizontal: 4}}>
//                   {String(reminderDate.getMonth() + 1).padStart(2, '0')}
//                 </Text>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setMonth(d.getMonth() - 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▼</Text></TouchableOpacity>
//               </View>
//               <Text style={{fontSize: 18, color: '#90A9C0'}}>/</Text>
//               {/* Day */}
//               <View style={{alignItems: 'center'}}>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setDate(d.getDate() + 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▲</Text></TouchableOpacity>
//                 <Text style={{fontSize: 16, fontWeight: '600', color: '#1A2E4A', marginHorizontal: 4}}>
//                   {String(reminderDate.getDate()).padStart(2, '0')}
//                 </Text>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setDate(d.getDate() - 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▼</Text></TouchableOpacity>
//               </View>
//               <Text style={{fontSize: 18, color: '#90A9C0'}}>/</Text>
//               {/* Year */}
//               <View style={{alignItems: 'center'}}>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setFullYear(d.getFullYear() + 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▲</Text></TouchableOpacity>
//                 <Text style={{fontSize: 16, fontWeight: '600', color: '#1A2E4A', marginHorizontal: 4}}>
//                   {reminderDate.getFullYear()}
//                 </Text>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setFullYear(d.getFullYear() - 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▼</Text></TouchableOpacity>
//               </View>
//               <Text style={{fontSize: 16, color: '#90A9C0', marginHorizontal: 8}}>  </Text>
//               {/* Hour */}
//               <View style={{alignItems: 'center'}}>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setHours(d.getHours() + 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▲</Text></TouchableOpacity>
//                 <Text style={{fontSize: 16, fontWeight: '600', color: '#1A2E4A', marginHorizontal: 4}}>
//                   {String(reminderDate.getHours() % 12 || 12).padStart(2, '0')}
//                 </Text>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setHours(d.getHours() - 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▼</Text></TouchableOpacity>
//               </View>
//               <Text style={{fontSize: 18, color: '#90A9C0'}}>:</Text>
//               {/* Minute */}
//               <View style={{alignItems: 'center'}}>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setMinutes(d.getMinutes() + 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▲</Text></TouchableOpacity>
//                 <Text style={{fontSize: 16, fontWeight: '600', color: '#1A2E4A', marginHorizontal: 4}}>
//                   {String(reminderDate.getMinutes()).padStart(2, '0')}
//                 </Text>
//                 <TouchableOpacity onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setMinutes(d.getMinutes() - 1);
//                   setReminderDate(d);
//                 }}><Text style={{fontSize: 18, color: '#1A2E4A'}}>▼</Text></TouchableOpacity>
//               </View>
//               {/* AM/PM */}
//               <TouchableOpacity
//                 style={{marginLeft: 6}}
//                 onPress={() => {
//                   const d = new Date(reminderDate);
//                   d.setHours((d.getHours() + 12) % 24);
//                   setReminderDate(d);
//                 }}>
//                 <Text style={{fontSize: 14, fontWeight: '700', color: '#1A2E4A'}}>
//                   {reminderDate.getHours() >= 12 ? 'PM' : 'AM'}
//                 </Text>
//               </TouchableOpacity>
//             </View>
//           </View>

//           {/* Add Reminder button */}
//           <TouchableOpacity
//             style={{
//               backgroundColor: reminderText.trim() ? '#6B8FB5' : '#B0C4D8',
//               borderRadius: 25,
//               paddingVertical: 14,
//               alignItems: 'center',
//               marginBottom: 20,
//             }}
//             disabled={!reminderText.trim()}
//             onPress={() => {
//               dispatch(
//                 chat.actions.createReminder({
//                   chatId: key?._id,
//                   content: reminderText.trim(),
//                   reminderTime: reminderDate.toISOString(),
//                 } as any),
//               );
//               setReminderText('');
//               const d = new Date();
//               d.setMinutes(d.getMinutes() + 30);
//               setReminderDate(d);
//             }}>
//             <Text style={{color: '#fff', fontWeight: '700', fontSize: 15}}>Add Reminder</Text>
//           </TouchableOpacity>

//           {/* Upcoming reminders list */}
//           <Text style={{fontWeight: '700', fontSize: 15, color: '#1A2E4A', marginBottom: 10}}>
//             Upcoming Reminders
//           </Text>
//           {reminders.filter((r: any) => r.status === 'pending').length === 0 ? (
//             <Text style={{color: '#90A9C0', textAlign: 'center', paddingVertical: 16}}>
//               No pending reminders for this chat.
//             </Text>
//           ) : (
//             reminders
//               .filter((r: any) => r.status === 'pending')
//               .map((r: any) => (
//                 <View
//                   key={r._id}
//                   style={{
//                     flexDirection: 'row',
//                     alignItems: 'center',
//                     backgroundColor: '#fff',
//                     borderRadius: 10,
//                     padding: 12,
//                     marginBottom: 8,
//                   }}>
//                   <View style={{flex: 1}}>
//                     <Text style={{fontWeight: '600', color: '#1A2E4A'}}>{r.content}</Text>
//                     <Text style={{fontSize: 11, color: '#90A9C0', marginTop: 2}}>
//                       {new Date(r.reminderTime).toLocaleString()}
//                     </Text>
//                   </View>
//                   <TouchableOpacity
//                     style={{
//                       backgroundColor: '#FDDEDE',
//                       borderRadius: 8,
//                       paddingHorizontal: 10,
//                       paddingVertical: 6,
//                     }}
//                     onPress={() =>
//                       dispatch(chat.actions.deleteReminder(r._id as any))
//                     }>
//                     <Text style={{color: '#C0392B', fontWeight: '600', fontSize: 12}}>Cancel</Text>
//                   </TouchableOpacity>
//                 </View>
//               ))
//           )}
//         </View>
//       </Modal>

//       <Modal
//         style={styles.modalCont}
//         isVisible={isVisibile}
//         onBackButtonPress={onBackgroundPress}
//         onBackdropPress={onBackgroundPress}
//         animationInTiming={1000}
//         animationOutTiming={1000}
//         backdropTransitionInTiming={800}
//         backdropTransitionOutTiming={800}>
//         <View style={styles.modalContainer}>
//           <View style={[styles.modalCont1]}>
//             {user?.allowChatAssign && (
//               <View>
//                 <MultiSelectDropdown
//                   data={clientUsers}
//                   selectedItems={selectedItems}
//                   setSelectedItems={setSelectedItems}
//                   renderItem={renderAssignItem}
//                   userDetails={key}
//                   setRemoveItems={setRemoveItems}
//                 />
//               </View>
//             )}
//             <View style={styles.btnContainer}>
//               <Button onPress={handleOnPress} ButtonText="Save" />
//             </View>
//           </View>
//         </View>
//       </Modal>

//       <KeyboardAvoidingView
//         style={{flex: 1}}
//         behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
//         keyboardVerticalOffset={
//           Platform.OS === 'ios' ? width * 0.07 : width * 0.11
//         }>
//         <View
//           style={{
//             flex: 1,
//             width: '90%',
//             alignSelf: 'center',
//           }}>
//           <View
//             style={[
//               {
//                 flex: 1,
//                 backgroundColor: theme.BACKGROUND,
//               },
//             ]}>
//             <TouchableWithoutFeedback
//               onPress={() => {
//                 if (selectedMessageId) {
//                   setSelectedMessageId(null);
//                   setSelectedMessageObj(null);
//                 }
//               }}>
//               <FlatList
//                 inverted={true}
//                 contentContainerStyle={{
//                   paddingBottom: width * 0.2,
//                   backgroundColor: theme.BACKGROUND,
//                 }}
//                 data={chatMessages ? [...chatMessages].reverse() : []}
//                 extraData={chatMessages}
//                 renderItem={({item, index}) => renderItem(item, index)}
//                 keyExtractor={(item, index) => `${item._id}-${index}`}
//                 showsVerticalScrollIndicator={false}
//                 onEndReachedThreshold={0.5}
//                 onEndReached={() => {
//                   loadMoredata();
//                 }}
//                 ListEmptyComponent={EmptyListMessage()}
//               />
//             </TouchableWithoutFeedback>
//           </View>
//         </View>
//         <View
//           style={[
//             styles.inputContainer,
//             // {paddingVertical: !active ? width * 0.04 : width * 0.01},
//             {paddingBottom: Platform.OS === 'ios' ? 0 : 10},
//           ]}>
//           <View style={styles.inputCont}>
//             {replYFlag && (
//               <View style={styles.reply}>
//                 <View style={styles.reply1}>
//                   <View
//                     style={{
//                       padding: 10,
//                     }}>
//                     <Text style={styles.replayProfile}>
//                       {messenger === 'outgoing'
//                         ? 'You'
//                         : canViewPhone
//                         ? key?.phone_number
//                         : ''}
//                     </Text>
//                     {replyItem?.text && (
//                       <Text style={styles.replyMsg}>{replyItem?.text}</Text>
//                     )}
//                     {replyItem.type == 'document' && (
//                       <View style={{flexDirection: 'row'}}>
//                         <FileIcon
//                           width={width * 0.036}
//                           height={width * 0.036}
//                         />
//                         <Text style={styles.docName}>
//                           {replyItem?.document?.filename}
//                         </Text>
//                       </View>
//                     )}
//                   </View>
//                   <View>
//                     {replyItem.type == 'image' &&
//                       replyItem?.image?.uploaded_id && (
//                         <Image
//                           resizeMode="contain"
//                           source={{
//                             uri: thumbnails[replyItem?.image?.uploaded_id],
//                           }}
//                           style={styles.image}
//                         />
//                       )}
//                     {replyItem.type == 'video' &&
//                       replyItem?.video?.uploaded_id && (
//                         <View style={{position: 'relative'}}>
//                           <View style={styles.playButtonContainer}>
//                             <Play width={width * 0.05} height={width * 0.05} />
//                           </View>
//                           <Image
//                             source={{
//                               uri: thumbnails[replyItem?.video?.uploaded_id],
//                             }}
//                             style={styles.image}
//                           />
//                         </View>
//                       )}

//                     <TouchableOpacity
//                       style={{
//                         marginLeft: 'auto',
//                         position: 'absolute',
//                         top: -5,
//                         right: 8,
//                       }}
//                       onPress={() => {
//                         seReplayFlag(false), setReplayItem({});
//                       }}>
//                       <Cancel />
//                     </TouchableOpacity>
//                   </View>
//                 </View>
//               </View>
//             )}
//             <View
//               style={[
//                 styles.reply,
//                 {
//                   backgroundColor:
//                     currentTheme === 'light' ? theme.CARD : 'transparent',
//                 },
//               ]}>
//               <View style={styles.reply1}>
//                 {uploadMedia && uploadMedia?.type === 'image' ? (
//                   <View style={styles.media}>
//                     <Image
//                       source={{
//                         uri: uploadMedia?.res?.path || uploadMedia?.res?.uri,
//                       }}
//                       style={styles.img}
//                     />
//                     <TouchableOpacity
//                       onPress={handleMediaSend}
//                       style={styles.cancel}>
//                       <Cancel />
//                     </TouchableOpacity>
//                   </View>
//                 ) : null}

//                 {uploadMedia && uploadMedia?.type === 'video' ? (
//                   <View style={styles.media}>
//                     <View style={styles.videoCont}>
//                       <Play width={width * 0.07} height={width * 0.07} />
//                     </View>
//                     <TouchableOpacity onPress={handleMediaSend}>
//                       <Cancel />
//                     </TouchableOpacity>
//                   </View>
//                 ) : null}

//                 {uploadMedia && uploadMedia?.type === 'document' ? (
//                   <View style={styles.media}>
//                     <View style={styles.documnet}>
//                       <FileIcon width={width * 0.036} height={width * 0.036} />
//                       <Text style={styles.docName}>
//                         {uploadMedia?.res?.name}
//                       </Text>
//                     </View>
//                     <TouchableOpacity onPress={handleMediaSend}>
//                       <Cancel />
//                     </TouchableOpacity>
//                   </View>
//                 ) : null}
//               </View>
//             </View>

//             <View style={styles.cont2}>
//               <TouchableOpacity
//                 onPress={() => {
//                   setActive(!active);
//                 }}
//                 style={[
//                   styles.add,
//                   currentTheme === 'light' && styles.addShadow,
//                 ]}>
//                 <Plus
//                   style={{transform: [{rotate: active ? '40deg' : '90deg'}]}}
//                   stroke={currentTheme == 'dark' ? '#fff' : '#000'}
//                 />
//               </TouchableOpacity>
//               <View
//                 style={[
//                   styles.inputBox,
//                   currentTheme === 'light' && styles.inputBoxShadow,
//                 ]}>
//                 <TextInput
//                   editable={isChatEnable || key?.isBlocked ? false : true}
//                   value={messages}
//                   // onChangeText={text => setMessages(text)}
//                   onChangeText={text => {
//                     // setMessages(text);
//                     handleChangeText(text);

//                     // Check if text includes a backslash
//                     // if (text.includes('\\')) {
//                     //   dispatch(chat.actions.fetchQuickMessages(undefined));
//                     //   setModalVisible(true);
//                     //                       //   // Do whatever you want here, e.g., show a tooltip or trigger command mode
//                     // }
//                     // Find the last index of backslash

//                     // const index = text.lastIndexOf('\\');

//                     // ✅ Show modal if new '\' is typed
//                     // if (index !== -1 && index !== lastBackslashIndex) {
//                     //   setLastBackslashIndex(index);
//                     //   setModalVisible(true);
//                     // }

//                     // // ✅ Reset when '\' is deleted
//                     // if (index === -1 && lastBackslashIndex !== -1) {
//                     //   setLastBackslashIndex(-1);
//                     // }
//                   }}
//                   multiline={true}
//                   placeholderTextColor={theme.GARY}
//                   placeholder={
//                     key?.isBlocked
//                       ? 'The contact has been blocked'
//                       : !isChatEnable
//                       ? placeholder
//                       : 'You can only send templates'
//                   }
//                   style={styles.input}
//                 />
//               </View>

//               <TouchableOpacity
//                 disabled={
//                   isChatEnable || (!uploadMedia && messages.length === 0)
//                 }
//                 onPress={handleSendMessage}
//                 style={[
//                   styles.msgSend,
//                   {
//                     opacity:
//                       isChatEnable || (!uploadMedia && messages.length === 0)
//                         ? 0.5
//                         : 1,
//                   },
//                 ]}>
//                 {sending || isLoading ? (
//                   <ActivityIndicator size="small" color="#fff" />
//                 ) : (
//                   <SendIcon />
//                 )}
//               </TouchableOpacity>
//             </View>
//           </View>
//           {active && (
//             <View style={styles.modal}>
//               <FlatList
//                 horizontal
//                 contentContainerStyle={{
//                   flexGrow: 1,
//                   justifyContent: 'space-evenly',
//                 }}
//                 data={buttons}
//                 renderItem={({item}) => renderButtonItem(item)}
//                 keyExtractor={(item, index) => item.id.toString()}
//               />
//             </View>
//           )}
//         </View>
//       </KeyboardAvoidingView>
//     </SafeAreaView>
//   );
// };

// export default ChatScreen;
import {
  ButtonComponent,
  ChatBotMessages,
  DocumentComponent,
  ImageComponent,
  InteractiveMessage,
  LocationMessage,
  OrderMessages,
  TemplateMessages,
  TextComponent,
  VideoComponent,
} from './chat.component';
import {
  checkChatExpired,
  detectKeyboardActive,
  formatDate,
  toUpper,
} from '../../utils/functions/functions';
import {io} from 'socket.io-client';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
import Sound from 'react-native-sound';
import chatScreenStyles from './styles';
import {
  ActivityIndicator,
  FlatList,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  TouchableWithoutFeedback,
} from 'react-native';
import {Appconfig} from '../../config/config';
import {navigate} from '../../utils/navigation';
import React, {useEffect, useRef, useState} from 'react';
import AudioPlayer from './AudioPlayer.component';
import {useUtility} from '../../hooks/useUtility';
import {chat} from '../../redux/slices/chat.slice';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../redux/store/rootReducer';
import {chatList} from '../../redux/slices/chatList.slice';
import {
  useFocusEffect,
  useNavigation,
  useRoute,
} from '@react-navigation/native';
import Profile from '../../components/Profile/Profile.component';
import {
  Arrow,
  FileIcon,
  Menu,
  Play,
  Plus,
  SendIcon,
  SwipeArrow,
} from '../../assets/images';
import {buttons, menuOptions} from '../../constants/filterOptions';
import {useUploadMediaFiles} from '../../hooks/useUploadMediaFiles';
import {
  uploadToMetaRequest,
} from '../../services/api/chatRequests';
import {
  AppState,
  BackHandler,
  PermissionsAndroid,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  WaveformRecorderView,
  type WaveformRecorderViewRef,
} from 'react-native-waveform-recorder';
import Icon from 'react-native-vector-icons/MaterialCommunityIcons';
import InputField from '../../components/TextInput/TextInput.component';
import Cancel from '../../assets/images/icons/ArrowIcon';
import {width} from '../../constants/measurements';
import {mediaUpload} from '../../redux/slices/mediaUpload.slice';
import Modal from 'react-native-modal';
import MultiSelectDropdown from '../../components/Dropdown/MultiSelect.component';
import Button from '../../components/Button/Button.component';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import RequestModal from './LocationAddress.screen';
import QuickMessagesModal from './QuickMessages.screen';
import RNFS from 'react-native-fs';
import {C} from '../../constants';

export interface sidebarItems {
  label: string;
  svg: any;
  color: string;
}
interface keyItems {
  isBlocked: any;
  name: string | undefined;
  _id: string;
  phone_number: string;
  last_msg_received_at: string;
  phone_number_id?: string;
  accountId?: string;
}
interface ReplayItem {
  id?: string;
  text?: string;
  type?: string;
  document?: {
    filename?: string;
    // image:{
    //   uploaded_id: string
    // }
  };
  image?: {
    uploaded_id?: string;
  };
  video?: {
    uploaded_id?: string;
  };
}
interface MessageItem {
  _id: string;
  messages: any[]; // or a more specific type
}
const ChatScreen = () => {
  const {uploadDocument} = useUploadMediaFiles();
  const navigation = useNavigation();
  const {theme, currentTheme} = useTheme();
  const styles = chatScreenStyles(theme);
  // const {key, screen} = useRoute().params;
  const {key, screen} = (useRoute().params ?? {}) as {
    key: keyItems;
    screen: string;
  };
  const isKeyboardVisible = detectKeyboardActive();
  const dispatch = useDispatch();
  const chatMessages: MessageItem[] = useSelector(
    (state: RootState) => state.chat.data,
  );
  const chatFilter = useSelector((state: RootState) => state.chat.chatFilter);
  const loading = useSelector((state: RootState) => state.chat.loader);
  const isFetch = useSelector((state: RootState) => state.chat.isFetch);
  const {isConnected} = useUtility();
  const count = useSelector((state: RootState) => state.chat.count);
  const [messages, setMessages] = useState('');
  const [isChatEnable, setIsChatEnable] = useState(
    checkChatExpired(key?.last_msg_received_at),
  );
  const [flag, setFlag] = useState(false);
  const searchCount = useSelector((state: RootState) => state.chat.searchCount);
  const user = useSelector((state: RootState) => state.authSlice.user);
  const [modal, setModal] = useState(false);
  const [replYFlag, seReplayFlag] = useState(false);
  const [replyItem, setReplayItem] = useState<ReplayItem>({});
  const [messenger, setMessenger] = useState();
  const chatListFilter = useSelector(
    (state: RootState) => state.chatList.chatFilter,
  );
  const isLoading = useSelector((state: RootState) => state.loader.loading);
  const uploadMedia = useSelector(
    (state: RootState) => state.mediaUpload.media,
  );
  const quickMessages = useSelector(
    (state: RootState) => state.chat.quickMessages,
  );
  // Updated: use '/' instead of backslash for command trigger (mobile keyboards often hide '\\')
  const placeholder = "Write message or type '/' for commands";

  const [removeItems, setRemoveItems] = useState<string[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [lastSlashIndex, setLastSlashIndex] = useState(-1);
  const [selectedMessageId, setSelectedMessageId] = useState<string | null>(
    null,
  );
  const [selectedMessageObj, setSelectedMessageObj] = useState<any | null>(
    null,
  );
  const [visible, setVisible] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const clientUsers = useSelector((state: RootState) => state.chat.clientUsers);
  const [active, setActive] = useState(false);
  const [sending, setSending] = useState(false);
  const [thumbnails, setThumbnail] = useState<any>({});
  const [currentlyPlayingAudioId, setCurrentlyPlayingAudioId] = useState<string | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [recordTime, setRecordTime] = useState('00:00');
  const recorderRef = useRef<WaveformRecorderViewRef>(null);
  const recordIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<number>(0);
  const isCancelledRef = useRef<boolean>(false);

  useEffect(() => {
    return () => {
      if (recordIntervalRef.current) {
        clearInterval(recordIntervalRef.current);
      }
      try {
        Sound.setCategory('Playback', true);
      } catch (err) {
        console.warn('Audio session cleanup failed:', err);
      }
    };
  }, []);

  const onStartRecord = async () => {
    try {
      if (Platform.OS === 'android') {
        const grant = await PermissionsAndroid.request(
          PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
        );

        if (grant !== PermissionsAndroid.RESULTS.GRANTED) {
          console.warn('Microphone permission denied');
          Toast.show({
            type: ALERT_TYPE.WARNING,
            title: 'Permission Denied',
            textBody: 'Microphone permission is required to record audio.',
          });
          return;
        }
      }

      setIsRecording(true);
      setRecordTime('00:00');
      isCancelledRef.current = false;

      // Start precise JS timer
      startTimeRef.current = Date.now();
      recordIntervalRef.current = setInterval(() => {
        const elapsedSecs = Math.floor((Date.now() - startTimeRef.current) / 1000);
        const mm = Math.floor(elapsedSecs / 60).toString().padStart(2, '0');
        const ss = (elapsedSecs % 60).toString().padStart(2, '0');
        setRecordTime(`${mm}:${ss}`);
      }, 1000);

      // Trigger native start on next tick
      setTimeout(() => {
        recorderRef.current?.start();
      }, 150);

      console.log('Recording started');
    } catch (err) {
      console.error('Failed to start recording:', err);
      setIsRecording(false);
      if (recordIntervalRef.current) {
        clearInterval(recordIntervalRef.current);
        recordIntervalRef.current = null;
      }
    }
  };

  const onStopRecord = async () => {
    try {
      if (recordIntervalRef.current) {
        clearInterval(recordIntervalRef.current);
        recordIntervalRef.current = null;
      }
      isCancelledRef.current = false;
      recorderRef.current?.stop();
    } catch (err) {
      console.error('Failed to stop recording:', err);
      setIsRecording(false);
    }
  };

  const onCancelRecord = async () => {
    try {
      if (recordIntervalRef.current) {
        clearInterval(recordIntervalRef.current);
        recordIntervalRef.current = null;
      }
      isCancelledRef.current = true;
      recorderRef.current?.stop();
      setIsRecording(false);
      setRecordTime('00:00');
      console.log('Recording cancelled');
    } catch (err) {
      console.error('Failed to cancel recording:', err);
      setIsRecording(false);
    }
  };

  const handleRecordingComplete = async (e: any) => {
    // Reset audio category to playback after recording stops
    try {
      Sound.setCategory('Playback', true);
    } catch (err) {
      console.warn('Failed to reset audio session category after stopping record:', err);
    }

    if (isCancelledRef.current) {
      isCancelledRef.current = false;
      setIsRecording(false);
      setRecordTime('00:00');
      if (e.uri) {
        try {
          const pathWithoutPrefix = e.uri.replace('file://', '');
          const exists = await RNFS.exists(pathWithoutPrefix);
          if (exists) {
            await RNFS.unlink(pathWithoutPrefix);
          }
        } catch (err) {
          console.warn('Failed to delete cancelled recording file:', err);
        }
      }
      return;
    }

    const resultPath = e.uri;
    console.log('Recording stopped, path:', resultPath);

    if (resultPath) {
      const sourcePath = resultPath.startsWith('file://') ? resultPath.replace('file://', '') : resultPath;
      const tempFileName = `voice_temp_${Date.now()}.mp4`;
      const tempPath = `${RNFS.CachesDirectoryPath}/${tempFileName}`;

      try {
        const sourceExists = await RNFS.exists(sourcePath);
        if (!sourceExists) {
          console.error('Source recording file does not exist:', sourcePath);
          return;
        }

        // Copy to safe temp file before unmounting/deleting the view
        await RNFS.copyFile(sourcePath, tempPath);
        console.log('Successfully copied recorded file to safe temp path:', tempPath);

        // Safe to unmount the recorder view now that the file is copied to a persistent temp location!
        setIsRecording(false);
        setRecordTime('00:00');

        const fileUri = `file://${tempPath}`;
        const fileName = `voice_${Date.now()}.mp4`;

        const isSocketConnected = await waitForSocketConnection();
        if (!isSocketConnected) {
          Toast.show({
            type: ALERT_TYPE.DANGER,
            title: 'Connection Error',
            textBody: 'Please check your connection.',
          });
          await RNFS.unlink(tempPath).catch(() => {});
          return;
        }
        const socket = socketRef.current;

        const fileToUpload = {
          uri: fileUri,
          name: fileName,
          type: 'audio/mp4',
        };

        const phoneNumberId = key?.phone_number_id || key?.accountId;
        setSending(true);

        const uploadedMediaId = await uploadToMetaRequest(
          fileToUpload,
          phoneNumberId,
        );

        if (!uploadedMediaId) {
          Toast.show({
            type: ALERT_TYPE.DANGER,
            title: 'Upload Failed',
            textBody: 'Failed to upload audio to Meta.',
          });
          setSending(false);
          await RNFS.unlink(tempPath).catch(() => {});
          return;
        }

        // Build the socket payload in WhatsApp audio format with the Meta ID
        const audioPayload = {
          type: 'audio',
          to: key?.phone_number,
          chatId: key?._id,
          phone_number_id: phoneNumberId || '',
          message: {
            replyMsgId: replYFlag ? replyItem.id : null,
            audio: {
              id: uploadedMediaId,
              voice: true,
            },
          },
        };

        console.log('🎙️ [AUDIO SEND] Emitting socket payload:', JSON.stringify(audioPayload, null, 2));

        socket.emit('message:send', audioPayload, (res: any) => {
          setSending(false);
          if (!res || !res.success) {
            Toast.show({
              type: ALERT_TYPE.DANGER,
              title: 'Send Failed',
              textBody: 'Audio message failed to send.',
            });
            RNFS.unlink(tempPath).catch(() => {});
          } else {
            console.log('✅ [AUDIO SEND] Socket send success!');
            if (replYFlag) {
              seReplayFlag(false);
            }
            const messageData = res.data;
            if (messageData && messageData._id) {
              const localFileName = `${messageData._id}.mp4`;
              const localPath = `${RNFS.CachesDirectoryPath}/${localFileName}`;
              const destPath = localPath.startsWith('file://') ? localPath.replace('file://', '') : localPath;

              RNFS.copyFile(tempPath, destPath)
                .then(() => {
                  console.log('🎙️ [AUDIO SEND] Copied recorded audio to local cache:', destPath);
                  dispatch(chat.actions.setChatFlag(true));
                  dispatch(chat.actions.setChaMessagest(messageData));
                  RNFS.unlink(tempPath).catch(() => {});
                })
                .catch(err => {
                  console.error('🎙️ [AUDIO SEND] Failed to copy recorded audio to local cache:', err);
                  dispatch(chat.actions.setChatFlag(true));
                  dispatch(chat.actions.setChaMessagest(messageData));
                  RNFS.unlink(tempPath).catch(() => {});
                });
            } else {
              dispatch(chat.actions.setChatFlag(true));
              dispatch(chat.actions.setChaMessagest(messageData));
              RNFS.unlink(tempPath).catch(() => {});
            }
          }
        });
      } catch (err) {
        console.error('Failed to process and send audio:', err);
        setSending(false);
        await RNFS.unlink(tempPath).catch(() => {});
      }
    }
  };
  const handleThumbnailReady = (thumbnail: string, messageId: any) => {
    setThumbnail((prev: any) => ({
      ...prev,
      [messageId]: thumbnail,
    }));
  };
  function handleBackButtonClick() {
    dispatch(chatList.actions.setEmptyChatList({data: []}));
    let payload = {
      ...chatListFilter,
      page: 1,
      hasNextPage: false,
      // searchKey: '',
    };

    // Ensure Home reads page=1 by updating the filter first, then fetch
    dispatch(chatList.actions.setChatFilter(payload as any));
    dispatch(chatList.actions.fetchChatList(payload as any));

    // Always go to Home screen via BottomStack -> HomeStack -> HOME
    navigate(StacKEnum.BOTTOMSTACK as any, {
      screen: StacKEnum.HOMESTACK,
      params: {
        screen: authStackEnum.HOME,
      },
    });

    return true;
  }

  // Ensure Android hardware back also returns to Home
  useFocusEffect(
    React.useCallback(() => {
      const onBackPress = () => {
        handleBackButtonClick();
        return true;
      };

      // Use the subscription API; removeEventListener no longer exists in RN 0.78+
      const subscription = BackHandler.addEventListener(
        'hardwareBackPress',
        onBackPress,
      );

      return () => {
        subscription.remove();
      };
    }, [chatListFilter]),
  );

  const notificationSoundRef = useRef<Sound | null>(null);
  const notificationMsgSendRef = useRef<Sound | null>(null);

  useEffect(() => {
    notificationSoundRef.current = new Sound('msg.mp3', Sound.MAIN_BUNDLE, error => {
      if (error) {
        console.warn('Failed to load message sound', error);
      }
    });
    notificationMsgSendRef.current = new Sound('messagesend.mp3', Sound.MAIN_BUNDLE, error => {
      if (error) {
        console.warn('Failed to load message send sound', error);
      }
    });

    return () => {
      if (notificationSoundRef.current) {
        notificationSoundRef.current.release();
        notificationSoundRef.current = null;
      }
      if (notificationMsgSendRef.current) {
        notificationMsgSendRef.current.release();
        notificationMsgSendRef.current = null;
      }
    };
  }, []);

  const chatFilterRef = useRef(chatFilter.page);
  useEffect(() => {
    chatFilterRef.current = chatFilter.page;
  }, [chatFilter.page]);
  const socketRef = useRef<any>(null);

  const waitForSocketConnection = async (timeoutMs = 1500): Promise<boolean> => {
    const socket = socketRef.current;
    if (!socket) return false;
    if (socket.connected) return true;

    console.log('🔌 [Socket] Disconnected, attempting immediate reconnect...');
    socket.connect();

    const checkInterval = 100;
    let elapsed = 0;
    while (elapsed < timeoutMs) {
      if (socket.connected) {
        return true;
      }
      await new Promise(resolve => setTimeout(resolve, checkInterval));
      elapsed += checkInterval;
    }
    return socket.connected;
  };

  // Keep key in a ref to avoid stale closure in socket listener
  const keyRef = useRef(key);
  useEffect(() => {
    keyRef.current = key;
  }, [key]);

  // Track processed message IDs to prevent duplicates
  const processedMessageIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    const token = user?.token;
    const tenantID = user?.tenantID;

    if (!token || !tenantID) {
      return;
    }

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
        console.log('🔌 [Socket] App returned to active state, manually reconnecting socket...');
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

    // Handle last message time update
    socket.on('lastMessageTime', chatData => {
      const {chatId, fullDocument} = chatData;
      if (chatId === keyRef.current?._id) {
        const {last_msg_received_at} = fullDocument;
        const chatEnabled = checkChatExpired(last_msg_received_at);
        setIsChatEnable(chatEnabled);
      }
    });

    // Handle new message
    socket.on(
      'newMessage',
      (message: {
        chatId: string;
        messageId: string;
        flag?: string;
        timestamp?: string;
        message?: any;
        message_type?: string;
        status?: number;
        location?: any;
      }) => {
        console.log('🤖 [Webhook/Chatbot Incoming Message Hit - Chat]', JSON.stringify(message, null, 2));
        const {
          chatId,
          messageId,
          flag: msgFlag,
          timestamp,
          message: messageData,
        } = message;

        // Only process messages for this chat (use keyRef.current to avoid stale closure)
        if (chatId === keyRef.current?._id && msgFlag === 'incoming') {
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
          const chatEnabled = checkChatExpired(timestamp);
          setIsChatEnable(chatEnabled);
          Sound.setCategory('Playback', true);
          notificationMsgSendRef.current?.play();

          const rawTimestamp = message.timestamp || messageData?.timestamp;
          let createdAt: string;
          if (!rawTimestamp) {
            createdAt = new Date().toISOString();
          } else if (
            typeof rawTimestamp === 'string' &&
            rawTimestamp.includes('T')
          ) {
            // Already an ISO string
            createdAt = rawTimestamp;
          } else {
            // Unix timestamp (seconds) - convert to ISO
            createdAt = new Date(Number(rawTimestamp) * 1000).toISOString();
          }

          // Determine message type - check multiple possible locations
          // IMPORTANT: Also check for location data in the message object
          let messageType =
            message.message_type ||
            messageData?.type ||
            messageData?.message_type;

          // Special handling for location messages - detect by location data presence
          // Check multiple possible locations for the location data
          const hasLocationData = messageData?.location || message.location;
          if (!messageType && hasLocationData) {
            messageType = 'location';
          }

          // Check for interactive message responses (location_request, address, etc.)
          if (!messageType && messageData?.interactive) {
            messageType = 'interactive';
          }

          // Build normalized message - ensure location data is properly structured
          let normalizedMessageData = messageData;

          // If location is at top level of message, wrap it properly
          if (
            messageType === 'location' &&
            !messageData?.location &&
            message.location
          ) {
            normalizedMessageData = {
              ...messageData,
              location: message.location,
            };
          }

          const normalizedMessage = {
            _id: messageId,
            message_type: messageType,
            message: normalizedMessageData,
            flag: msgFlag,
            status: message.status,
            createdAt,
          };

          if (normalizedMessage._id && normalizedMessage.message_type) {
            dispatch(chat.actions.setChatFlag(true));
            dispatch(chat.actions.setChaMessagest(normalizedMessage));
          } else {
            // Fallback: fetch the message via API
            dispatch(
              chat.actions.fetchLastChatMessages({id: messageId} as any),
            );
          }
        }

        // Handle outgoing messages received via socket (e.g. sent from another device)
        else if (msgFlag === 'outgoing' && chatId === keyRef.current?._id) {
          // Check if we already have this message (deduplication)
          if (processedMessageIds.current.has(messageId)) {
            return;
          }
          processedMessageIds.current.add(messageId);

          Sound.setCategory('Playback', true);
          notificationSoundRef.current?.play();

          // Build normalized message from the socket payload for outgoing messages
          // Handle both ISO string and Unix timestamp formats
          const rawTimestamp = message.timestamp || messageData?.timestamp;
          let createdAt: string;
          if (!rawTimestamp) {
            createdAt = new Date().toISOString();
          } else if (
            typeof rawTimestamp === 'string' &&
            rawTimestamp.includes('T')
          ) {
            // Already an ISO string
            createdAt = rawTimestamp;
          } else {
            // Unix timestamp (seconds) - convert to ISO
            createdAt = new Date(Number(rawTimestamp) * 1000).toISOString();
          }

          // Determine message type - check multiple possible locations
          let outgoingMessageType = message.message_type || messageData?.type;

          // Special handling for location messages
          if (
            !outgoingMessageType &&
            (messageData?.location || message.location)
          ) {
            outgoingMessageType = 'location';
          }

          // Check for interactive messages
          if (!outgoingMessageType && messageData?.interactive) {
            outgoingMessageType = 'interactive';
          }

          let normalizedMessageData = messageData;
          if (
            outgoingMessageType === 'location' &&
            !messageData?.location &&
            message.location
          ) {
            normalizedMessageData = {
              ...messageData,
              location: message.location,
            };
          }

          const normalizedMessage = {
            _id: messageId,
            message_type: outgoingMessageType,
            message: normalizedMessageData,
            flag: msgFlag,
            status: message.status,
            createdAt,
          };

          if (normalizedMessage._id && normalizedMessage.message_type) {
            dispatch(chat.actions.setChatFlag(true));
            dispatch(chat.actions.setChaMessagest(normalizedMessage));
          }
        }
      },
    );

    // Handle status change batch (new server implementation)
    socket.on('statusChangeBatch', (data: any) => {
      console.log('🤖 [Webhook/Chatbot Status Change Batch - Chat]', JSON.stringify(data, null, 2));
      const updates = data?.updates || [];
      updates.forEach((update: any) => {
        const normalizedStatus = {
          _id: update._id || update.id,
          status: update.status,
        };

        if (normalizedStatus._id && normalizedStatus.status !== undefined) {
          dispatch(chat.actions.setStatusUpdate(true));
          dispatch(chat.actions.setChaMessagest(normalizedStatus));
        }
      });
    });

    // Handle status change (read receipts / tick updates)
    socket.on('statusChange', (message: any) => {
      console.log('🤖 [Webhook/Chatbot Status Change - Chat]', JSON.stringify(message, null, 2));
      // Normalize: ensure _id exists (server may send messageId or id)
      const normalizedStatus = {
        _id: message._id || message.messageId || message.id,
        status: message.status,
      };

      if (normalizedStatus._id && normalizedStatus.status !== undefined) {
        dispatch(chat.actions.setStatusUpdate(true));
        dispatch(chat.actions.setChaMessagest(normalizedStatus));
      } else {
      }
    });

    // Handle DND status change
    socket.on('dnd', (chatData: any) => {});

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
        socket.off('statusChange');
        socket.off('lastMessageTime');
        socket.off('dnd');
        socket.disconnect();
        socketRef.current = null;
      }
    };
  }, [user?.token, user?.tenantID, dispatch]);

  const handleData = () => {
    let messageCount = 0;
    chatMessages.forEach(msg => {
      messageCount += msg?.messages?.length;
    });

    return messageCount;
  };

  const loadMoredata = () => {
    let data = handleData();

    if (count > data) {
      // setIsActive(true);
      // dispatch(loader.actions.setLoader({loading: true}));
      dispatch(
        chat.actions.fetchChatMessages({
          page: chatFilter.page + 1,
          id: key?._id,
        } as any),
      );

      dispatch(
        chat.actions.setChatFilter({
          page: chatFilter.page + 1,
          isFetch: true,
        }),
      );
    }
  };

  const handleSendMessage = async (interactiveData?: any) => {
    setSending(true);

    const isSocketConnected = await waitForSocketConnection();
    if (!isSocketConnected) {
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Connection Error',
        textBody: 'Please check your connection.',
      });
      setSending(false);
      return;
    }

    const socket = socketRef.current;
    try {
      // Helper function to send via socket with timeout
      const sendViaSocket = (payload: any): Promise<boolean> => {
        return new Promise(resolve => {
          const emitPromise = new Promise<boolean>(emitResolve => {
            socket.emit('message:send', payload, (res: any) => {
              if (!res || !res.success) {
                if (res?.code === 'RATE_LIMITED') {
                  Toast.show({
                    type: ALERT_TYPE.DANGER,
                    title: 'Rate Limited',
                    textBody: `Please retry in ${res.retryAfterMs}ms`,
                  });
                } else if (res?.code === 'OVERLOADED') {
                  Toast.show({
                    type: ALERT_TYPE.DANGER,
                    title: 'Server Overloaded',
                    textBody: 'Please try again later.',
                  });
                } else {
                  Toast.show({
                    type: ALERT_TYPE.DANGER,
                    title: 'Send Failed',
                    textBody: 'Message failed to send.',
                  });
                }
                emitResolve(false);
              } else {
                // Normalize the response message structure
                // Response structure from logs:
                // {
                //   "_id": "6978...",
                //   "chat_id": "...",
                //   "flag": "outgoing",
                //   "message_type": "interactive",
                //   "message": { "type": "interactive", "interactive": { ... } },
                //   "createdAt": "..."
                // }
                let messageData = {...res.data};

                // Ensure message_type is set (prioritize root level, fallback to inside message)
                if (!messageData.message_type && messageData.message?.type) {
                  messageData.message_type = messageData.message.type;
                }

                if (
                  (messageData.message?.interactive ||
                    messageData.message?.type === 'interactive') &&
                  messageData.message_type !== 'interactive'
                ) {
                  messageData.message_type = 'interactive';
                }

                // Specific fix for location messages
                if (
                  (messageData.message?.location ||
                    messageData.message?.type === 'location') &&
                  messageData.message_type !== 'location'
                ) {
                  messageData.message_type = 'location';
                }

                // Ensure createdAt exists
                if (!messageData.createdAt) {
                  messageData.createdAt =
                    messageData.created_at ??
                    messageData.timestamp ??
                    new Date().toISOString();
                }

                // Set flag to true so reducer handles single message correctly
                dispatch(chat.actions.setChatFlag(true));
                // Add the new message to state
                dispatch(chat.actions.setChaMessagest(messageData));
                emitResolve(true);
              }
            });
          });

          const timeoutPromise = new Promise<boolean>(timeoutResolve => {
            setTimeout(() => {
              timeoutResolve(false);
            }, 10000);
          });

          // Race the emit against the timeout
          Promise.race([emitPromise, timeoutPromise]).then(resolve);
        });
      };

      // Handle interactive messages (location request, address)
      if (
        interactiveData?.type === 'location_request_message' ||
        interactiveData?.type === 'address_message'
      ) {
        const payload = {
          type: 'interactive',
          to: key?.phone_number,
          chatId: key?._id,
          message: {
            replyMsgId: null,
            interactive: interactiveData,
          },
        };

        await sendViaSocket(payload);
        setMessages('');
        return;
      }

      // Handle text messages (no media)
      if (
        (uploadMedia?.type === undefined && messages.length > 0) ||
        (uploadMedia?.type === undefined && replYFlag)
      ) {
        const payload = {
          type: 'text',
          to: key?.phone_number,
          chatId: key?._id,
          message: {
            replyMsgId: replYFlag ? replyItem.id : null,
            text: {
              body: messages,
            },
          },
        };

        if (replYFlag) {
          seReplayFlag(false);
        }

        await sendViaSocket(payload);
      } else if (uploadMedia?.res || replYFlag) {
        // Ensure we have valid media data before proceeding
        if (!uploadMedia?.res && !replYFlag) {
          return;
        }

        let fileToUpload: {uri: string; name: string; type: string} | null =
          null;
        let mediaType = 'image'; // default

        if (uploadMedia?.type === 'document') {
          mediaType = 'document';
          fileToUpload = {
            uri: decodeURIComponent(uploadMedia?.res?.uri || ''),
            name: uploadMedia?.res?.name || 'document',
            type: uploadMedia?.res?.type || 'application/octet-stream',
          };
        } else if (uploadMedia?.res) {
          const res = uploadMedia.res;
          let fileUri = decodeURIComponent(res.path);
          const fileType = res.mime || 'image/jpeg';
          let fileName = fileUri
            ? fileUri.split('/').pop() || `media_${Date.now()}`
            : `media_${Date.now()}`;

          if (!fileUri) {
            Toast.show({
              type: ALERT_TYPE.DANGER,
              title: 'Error',
              textBody: 'Could not get media path',
            });
            return;
          }

          // On Android, the photo picker may return a synthetic/virtual path
          // or content URI (e.g., content://media/...) that axios cannot read directly.
          // Always copy to cache first to ensure we have a readable file path.
          if (Platform.OS === 'android') {
            const cachePath = `${
              RNFS.CachesDirectoryPath
            }/${Date.now()}_${fileName}`;
            try {
              // Handle both file:// URIs and content:// URIs
              const sourcePath = fileUri.startsWith('file://')
                ? fileUri.replace('file://', '')
                : fileUri;

              // Always attempt to copy to cache - this handles content URIs
              // and virtual paths that RNFS/axios cannot access directly
              await RNFS.copyFile(sourcePath, cachePath);
              fileUri = `file://${cachePath}`;
            } catch (copyError) {
              // If copy fails, the original URI might still work for some cases
              // Log for debugging but don't block - axios may still handle it
              console.warn('[Android] File copy to cache failed:', copyError);
            }
          }

          // Check if file exists
          const checkPath = fileUri.replace('file://', '');
          try {
            const exists = await RNFS.exists(checkPath);
            if (!exists) {
              Toast.show({
                type: ALERT_TYPE.DANGER,
                title: 'Error',
                textBody: 'File not found',
              });
              return;
            }
          } catch (fsError) {}

          mediaType = fileType.split('/')[0] || 'image';
          fileToUpload = {
            uri: fileUri,
            name: fileName,
            type: fileType,
          };
        }

        if (!fileToUpload) {
          return;
        }

        // Log file size for debugging
        try {
          const stat = await RNFS.stat(fileToUpload.uri.replace('file://', ''));
          const sizeMB = (stat.size / (1024 * 1024)).toFixed(2);
          if (stat.size > 10 * 1024 * 1024) {
            Toast.show({
              type: ALERT_TYPE.DANGER,
              title: 'File Too Large',
              textBody: `File is ${sizeMB}MB. Please pick a smaller file (Max 10MB).`,
            });
            return;
          }
        } catch (statErr) {}

        // Step 1: Upload file to upload-to-meta
        const phoneNumberId = key?.phone_number_id || key?.accountId;
        const uploadedMediaId = await uploadToMetaRequest(
          fileToUpload,
          phoneNumberId,
        );

        if (!uploadedMediaId) {
          return;
        }

        // Step 2: Send message via socket with the uploaded media ID
        const mediaPayload: any = {
          type: mediaType,
          to: key?.phone_number,
          chatId: key?._id,
          message: {
            replyMsgId: replYFlag ? replyItem.id : null,
          },
        };

        // Build the media object based on type
        if (mediaType === 'image') {
          mediaPayload.message.image = {
            id: uploadedMediaId,
            caption: messages || '',
          };
        } else if (mediaType === 'video') {
          mediaPayload.message.video = {
            id: uploadedMediaId,
            caption: messages || '',
          };
        } else if (mediaType === 'document') {
          mediaPayload.message.document = {
            id: uploadedMediaId,
            filename: fileToUpload.name,
            caption: messages || '',
          };
        }

        if (replYFlag) {
          seReplayFlag(false);
        }

        await sendViaSocket(mediaPayload);
        dispatch(mediaUpload.actions.setMediaUpload(null));
      }
      setMessages('');
      if (chatFilter.page > 1) {
        setFlag(true);
      }
    } finally {
      setSending(false);
    }
  };

  const renderItem = (item: any, index: any) => {
    return (
      <View key={`${item._id}-${index}`}>
        <View style={{alignSelf: 'center'}}>
          <Text style={styles.date}>{formatDate(item._id)}</Text>
        </View>
        {item?.messages?.length > 0
          ? item.messages.map(
              (
                msg: {
                  message_type: string;
                  _id?: string;
                  flag?: string;
                  reply_to?: any;
                },
                msgIndex: any,
              ) => {
                const isSelected = selectedMessageId === (msg?._id || null);
                return (
                  <View
                    key={msg?._id || `msg-${msgIndex}`}
                    style={
                      isSelected
                        ? {
                            backgroundColor: theme.GRAY_LIGHT,
                            marginLeft: -width * 0.05,
                            marginRight: -width * 0.05,
                            paddingHorizontal: width * 0.05,
                          }
                        : undefined
                    }>
                    {msg?.message_type === 'text' && (
                      <TextComponent
                        search={search}
                        item={msg}
                        reply={value => {
                          seReplayFlag(value);
                        }}
                        playItem={(item: any) => {
                          setReplayItem(item);
                        }}
                        messenger={item => {
                          setMessenger(item);
                        }}
                        onSelect={() => {
                          if (selectedMessageId === (msg?._id || null)) {
                            setSelectedMessageId(null);
                            setSelectedMessageObj(null);
                          } else {
                            setSelectedMessageId(msg?._id || null);
                            setSelectedMessageObj(msg);
                          }
                        }}
                      />
                    )}
                    {msg?.message_type === 'button' && (
                      <ButtonComponent
                        item={msg}
                        reply={value => {
                          seReplayFlag(value);
                        }}
                        playItem={(item: any) => {
                          setReplayItem(item);
                        }}
                        messenger={item => {
                          setMessenger(item);
                        }}
                        search={search}
                        onSelect={() => {
                          if (selectedMessageId === (msg?._id || null)) {
                            setSelectedMessageId(null);
                            setSelectedMessageObj(null);
                          } else {
                            setSelectedMessageId(msg?._id || null);
                            setSelectedMessageObj(msg);
                          }
                        }}
                      />
                    )}
                    {msg?.message_type === 'image' && (
                      <ImageComponent
                        item={msg}
                        phoneNumberId={key?.phone_number_id || key?.accountId || ''}
                        reply={value => {
                          seReplayFlag(value);
                        }}
                        playItem={(item: any) => {
                          setReplayItem(item);
                        }}
                        onThumbnailReady={(thumb, id) =>
                          handleThumbnailReady(thumb, id)
                        }
                        messenger={item => {
                          setMessenger(item);
                        }}
                        search={search}
                        onSelect={() => {
                          if (selectedMessageId === (msg?._id || null)) {
                            setSelectedMessageId(null);
                            setSelectedMessageObj(null);
                          } else {
                            setSelectedMessageId(msg?._id || null);
                            setSelectedMessageObj(msg);
                          }
                        }}
                      />
                    )}
                    {msg?.message_type === 'document' && (
                      <DocumentComponent
                        item={msg}
                        reply={value => {
                          seReplayFlag(value);
                        }}
                        playItem={(item: any) => {
                          setReplayItem(item);
                        }}
                        messenger={item => {
                          setMessenger(item);
                        }}
                        search={search}
                        onSelect={() => {
                          if (selectedMessageId === (msg?._id || null)) {
                            setSelectedMessageId(null);
                            setSelectedMessageObj(null);
                          } else {
                            setSelectedMessageId(msg?._id || null);
                            setSelectedMessageObj(msg);
                          }
                        }}
                      />
                    )}
                    {msg?.message_type === 'audio' && (
                      <AudioPlayer
                        audio={msg}
                        currentlyPlayingId={currentlyPlayingAudioId}
                        setCurrentlyPlayingId={setCurrentlyPlayingAudioId}
                        phoneNumberId={key?.phone_number_id || key?.accountId || ''}
                      />
                    )}
                    {msg?.message_type === 'video' && (
                      <VideoComponent
                        item={msg}
                        reply={value => {
                          seReplayFlag(value);
                        }}
                        playItem={(item: any) => {
                          setReplayItem(item);
                        }}
                        onThumbnailReady={(thumb, id) =>
                          handleThumbnailReady(thumb, id)
                        }
                        messenger={item => {
                          setMessenger(item);
                        }}
                        // thumbnail={videoThumbnail}
                        // setThumbnail={setvideoThumbnail}
                        search={search}
                        onSelect={() => {
                          if (selectedMessageId === (msg?._id || null)) {
                            setSelectedMessageId(null);
                            setSelectedMessageObj(null);
                          } else {
                            setSelectedMessageId(msg?._id || null);
                            setSelectedMessageObj(msg);
                          }
                        }}
                      />
                    )}
                    {msg?.message_type === 'interactive' && (
                      <ChatBotMessages search={search} item={msg} />
                    )}
                    {msg?.message_type === 'location' && (
                      <LocationMessage search={search} content={msg} />
                    )}
                    {msg?.message_type === 'template' && (
                      <TemplateMessages
                        item={msg}
                        reply={value => {
                          seReplayFlag(value);
                        }}
                        playItem={(item: any) => {
                          setReplayItem(item);
                        }}
                        messenger={item => {
                          setMessenger(item);
                        }}
                        search={search}
                        onSelect={() => {
                          if (selectedMessageId === (msg?._id || null)) {
                            setSelectedMessageId(null);
                            setSelectedMessageObj(null);
                          } else {
                            setSelectedMessageId(msg?._id || null);
                            setSelectedMessageObj(msg);
                          }
                        }}
                      />
                    )}
                    {msg?.message_type === 'order' && (
                      <OrderMessages
                        item={msg}
                        // reply={value => {
                        //   seReplayFlag(value);
                        // }}
                        // playItem={(item: boolean) => {
                        //   setReplayItem(item);
                        // }}
                        messenger={item => {
                          setMessenger(item);
                        }}
                        search={search}
                      />
                    )}

                    {/* Inline forward action removed in favor of header icon */}
                  </View>
                );
              },
            )
          : null}
      </View>
    );
  };

  const onClickProfile = async (item: string) => {
    if (item === 'Templates') {
      dispatch(chat.actions.fetchTemplateMessages({}));
      navigate(authStackEnum.TEMPLATE, {key: key});
    } else if (item === 'Image/Video') {
      uploadDocument('media', key, replYFlag, replyItem, seReplayFlag);
    } else if (item === 'File') {
      uploadDocument('doc', key, replYFlag, replyItem, seReplayFlag);
    } else if (item === 'Request Location') {
      handlePress('location');
      // dispatch(chat.actions.fetchQuickMessages());\
      // await dispatch(chat.actions.fetchQuickMessages(undefined));
      // setModalVisible(true);
      // navigate(authStackEnum.QUICKMESSAGES, {key: key});
      // uploadDocument('audio', key);
    } else if (item === 'Request Address') {
      handlePress('address');
    }
  };

  const renderButtonItem = (item: sidebarItems) => {
    // const formattedLabel = item.label.replace(/[\/ ]/g, '\n'); //  replace / or space with newline

    return (
      // <View>
      <View style={styles.buttonContainer}>
        <TouchableOpacity
          disabled={item.label !== 'Templates' && isChatEnable ? true : false}
          onPress={() => onClickProfile(item.label)}
          style={[
            styles.sidebarItems,
            {
              backgroundColor: item.color,
              opacity: item.label !== 'Templates' && isChatEnable ? 0.25 : 1,
            },
          ]}>
          <item.svg width={width * 0.05} height={width * 0.05} />
        </TouchableOpacity>
        <Text
          style={[
            styles.label,
            {opacity: item.label !== 'Templates' && isChatEnable ? 0.25 : 1},
          ]}>
          {item.label}
        </Text>
      </View>
      // </View>
    );
  };
  useEffect(() => {
    if (search.length) {
      dispatch(
        chat.actions.fetchChatSearch({chatId: key?._id, search: search}),
      );
    } else {
      dispatch(chat.actions.setChatSerachCount(0));
    }
  }, [search]);
  const [isVisibile, setIsVisible] = useState(false);
  const handleOnClickMenu = ({item}: {item: string}) => {
    if (item === 'Search') {
      setVisible(true);
    } else if (item === 'User Assign' && user?.allowChatAssign) {
      dispatch(chat.actions.fetchClientUsers({} as any));
      setIsVisible(true);
      // navigate(authStackEnum.PROFILE, {screens: 'chat', data: key});
    } else if (item === 'Block') {
      let payload = {
        chatId: key?._id,
        isBlock: key?.isBlocked ? false : true,
      };
      dispatch(chat.actions.blockUnblock(payload as any));
    }
    setModal(false);
  };
  const handleSearch = (value: string) => {
    setSearch(value);
  };

  const handleMediaSend = () => {
    dispatch(mediaUpload.actions.setMediaUpload(null));
  };

  const EmptyListMessage = () => {
    return (
      <>
        {loading ? (
          <></>
        ) : // <View style={{}}>
        //   <ActivityIndicator color={'#0293D2'} size={'large'} />
        // </View>
        !isConnected ? (
          <Text style={styles.emptyText}>Please Connect to a network</Text>
        ) : null}
      </>
    );
  };
  const onBackgroundPress = () => {
    setIsVisible(false);
  };
  const handleOnPress = () => {
    let payload = {
      chatId: key?._id,
      userIdsToAssign: selectedItems.length > 0 ? selectedItems : [],
      userIdsToRemove: removeItems?.length > 0 ? removeItems : [],
    };
    dispatch(chat.actions.userAssign(payload as any));
    setIsVisible(false);
  };
  const renderAssignItem = (item: {
    _id: string;
    username:
      | string
      | number
      | boolean
      | React.ReactElement<any, string | React.JSXElementConstructor<any>>
      | Iterable<React.ReactNode>
      | React.ReactPortal
      | null
      | undefined;
  }) => {
    return (
      <View
        style={[
          styles.item,
          {
            backgroundColor: selectedItems.includes(item?._id)
              ? '#E9ECEF'
              : theme.CARD,
          },
        ]}>
        <Text
          style={[
            styles.selectedTextStyle,
            {
              color: selectedItems.includes(item?._id)
                ? theme.GRAY_DARK
                : theme.TEXT_BLACK,
            },
          ]}>
          {item.username}
        </Text>
      </View>
    );
  };
  const handleOnpress = () => {
    navigate(authStackEnum.PROFILE, {screens: 'chat', data: key});
  };

  // store previous text (not for rendering)
  const prevTextRef = useRef('');
  // store the last handled slash position so we don't re-handle the same '/'
  const lastHandledSlashPos = useRef(-1);

  const handleChangeText = (newText: string) => {
    const prevText = prevTextRef.current;

    // find first index where strings differ (or prev ended)
    const maxLen = Math.max(prevText.length, newText.length);
    let firstDiffIndex = -1;
    for (let i = 0; i < maxLen; i++) {
      const prevChar = prevText[i];
      const newChar = newText[i];
      if (prevChar !== newChar) {
        firstDiffIndex = i;
        break;
      }
    }

    // Update the stored value early (so future changes compare correctly)
    prevTextRef.current = newText;
    setMessages(newText);

    if (firstDiffIndex === -1) {
      // texts are identical => nothing to do
      return;
    }

    // Scan from firstDiffIndex to the end of newText, find any '/' that is newly present
    for (let i = firstDiffIndex; i < newText.length; i++) {
      const newChar = newText[i];
      const prevChar = prevText[i];

      // If newChar is '/' and prevChar isn't '/' (or prevChar is undefined)
      if (newChar === '/' && prevChar !== '/') {
        // Only handle if we haven't already handled this exact position
        if (lastHandledSlashPos.current !== i) {
          lastHandledSlashPos.current = i;
          setModalVisible(true);
        }
        // once we found the first new slash, stop scanning
        return;
      }
    }

    // If there is no '/' in the newText at all, then reset lastHandledSlashPos
    // so the modal can be shown for future new '/' typed later.
    if (!newText.includes('/')) {
      lastHandledSlashPos.current = -1;
    }

    // If user deleted the backslash (newText shorter or modified) we don't open modal here.
  };
  const [requestModal, setRequestModal] = useState(false);
  const [selectedType, setSelectedType] = useState<
    'location' | 'address' | null
  >(null);

  const handlePress = (type: 'location' | 'address') => {
    setSelectedType(type);
    setRequestModal(true);
  };

  const handleSubmit = async (data: any) => {
    let interactiveData;
    if (data) {
      if (selectedType === 'location') {
        interactiveData = await {
          type: 'location_request_message',
          body: {text: data?.message},
          action: {name: 'send_location'},
        };
      } else {
        interactiveData = await {
          type: 'address_message',
          body: {text: data?.address},
          action: {
            name: 'address_message',
            parameters: {country: data?.country?.code},
          },
        };
      }

      handleSendMessage(interactiveData);
    }
    setRequestModal(false);
  };

  return (
    <SafeAreaView
      style={[
        styles.container,
        {marginTop: Platform.OS === 'ios' ? width * 0.038 : width * 0.1},
      ]}>
      {!visible ? (
        <View style={styles.profileHeader}>
          <View style={styles.profile}>
            <TouchableOpacity
              onPress={handleBackButtonClick}
              hitSlop={{top: 10, bottom: 10, left: 10, right: 10}}
              style={{paddingHorizontal: 4}}>
              <Arrow fill={theme.TEXTCOLOR} stroke={theme.TEXTCOLOR} />
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flexDirection: 'row',
                justifyContent: 'center',
                alignItems: 'center',
              }}
              onPress={handleOnpress}>
              <Profile container={styles.profileCont} text={key?.name} />
              <Text style={styles.profileName}>
                {toUpper(key?.name || '+' + key?.phone_number)}
              </Text>
            </TouchableOpacity>
            {selectedMessageId && (
              <TouchableOpacity
                style={[styles.menu, {marginRight: 10}]}
                onPress={() => {
                  // Capture current selection, then clear highlight immediately
                  const forwardPayload = selectedMessageObj
                    ? {
                        ...selectedMessageObj,
                        phone_number_id: key?.phone_number_id || key?.accountId,
                      }
                    : null;
                  setSelectedMessageId(null);
                  setSelectedMessageObj(null);
                  // Navigate to the Contacts tab's inner stack screen with nested params
                  navigate(StacKEnum.CONTACTS as any, {
                    screen: authStackEnum.CONTACTS,
                    params: {
                      forward: true,
                      forwardMessage: forwardPayload,
                      phoneNumberId: key?.phone_number_id || key?.accountId,
                    },
                  });
                }}>
                <SwipeArrow
                  fill={theme.TEXTCOLOR}
                  stroke={theme.TEXTCOLOR}
                  style={{transform: [{rotate: '180deg'}]}} /* point right */
                />
              </TouchableOpacity>
            )}
            <TouchableOpacity
              style={styles.menu}
              onPress={() => {
                // opening menu should not keep a lingering selection
                setSelectedMessageId(null);
                setSelectedMessageObj(null);
                setModal(!modal);
              }}>
              <Menu
                style={styles.menu}
                fill={theme.TEXTCOLOR}
                stroke={theme.TEXTCOLOR}
              />
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        <InputField
          inputStyle={styles.inputStyle}
          placeholderTextColor={theme.GRAY_LIGHT}
          containerStyle={styles.containerStyle}
          icon={<Arrow stroke={currentTheme == 'dark' && '#fff'} />}
          placeholder="Search.."
          value={search}
          onPressIcon={() => {
            setVisible(false);
            dispatch(chat.actions.setChatSerachCount(0));
            setSearch('');
          }}
          onChangeText={value => {
            handleSearch(value);
          }}
          count={searchCount}
        />
      )}
      {isFetch && (
        <View>
          <ActivityIndicator color={'#0293D2'} size={'large'} />
        </View>
      )}
      {modal && (
        <View style={styles.menuContainer}>
          {menuOptions.map((item, index) => {
            const shouldHide =
              item.item === 'User Assign' && !user?.allowChatAssign;

            if (shouldHide) {
              return null;
            }

            const label =
              item.item === 'Block'
                ? key?.isBlocked
                  ? 'UnBlock'
                  : 'Block'
                : item.item;

            return (
              <TouchableOpacity
                key={index}
                onPress={() => handleOnClickMenu(item)}
                style={styles.menuCont}>
                <Text style={styles.menuText}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
      <QuickMessagesModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        onSend={(msg?: {text: string}) => {
          if (msg?.text) {
            // Insert quick message into input field for manual send
            setMessages(msg.text);
          }
          // Close the quick messages modal after inserting text
          setModalVisible(false);
        }}
      />
      <RequestModal
        visible={requestModal}
        type={selectedType}
        onClose={() => setRequestModal(false)}
        onSubmit={handleSubmit}
      />

      <Modal
        style={styles.modalCont}
        isVisible={isVisibile}
        onBackButtonPress={onBackgroundPress}
        onBackdropPress={onBackgroundPress}
        animationInTiming={1000}
        animationOutTiming={1000}
        backdropTransitionInTiming={800}
        backdropTransitionOutTiming={800}>
        <View style={styles.modalContainer}>
          <View style={[styles.modalCont1]}>
            {user?.allowChatAssign && (
              <View>
                <MultiSelectDropdown
                  data={clientUsers}
                  selectedItems={selectedItems}
                  setSelectedItems={setSelectedItems}
                  renderItem={renderAssignItem}
                  userDetails={key}
                  setRemoveItems={setRemoveItems}
                />
              </View>
            )}
            <View style={styles.btnContainer}>
              <Button onPress={handleOnPress} ButtonText="Save" />
            </View>
          </View>
        </View>
      </Modal>

      <KeyboardAvoidingView
        style={{flex: 1}}
        behavior={Platform.OS === 'ios' ? 'padding' : 'padding'}
        keyboardVerticalOffset={
          Platform.OS === 'ios' ? width * 0.07 : width * 0.11
        }>
        <View
          style={{
            flex: 1,
            width: '90%',
            alignSelf: 'center',
          }}>
          <View
            style={[
              {
                flex: 1,
                backgroundColor: theme.BACKGROUND,
              },
            ]}>
            <TouchableWithoutFeedback
              onPress={() => {
                if (selectedMessageId) {
                  setSelectedMessageId(null);
                  setSelectedMessageObj(null);
                }
              }}>
              <FlatList
                inverted={true}
                contentContainerStyle={{
                  paddingBottom: width * 0.2,
                  backgroundColor: theme.BACKGROUND,
                }}
                data={chatMessages ? [...chatMessages].reverse() : []}
                extraData={chatMessages}
                renderItem={({item, index}) => renderItem(item, index)}
                keyExtractor={(item, index) => `${item._id}-${index}`}
                showsVerticalScrollIndicator={false}
                onEndReachedThreshold={0.5}
                onEndReached={() => {
                  loadMoredata();
                }}
                ListEmptyComponent={EmptyListMessage()}
              />
            </TouchableWithoutFeedback>
          </View>
        </View>
        <View
          style={[
            styles.inputContainer,
            // {paddingVertical: !active ? width * 0.04 : width * 0.01},
            {paddingBottom: Platform.OS === 'ios' ? 0 : 10},
          ]}>
          <View style={styles.inputCont}>
            {replYFlag && (
              <View style={styles.reply}>
                <View style={styles.reply1}>
                  <View
                    style={{
                      padding: 10,
                    }}>
                    <Text style={styles.replayProfile}>
                      {messenger === 'outgoing' ? 'You' : key?.phone_number}
                    </Text>
                    {replyItem?.text && (
                      <Text style={styles.replyMsg}>{replyItem?.text}</Text>
                    )}
                    {replyItem.type == 'document' && (
                      <View style={{flexDirection: 'row'}}>
                        <FileIcon
                          width={width * 0.036}
                          height={width * 0.036}
                        />
                        <Text style={styles.docName}>
                          {replyItem?.document?.filename}
                        </Text>
                      </View>
                    )}
                  </View>
                  <View>
                    {replyItem.type == 'image' &&
                      replyItem?.image?.uploaded_id && (
                        <Image
                          resizeMode="contain"
                          source={{
                            uri: thumbnails[replyItem?.image?.uploaded_id],
                          }}
                          style={styles.image}
                        />
                      )}
                    {replyItem.type == 'video' &&
                      replyItem?.video?.uploaded_id && (
                        <View style={{position: 'relative'}}>
                          <View style={styles.playButtonContainer}>
                            <Play width={width * 0.05} height={width * 0.05} />
                          </View>
                          <Image
                            source={{
                              uri: thumbnails[replyItem?.video?.uploaded_id],
                            }}
                            style={styles.image}
                          />
                        </View>
                      )}

                    <TouchableOpacity
                      style={{
                        marginLeft: 'auto',
                        position: 'absolute',
                        top: -5,
                        right: 8,
                      }}
                      onPress={() => {
                        seReplayFlag(false), setReplayItem({});
                      }}>
                      <Cancel />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            )}
            <View
              style={[
                styles.reply,
                {
                  backgroundColor:
                    currentTheme === 'light' ? theme.CARD : 'transparent',
                },
              ]}>
              <View style={styles.reply1}>
                {uploadMedia && uploadMedia?.type === 'image' ? (
                  <View style={styles.media}>
                    <Image
                      source={{
                        uri: uploadMedia?.res?.path || uploadMedia?.res?.uri,
                      }}
                      style={styles.img}
                    />
                    <TouchableOpacity
                      onPress={handleMediaSend}
                      style={styles.cancel}>
                      <Cancel />
                    </TouchableOpacity>
                  </View>
                ) : null}

                {uploadMedia && uploadMedia?.type === 'video' ? (
                  <View style={styles.media}>
                    <View style={styles.videoCont}>
                      <Play width={width * 0.07} height={width * 0.07} />
                    </View>
                    <TouchableOpacity onPress={handleMediaSend}>
                      <Cancel />
                    </TouchableOpacity>
                  </View>
                ) : null}

                {uploadMedia && uploadMedia?.type === 'document' ? (
                  <View style={styles.media}>
                    <View style={styles.documnet}>
                      <FileIcon width={width * 0.036} height={width * 0.036} />
                      <Text style={styles.docName}>
                        {uploadMedia?.res?.name}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={handleMediaSend}>
                      <Cancel />
                    </TouchableOpacity>
                  </View>
                ) : null}
              </View>
            </View>

            <View style={styles.cont2}>
              <TouchableOpacity
                onPress={() => {
                  setActive(!active);
                }}
                style={[
                  styles.add,
                  currentTheme === 'light' && styles.addShadow,
                ]}>
                <Plus
                  style={{transform: [{rotate: active ? '40deg' : '90deg'}]}}
                  stroke={currentTheme == 'dark' ? '#fff' : '#000'}
                />
              </TouchableOpacity>
              <View
                style={[
                  styles.inputBox,
                  currentTheme === 'light' && styles.inputBoxShadow,
                  { flexDirection: 'row', alignItems: 'center' }
                ]}>
                {isRecording ? (
                  <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, paddingHorizontal: 10, justifyContent: 'space-between' }}>
                    <TouchableOpacity onPress={onCancelRecord} style={{ padding: 5 }}>
                      <Icon name="trash-can-outline" size={24} color="#ff3333" />
                    </TouchableOpacity>
                    <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1, marginHorizontal: 8 }}>
                      <WaveformRecorderView
                        ref={recorderRef}
                        style={{ height: 40, flex: 1 }}
                        playedBarColor={theme.BUTTON_COLOR}
                        unplayedBarColor={theme.GARY || '#cccccc'}
                        showBackground={false}
                        showTime={false}
                        onComplete={handleRecordingComplete}
                      />
                      <Text style={{ color: theme.DARK, fontSize: 14, fontFamily: C.font.Medium, marginLeft: 8 }}>
                        {recordTime}
                      </Text>
                    </View>
                    <TouchableOpacity onPress={onStopRecord} style={{ backgroundColor: theme.BUTTON_COLOR, padding: 6, borderRadius: 20 }}>
                      <Icon name="check" size={18} color="#fff" />
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    <TextInput
                      editable={isChatEnable || key?.isBlocked ? false : true}
                      value={messages}
                      onChangeText={text => {
                        handleChangeText(text);
                      }}
                      multiline={true}
                      placeholderTextColor={theme.GARY}
                      placeholder={
                        key?.isBlocked
                          ? 'The contact has been blocked'
                          : !isChatEnable
                          ? placeholder
                          : 'You can only send templates'
                      }
                      style={[styles.input, { flex: 1 }]}
                    />
                    {!key?.isBlocked && !isChatEnable && (
                      <TouchableOpacity onPress={onStartRecord} style={{ paddingHorizontal: 8 }}>
                        <Icon name="microphone" size={24} color={theme.GARY} />
                      </TouchableOpacity>
                    )}
                  </>
                )}
              </View>

              <TouchableOpacity
                disabled={
                  isChatEnable || (!uploadMedia && messages.length === 0) || isRecording
                }
                onPress={handleSendMessage}
                style={[
                  styles.msgSend,
                  {
                    opacity:
                      isChatEnable || (!uploadMedia && messages.length === 0) || isRecording
                        ? 0.5
                        : 1,
                  },
                ]}>
                {sending || isLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <SendIcon />
                )}
              </TouchableOpacity>
            </View>
          </View>
          {active && (
            <View style={styles.modal}>
              <FlatList
                horizontal
                contentContainerStyle={{
                  flexGrow: 1,
                  justifyContent: 'space-evenly',
                }}
                data={buttons}
                renderItem={({item}) => renderButtonItem(item)}
                keyExtractor={(item, index) => item.id.toString()}
              />
            </View>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

export default ChatScreen;

