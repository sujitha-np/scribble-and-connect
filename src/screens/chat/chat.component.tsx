import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
  Button,
  TextStyle,
  Animated,
  Dimensions,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {dgl, width} from '../../constants/measurements';
import {formatTime} from '../../utils/functions/functions';
import {C} from '../../constants';
import ReadIcon from '../../assets/images/icons/ReadIcon';
import {Appconfig} from '../../config/config';
import {DOCUMENT_PATH} from '../../constants/filePath';
import FileViewer from 'react-native-file-viewer';
import {useRenderMedia} from '../../hooks/useRenderMediaFiles';
import MapView, {Marker, PROVIDER_DEFAULT} from 'react-native-maps';
import {
  SetStateAction,
  JSXElementConstructor,
  ReactElement,
  ReactNode,
  useEffect,
  useState,
  useRef,
  Key,
  ReactPortal,
  useCallback,
} from 'react';
import Video from 'react-native-video';
import {
  DeliveredIcon,
  FileIcon,
  ImageIcon,
  NotAllowed,
  Play,
  SwipeArrow,
} from '../../assets/images';
import {navigate} from '../../utils/navigation';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import {AnyIfEmpty, useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../redux/store/rootReducer';
import FastImage from 'react-native-fast-image';
import moment from 'moment';
import {Gesture, GestureDetector} from 'react-native-gesture-handler';
import {boolean} from 'yup';
import Swipeable from 'react-native-gesture-handler/Swipeable';
import SwipeIcon from '../../assets/images/icons/SwipeArrow';
import SwipeableWrapper from './Swipable.component';
import {chat} from '../../redux/slices/chat.slice';
import {
  fetchMedia,
  fetchMediaFileRequest,
} from '../../services/api/chatRequests';
import {WebView} from 'react-native-webview';
interface TextProps {
  item?: any;
  search?: string;
  reply?: (value: boolean) => void | undefined;
  playItem?: any;
  messenger?: ((value: any | undefined) => void | undefined) | undefined;
  onSelect?: () => void;
}
interface ImageProps {
  item?: any;
  reply?: (value: boolean) => void | undefined;
  playItem?: any;
  thumbnail?: string;
  setThumbnail?: any;
  search?: string;
  phoneNumberId?: string;
  onThumbnailReady?: (value: string, value2: string) => void;
  messenger?: ((value: any | undefined) => void | undefined) | undefined;
  onSelect?: () => void;
}
interface DocumentProps {
  item?: any;
  reply?: (value: boolean) => void | undefined;
  playItem?: any;
  thumbnail?: string;
  setThumbnail?: any;
  search?: string;
  phoneNumberId?: string;
  onThumbnailReady?: (value: string, value2: string) => void;
  messenger?: ((value: any | undefined) => void | undefined) | undefined;
  onSelect?: () => void;
}
interface HighlightedTextProps {
  text?: string | any;
  highlight: string | undefined;
  sender: boolean;
  textStyle?: TextStyle;
}

const HighlightedText: React.FC<HighlightedTextProps> = ({
  text,
  highlight,
  sender,
  textStyle,
}) => {
  const {theme} = useTheme();
  const styles = chatStyles(theme);
  if (!highlight)
    return (
      <Text style={[sender ? styles.sender : styles.receiver, styles.lab, textStyle]}>
        {text}
      </Text>
    );

  const regex = new RegExp(`(${highlight})`, 'gi');
  const parts = text ? text.split(regex) : [];

  return (
    <Text>
      {parts.map(
        (
          part:
            | string
            | number
            | boolean
            | ReactElement<any, string | JSXElementConstructor<any>>
            | Iterable<ReactNode>
            | null
            | undefined,
          index: Key | null | undefined,
        ) =>
          typeof part === 'string' &&
          part.toLowerCase() === highlight.toLowerCase() ? (
            <Text key={index} style={[styles.highlight]}>
              {part}
            </Text>
          ) : (
            <Text
              style={[sender ? styles.sender : styles.receiver, textStyle]}
              key={index}>
              {part}
            </Text>
          ),
      )}
    </Text>
  );
};

export const createPanGesture = (
  translationX: any,
  replay: boolean,
  setReplay: {(value: SetStateAction<boolean>): void; (arg0: boolean): void},
  setReplayItem: {
    (value: SetStateAction<boolean>): void;
    (arg0: boolean): void;
  },
  scrollEnabled: any,
) => {
  const threshold = width * 0.1;
  let alertShown = false;

  return Gesture.Pan()
    .onBegin(event => {})
    .onUpdate(event => {
      if (event.translationX > 0) {
        // Restrict to right direction only
        translationX.setValue(event.translationX);
        if (event.translationX >= threshold && !alertShown) {
          alertShown = true;
          setReplayItem(true);
          setReplay(true);
        }
      }
    })
    .onEnd(() => {
      alertShown = false;
      setReplayItem(false);
      // Spring animation to smoothly reset the position after swipe
      Animated.spring(translationX, {
        toValue: 0,
        useNativeDriver: true,
      }).start();
    })
    .runOnJS(true);
};

const renderReplyContent = (
  reply_to: {
    message_type: any;
    content: any;
    fileName: string;
    uploaded_id?: string;
    templateName?: string;
  },
  mode: string,
  doc?: any,
  phoneNumberId?: string,
) => {
  if (!reply_to) return null;
  const {theme} = useTheme();
  const styles = chatStyles(theme);

  const path = reply_to?.filePath;
  const extension = path?.split('.').pop();
  const [thumbnail, setThumbnail] = useState(null);
  useEffect(() => {
    const fetchThumbnail = async () => {
      const base64Image = await fetchMediaFileRequest(
        reply_to?.uploaded_id,
        phoneNumberId,
      );
      if (base64Image) {
        setThumbnail(base64Image);
      }
    };
    fetchThumbnail();
  }, [phoneNumberId]);

  switch (reply_to.message_type) {
    case 'text':
    case 'button':
      return (
        <Text style={mode === 'outgoing' ? styles.replay : styles.replay1}>
          {reply_to.content}
        </Text>
      );
    case 'image':
      return (
        <Image
          resizeMode="contain"
          source={{uri: thumbnail || ''}}
          style={styles.imageReplay}
        />
      );
    case 'video':
      return (
        <>
          {thumbnail ? (
            <View style={{position: 'relative'}}>
              <View style={styles.playButtonContainer}>
                <Play width={width * 0.08} height={width * 0.08} />
              </View>
              <Image source={{uri: thumbnail}} style={styles.imageReplay} />
            </View>
          ) : (
            <View style={styles.videoReplayCont}>
              <Play width={width * 0.05} height={width * 0.05} />
            </View>
          )}
        </>
      );

    case 'document':
      return (
        <View style={{flexDirection: 'row'}}>
          <FileIcon width={width * 0.036} height={width * 0.036} />
          <Text style={styles.docName}>{reply_to?.fileName}</Text>
        </View>
      );
    case 'template':
      return (
        <View style={{flexDirection: 'row'}}>
          <Text>Template : {reply_to?.templateName}</Text>
        </View>
      );
    default:
      return null;
  }
};

export const TextComponent = (props: TextProps) => {
  const {theme} = useTheme();
  const styles = chatStyles(theme);

  const handleSwipe = (isSwiped: boolean) => {
    props.reply(isSwiped);
    props.playItem(props.item?.message);
    props.messenger?.(props.item?.flag);
  };

  return (
    <SwipeableWrapper onSwipe={handleSwipe} onLongPress={props.onSelect}>
      <View style={styles.container}>
        <View>
          {props.item?.flag === 'outgoing' ? (
            <View style={styles.container1}>
              {props.item?.reply_to && (
                <View style={styles.ReplayCont}>
                  <Text style={styles.replay}>
                    {props.item?.reply_to.sender}
                  </Text>
                  {renderReplyContent(
                    props.item?.reply_to,
                    'outgoing',
                    props.item.phone_number_id,
                  )}
                </View>
              )}
              <HighlightedText
                text={props.item?.message?.text}
                highlight={props.search}
                sender={true}
              />
              {RenderStatus(props.item)}
            </View>
          ) : (
            <View style={styles.container2}>
              {props.item?.reply_to && (
                <View style={styles.ReplayCont1}>
                  <Text style={styles.replay1}>
                    {props.item?.reply_to.sender}
                  </Text>

                  {renderReplyContent(
                    props.item?.reply_to,
                    'incoming',
                    props.item.phone_number_id,
                  )}
                </View>
              )}
              <HighlightedText
                text={props.item?.message?.text}
                highlight={props.search}
                sender={false}
              />
              <Text style={styles.time2}>
                {' '}
                {formatTime(props.item?.createdAt)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </SwipeableWrapper>
  );
};

export const ButtonComponent = (props: TextProps) => {
  const {theme} = useTheme();
  const styles = chatStyles(theme);

  const handleSwipe = (isSwiped: boolean) => {
    props.reply?.(isSwiped);
    props.playItem?.(props.item?.message);
    props.messenger?.(props.item?.flag);
  };

  const buttonText =
    props.item?.message?.button?.text ||
    props.item?.message?.button?.payload ||
    '';

  return (
    <SwipeableWrapper onSwipe={handleSwipe} onLongPress={props.onSelect}>
      <View style={styles.container}>
        <View>
          {props.item?.flag === 'outgoing' ? (
            <View style={styles.container1}>
              {props.item?.reply_to && (
                <View style={styles.ReplayCont}>
                  <Text style={styles.replay}>
                    {props.item?.reply_to.sender}
                  </Text>
                  {renderReplyContent(
                    props.item?.reply_to,
                    'outgoing',
                    props.item.phone_number_id,
                  )}
                </View>
              )}
              <HighlightedText
                text={buttonText}
                highlight={props.search}
                sender={true}
              />
              {RenderStatus(props.item)}
            </View>
          ) : (
            <View style={styles.container2}>
              {props.item?.reply_to && (
                <View style={styles.ReplayCont1}>
                  <Text style={styles.replay1}>
                    {props.item?.reply_to.sender}
                  </Text>

                  {renderReplyContent(
                    props.item?.reply_to,
                    'incoming',
                    props.item.phone_number_id,
                  )}
                </View>
              )}
              <HighlightedText
                text={buttonText}
                highlight={props.search}
                sender={false}
              />
              <Text style={styles.time2}>
                {' '}
                {formatTime(props.item?.createdAt)}
              </Text>
            </View>
          )}
        </View>
      </View>
    </SwipeableWrapper>
  );
};

export const ImageComponent = (props: ImageProps) => {
  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [urlFailed, setUrlFailed] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  useEffect(() => {
    
    const fetchThumbnail = async () => {
      const imageData = props.item.message?.image;

      // Get media_id from various possible locations in the response
      const mediaId =
        imageData?.uploaded_id ||
        imageData?.media_id ||
        props.item.message?.media_id ||
        props.item.media_id;

      // For incoming messages (from WhatsApp webhook), use the direct URL
      if (imageData?.url) {
                setThumbnail(imageData.url);
        props?.onThumbnailReady?.(imageData.url, imageData.id);
        return;
      }

      // For outgoing messages (uploaded to server), fetch via API using media_id
      if (mediaId) {
                const base64Image = await fetchMediaFileRequest(
          mediaId,
          props.item.phone_number_id || props.phoneNumberId,
        );
        if (base64Image) {
                    setThumbnail(base64Image);
          props?.onThumbnailReady?.(base64Image, mediaId);
        } else {
                    setIsLoading(false);
        }
        return;
      }

      // For incoming messages without URL (fallback), try to fetch via WhatsApp media ID
      if (imageData?.id) {
                const base64Image = await fetchMediaFileRequest(
          imageData.id,
          props.item.phone_number_id || props.phoneNumberId,
        );
        if (base64Image) {
                    setThumbnail(base64Image);
          props?.onThumbnailReady?.(base64Image, imageData.id);
        } else {
                    setIsLoading(false);
        }
        return;
      }

            setIsLoading(false);
    };
    fetchThumbnail();
  }, [props.item, props.phoneNumberId]);

  // Fallback: If the direct URL fails to load, try fetching via API
  useEffect(() => {
    const fetchFallbackThumbnail = async () => {
      const imageData = props.item.message?.image;
      if (urlFailed && imageData?.id) {
                const base64Image = await fetchMediaFileRequest(
          imageData.id,
          props.item.phone_number_id || props.phoneNumberId,
        );
        if (base64Image) {
                    setThumbnail(base64Image);
          props?.onThumbnailReady?.(base64Image, imageData.id);
        } else {
                    setIsLoading(false);
        }
      } else if (urlFailed) {
        setIsLoading(false);
      }
    };
    if (urlFailed) {
      fetchFallbackThumbnail();
    }
  }, [urlFailed]);

  // Handler for when image URL fails to load
  const handleImageError = () => {
        if (!urlFailed) {
      setUrlFailed(true);
    }
  };

  const {theme} = useTheme();
  const styles = chatStyles(theme);
  const handleSwipe = (isSwiped: boolean) => {
    props.reply(isSwiped);
    props.playItem(props.item?.message);
    props.messenger?.(props.item?.flag);
  };

  return (
    <SwipeableWrapper onSwipe={handleSwipe} onLongPress={props.onSelect}>
      {props.item.flag === 'outgoing' ? (
        <View style={styles.imageContainer}>
          {props.item?.reply_to && (
            <View style={styles.ReplayCont}>
              <Text style={styles.replay}>{props.item?.reply_to.sender}</Text>
              {renderReplyContent(
                props.item?.reply_to,
                'outgoing',
                props.item.phone_number_id,
              )}
            </View>
          )}
          <TouchableOpacity
            onPress={() => {
              // Pass the already loaded thumbnail and filename directly
              const imageData = props.item.message?.image;
              const filename =
                imageData?.filename || imageData?.name || 'image.jpg';
              navigate(authStackEnum.VIDEO, {
                data: thumbnail,
                item: 'image',
                filename: filename,
                phoneNumberId: props.phoneNumberId || props.item.phone_number_id,
              });
            }}>
            <View>
              {thumbnail ? (
                <Image
                  source={{uri: thumbnail}}
                  style={styles.image}
                  onError={handleImageError}
                  onLoadEnd={() => setIsLoading(false)}
                />
              ) : (
                <View style={[styles.image, {backgroundColor: '#f0f0f0'}]} />
              )}
              {isLoading && thumbnail && (
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: 'rgba(0,0,0,0.1)',
                  }}>
                  <ActivityIndicator size="small" color="#25D366" />
                </View>
              )}
            </View>
            {props.item.message?.image?.caption && (
              <HighlightedText
                text={props.item.message?.image.caption}
                highlight={props.search}
                sender={true}
              />
            )}
            {RenderStatus(props.item)}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.imageContainer2}>
          {props.item?.reply_to && (
            <View style={styles.ReplayCont1}>
              <Text style={styles.replay1}>{props.item?.reply_to.sender}</Text>

              {renderReplyContent(
                props.item?.reply_to,
                'incoming',
                props.item.phone_number_id,
              )}
            </View>
          )}
          <TouchableOpacity
            onPress={() => {
              // Pass the already loaded thumbnail and filename directly
              const imageData = props.item.message?.image;
              const filename =
                imageData?.filename || imageData?.name || 'image.jpg';
              navigate(authStackEnum.VIDEO, {
                data: thumbnail,
                item: 'image',
                filename: filename,
                phoneNumberId: props.phoneNumberId || props.item.phone_number_id,
              });
            }}>
            <View>
              {thumbnail ? (
                <Image
                  source={{uri: thumbnail}}
                  style={styles.image}
                  onError={handleImageError}
                  onLoadEnd={() => setIsLoading(false)}
                />
              ) : (
                <View style={[styles.image, {backgroundColor: '#f0f0f0'}]} />
              )}
              {isLoading && thumbnail && (
                <View
                  style={{
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    bottom: 0,
                    justifyContent: 'center',
                    alignItems: 'center',
                    backgroundColor: 'rgba(0,0,0,0.1)',
                  }}>
                  <ActivityIndicator size="small" color="#25D366" />
                </View>
              )}
            </View>
            {props.item.message?.image?.caption && (
              <HighlightedText
                text={props.item.message?.image.caption}
                highlight={props.search}
                sender={false}
              />
            )}
            <Text style={styles.time2}>
              {' '}
              {formatTime(props.item?.createdAt)}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SwipeableWrapper>
  );
};
// const RenderStatus = (item: any) => {

//   const {theme} = useTheme();
//   const styles = chatStyles(theme);
//   return (
//     <View
//       style={{
//         marginLeft: 'auto',
//         flexDirection: 'row',
//         paddingLeft: 5,
//       }}>
//       <Text style={styles.time}> {formatTime(item?.createdAt)}</Text>
//       {item?.status === 1 ? (
//         <View style={{marginTop: -1}}>
//           <Image
//             style={{
//               width: width * 0.045,
//               height: width * 0.045,
//               resizeMode: 'contain',
//             }}
//             source={C.images.chat.check}
//           />
//           {/* <ReadIcon width={width * 0.045} height={width * 0.045} /> */}
//         </View>
//       ) : item?.status === 2 ? (
//         <Image
//           style={{
//             width: width * 0.045,
//             height: width * 0.045,
//             resizeMode: 'contain',
//           }}
//           source={C.images.chat.check}
//         />
//       ) : item?.status === 3 ? (
//         <View style={{}}>
//           <DeliveredIcon width={width * 0.045} height={width * 0.045} />
//         </View>
//       ) : item?.status === 4 ? (
//         <View
//           style={{paddingHorizontal: 2, paddingTop: 2, alignItems: 'center'}}>
//           <NotAllowed width={width * 0.045} height={width * 0.045} />
//         </View>
//       ) : null}
//     </View>
//   );
// };






const RenderStatus = (item: any) => {
  const {theme} = useTheme();
  const styles = chatStyles(theme);

  // Only show status for outgoing messages
  if (item?.flag !== 'outgoing') {
    return (
      <View style={{marginLeft: 'auto', paddingLeft: 5, alignItems: 'center'}}>
        <Text style={styles.time}>{formatTime(item?.createdAt)}</Text>
      </View>
    );
  }

  const renderIcon = () => {
    switch (item?.status) {
      case 1: // Sent - Single Tick Grey
        return (
          <View style={{marginTop: -1}}>
            <Image
              style={{
                width: width * 0.04,
                height: width * 0.04,
                resizeMode: 'contain',
              }}
              source={C.images.chat.check}
            />
          </View>
        );
      case 2: // Delivered - Double Tick Grey
        return (
           <View style={{marginTop: 2}}>
            <DeliveredIcon
              width={width * 0.045}
              height={width * 0.045}
              stroke="#34B7F1"
            />
          </View>
        );
      case 3: // Read - Double Tick Blue
        return (
          <View style={{marginTop: 2}}>
            <DeliveredIcon
              width={width * 0.045}
              height={width * 0.045}
              stroke="#34B7F1"
            />
          </View>
        );
      case 4: // Failed - Red Exclamation
        return (
          <View
            style={{paddingHorizontal: 2, paddingTop: 2, alignItems: 'center'}}>
            <NotAllowed width={width * 0.045} height={width * 0.045}  />
          </View>
        );
      default:
        // Status 0 or undefined - Sending state
        return null;
    }
  };

  return (
    <View
      style={{
        marginLeft: 'auto',
        flexDirection: 'row',
        paddingLeft: 5,
        alignItems: 'center',
      }}>
      <Text style={styles.time}>{formatTime(item?.createdAt)}</Text>
      {renderIcon()}
    </View>
  );
};
export const DocumentComponent = (props: DocumentProps) => {
  let doc = props.item.message.document || props.item.message.image;

  const getDocIcon = (docData: any) => {
    if (!docData) {
      return C.images.chat.pdf;
    }
    const format = docData.format?.toLowerCase() || '';
    const mimeType = docData.mime_type?.toLowerCase() || '';
    const filename = docData.filename?.toLowerCase() || '';

    if (
      format === 'word' ||
      mimeType === 'application/msword' ||
      mimeType === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
      filename.endsWith('.doc') ||
      filename.endsWith('.docx')
    ) {
      return C.images.chat.word;
    }

    if (
      format === 'pdf' ||
      mimeType === 'application/pdf' ||
      filename.endsWith('.pdf')
    ) {
      return C.images.chat.pdf;
    }

    if (
      format === 'excel' ||
      mimeType === 'application/vnd.ms-excel' ||
      mimeType === 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' ||
      filename.endsWith('.xls') ||
      filename.endsWith('.xlsx')
    ) {
      return C.images.chat.excel;
    }

    return C.images.chat.pdf;
  };

  const {downloadAttachment} = useRenderMedia();
  const {theme} = useTheme();
  const styles = chatStyles(theme);
  const handleSwipe = (isSwiped: boolean) => {
    props.reply(isSwiped);
    props.playItem(props.item?.message);
    props.messenger?.(props.item?.flag);
  };
  const fetchThumbnail = async () => {
    const docData = props.item?.message?.document;
    // Try uploaded_id first (for outgoing/uploaded docs), then fall back to id (for incoming docs)
    const mediaId = docData?.uploaded_id || docData?.id;

    if (!mediaId) {
            return;
    }

    const phoneNumberId = props.item?.phone_number_id || props.phoneNumberId;
    const base64 = await fetchMedia(mediaId, phoneNumberId);
    if (base64) {
      downloadAttachment(doc, base64);
    } else {
          }
  };

  return (
    <SwipeableWrapper onSwipe={handleSwipe} onLongPress={props.onSelect}>
      {props.item.flag === 'outgoing' ? (
        <View style={styles.doc1}>
          {props.item?.reply_to && (
            <View style={styles.ReplayCont}>
              <Text style={styles.replay}>{props.item?.reply_to.sender}</Text>
              {renderReplyContent(
                props.item?.reply_to,
                doc,
                'outgoing',
                props.item.phone_number_id,
              )}
            </View>
          )}
          <TouchableOpacity
            style={styles.docCont}
            onPress={() => {
              fetchThumbnail();
              // downloadAttachment(doc);
              console.log("doc.format ",doc )
            }}>
            <Image
              resizeMode="contain"
              style={{
                width: width * 0.08,
                height: width * 0.07,
              }}
              source={getDocIcon(doc)}
            />
            <Text style={[styles.pdf, {color: '#fff'}]}>{doc.filename}</Text>
          </TouchableOpacity>
          {props.item.message?.document.caption && (
            <HighlightedText
              text={props.item.message?.document.caption}
              highlight={props.search}
              sender={true}
            />
          )}
          {RenderStatus(props.item)}
        </View>
      ) : (
        <View style={styles.doc}>
          {props.item?.reply_to && (
            <View style={styles.ReplayCont1}>
              <Text style={styles.replay1}>{props.item?.reply_to.sender}</Text>

              {renderReplyContent(
                props.item?.reply_to,
                doc,
                'incoming',
                props.item.phone_number_id,
              )}
            </View>
          )}
          <TouchableOpacity
            style={styles.docCont}
            onPress={() => {
              fetchThumbnail();
            }}>
            <Image
              resizeMode="contain"
              style={{
                width: width * 0.08,
                height: width * 0.07,
              }}
              source={getDocIcon(doc)}
            />
            <Text style={styles.pdf}>{doc.filename}</Text>
          </TouchableOpacity>
          {props.item.message?.document.caption && (
            <HighlightedText
              text={props.item.message?.document.caption}
              highlight={props.search}
              sender={false}
            />
          )}

          <Text style={styles.time2}> {formatTime(props.item?.createdAt)}</Text>
        </View>
      )}
    </SwipeableWrapper>
  );
};

export const VideoComponent = (props: DocumentProps) => {
  const {theme} = useTheme();
  const styles = chatStyles(theme);

  const [thumbnail, setThumbnail] = useState(null);

  useEffect(() => {
    const fetchThumbnail = async () => {
      const base64Image = await fetchMediaFileRequest(
        props.item.message.video.uploaded_id || props.item.message.video.id,
        props.item.phone_number_id || props.phoneNumberId,
      );

      if (base64Image) {
        setThumbnail(base64Image);
        props?.onThumbnailReady(
          base64Image,
          props.item.message.video.uploaded_id,
        );
      }
    };
    fetchThumbnail();
  }, [props.item, props.phoneNumberId]);
  const handleSwipe = (isSwiped: boolean) => {
    props.reply(isSwiped);
    props.playItem(props.item?.message);
    props.messenger?.(props.item?.flag);
  };

  return (
    <SwipeableWrapper onSwipe={handleSwipe} onLongPress={props.onSelect}>
      {props.item?.flag === 'outgoing' ? (
        <View style={styles.imageContainer}>
          {props.item?.reply_to && (
            <View style={styles.ReplayCont}>
              <Text style={styles.replay}>{props.item?.reply_to.sender}</Text>
              {renderReplyContent(
                props.item?.reply_to,
                'outgoing',
                props.item.phone_number_id,
              )}
            </View>
          )}
          <TouchableOpacity
            onPress={() => {
              if (props.item?.message?.video) {
                const videoData = props.item.message.video;
                const filename =
                  videoData?.filename || videoData?.name || 'video.mp4';
                navigate(authStackEnum.VIDEO, {
                  data: videoData.uploaded_id || videoData.id,
                  item: 'video',
                  filename: filename,
                  phoneNumberId: props.item.phone_number_id || props.phoneNumberId,
                });
              }
            }}>
            <View style={styles.videoCont}>
              {thumbnail ? (
                <View style={{position: 'relative'}}>
                  {/* Play Button Positioned Above the Image */}
                  <View style={styles.playButtonContainer}>
                    <Play width={width * 0.1} height={width * 0.1} />
                  </View>
                  <Image source={{uri: thumbnail || ''}} style={styles.image} />
                </View>
              ) : (
                <Play width={width * 0.1} height={width * 0.1} />
              )}
            </View>
            {props.item.message?.video.caption && (
              <HighlightedText
                text={props.item.message?.video.caption}
                highlight={props.search}
                sender={true}
              />
            )}
            {RenderStatus(props.item)}
          </TouchableOpacity>
        </View>
      ) : (
        <View style={styles.imageContainer2}>
          {props.item?.reply_to && (
            <View style={styles.ReplayCont1}>
              <Text style={styles.replay1}>{props.item?.reply_to.sender}</Text>

              {renderReplyContent(
                props.item?.reply_to,
                'incoming',
                props.item.phone_number_id,
              )}
            </View>
          )}

          <TouchableOpacity
            onPress={() => {
              if (props.item?.message?.video) {
                const videoData = props.item.message.video;
                const filename =
                  videoData?.filename || videoData?.name || 'video.mp4';
                navigate(authStackEnum.VIDEO, {
                  data: videoData.uploaded_id || videoData.id,
                  item: 'video',
                  filename: filename,
                  videoUrl: videoData.url,
                  phoneNumberId: props.item.phone_number_id || props.phoneNumberId,
                });
              }
            }}>
            <View style={styles.videoCont}>
              {thumbnail ? (
                <View style={{position: 'relative'}}>
                  {/* Play Button Positioned Above the Image */}
                  <View style={styles.playButtonContainer}>
                    <Play width={width * 0.1} height={width * 0.1} />
                  </View>
                  <Image source={{uri: thumbnail || ''}} style={styles.image} />
                </View>
              ) : (
                <Play width={width * 0.1} height={width * 0.1} />
              )}
            </View>
            {props.item.message?.video.caption && (
              <HighlightedText
                text={props.item.message?.video.caption}
                highlight={props.search}
                sender={false}
              />
            )}
            <Text style={styles.time2}>
              {' '}
              {formatTime(props.item?.createdAt)}
            </Text>
          </TouchableOpacity>
        </View>
      )}
    </SwipeableWrapper>
  );
};
const ListMessage = ({content, search}) => {
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = chatStyles(theme);
  const {message_input} = content;
  let parcedMessage, type, bodyText, headerText, footerText, actions, buttons;

  if (message_input) {
    if (typeof message_input === 'object') {
      parcedMessage = message_input;
    } else {
      try {
        parcedMessage = JSON.parse(message_input);
      } catch (e) {
        console.error("Error parsing message_input in ListMessage:", e);
      }
    }
    type = parcedMessage?.interactive?.type;

    bodyText = parcedMessage?.interactive?.body?.text;
    headerText = parcedMessage?.interactive?.header?.text;
    footerText = parcedMessage?.interactive?.footer?.text;
    actions = parcedMessage?.interactive?.action;
    buttons = parcedMessage?.interactive?.action?.button;
  }
  const reply = content?.message?.interactive?.list_reply;

  const time = moment(content.createdAt).format('h:mm a');
  return content.flag === 'outgoing' ? (
    <>
      <View style={styles.container1}>
        {headerText && (
          <HighlightedText text={headerText} highlight={search} sender={true} />
        )}
        {bodyText && (
          <HighlightedText text={bodyText} highlight={search} sender={true} />
        )}
        {footerText && (
          <HighlightedText text={footerText} highlight={search} sender={true} />
        )}
        {RenderStatus(content)}
      </View>
      {
        // actions !== undefined ? (
        <View style={styles.container1}>
          {actions?.button && (
            <View style={styles.btnList}>
              <HighlightedText
                text={actions?.button}
                highlight={search}
                sender={true}
              />
            </View>
          )}

          {actions?.sections &&
            actions?.sections[0]?.rows.map((item: any, index: number) => {
              return (
                <View key={index} style={styles.btnCont}>
                  {item.title && (
                    <HighlightedText
                      text={item.title}
                      highlight={search}
                      sender={true}
                    />
                  )}
                </View>
              );
            })}

          {RenderStatus(content)}
        </View>
      }
    </>
  ) : (
    <View style={styles.container2}>
      <HighlightedText
        text={content.message?.interactive?.list_reply?.title}
        highlight={search}
        sender={false}
      />
      {content.message?.interactive?.list_reply?.description ? (
        <HighlightedText
          text={content.message?.interactive?.list_reply?.description}
          highlight={search}
          sender={false}
          textStyle={{fontSize: 12, marginTop: 4, opacity: 0.8}}
        />
      ) : null}
      <Text style={styles.time2}> {formatTime(content?.createdAt)}</Text>
    </View>
  );
};
const InteractiveButtonMessage = ({content, search}) => {
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = chatStyles(theme);
  const {message_input} = content;
  let parcedMessage, type, bodyText, headerText, footerText, actions, buttons;

  if (message_input) {
    if (typeof message_input === 'object') {
      parcedMessage = message_input;
    } else {
      try {
        parcedMessage = JSON.parse(message_input);
      } catch (e) {
        console.error("Error parsing message_input in InteractiveButtonMessage:", e);
      }
    }
    type = parcedMessage?.interactive?.type;

    bodyText = parcedMessage?.interactive?.body?.text;
    headerText = parcedMessage?.interactive?.header?.text;
    footerText = parcedMessage?.interactive?.footer?.text;
    actions = parcedMessage?.interactive?.action;
    buttons = parcedMessage?.interactive?.action?.button;
  }

  return content.flag === 'outgoing' ? (
    <View
      style={{
        maxWidth: '95%',
        alignSelf: 'flex-end',
        paddingVertical: 5,
      }}>
      <View style={[styles.btnContainer]}>
        {headerText && (
          <HighlightedText text={headerText} highlight={search} sender={true} />
        )}
        {bodyText && (
          <HighlightedText text={bodyText} highlight={search} sender={true} />
        )}
        {footerText && (
          <HighlightedText text={footerText} highlight={search} sender={true} />
        )}
        {RenderStatus(content)}
      </View>
      {actions?.buttons?.map((item: any, index: number) => {
        return (
          <TouchableOpacity key={index} style={[styles.ineractiveBtn, {}]}>
            {item.reply.title && (
              <View style={{padding: 3}}>
                <HighlightedText
                  text={item.reply.title}
                  highlight={search}
                  sender={true}
                />
              </View>
            )}
          </TouchableOpacity>
        );
      })}
    </View>
  ) : (
    <View style={styles.container2}>
      <HighlightedText
        text={content.message?.interactive?.button_reply?.title}
        highlight={search}
        sender={false}
      />
      <Text style={styles.time2}> {formatTime(content?.createdAt)}</Text>
    </View>
  );
};
export const InteractiveMessage = ({content, search}) => {
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = chatStyles(theme);

  // Handle potential nested interactive structure
  let interactive = content?.message?.interactive;
  if (interactive?.interactive) {
    interactive = interactive.interactive;
  }

  const {body, action} = interactive || {};

  return content.flag === 'outgoing' ? (
    <View
      style={{
        maxWidth: '95%',
        alignSelf: 'flex-end',
        paddingVertical: 5,
      }}>
      <View style={[styles.btnContainer]}>
        {interactive && (
          <HighlightedText text={body?.text} highlight={search} sender={true} />
        )}

        {action?.name && (
          <TouchableOpacity
            style={[styles.ineractiveBtn, styles.locationInteractive]}>
            <View style={{padding: 3}}>
              <HighlightedText
                text={action?.name}
                highlight={search}
                sender={true}
              />
            </View>
          </TouchableOpacity>
        )}
        {RenderStatus(content)}
      </View>
    </View>
  ) : (
    <View style={styles.container2}>
      <HighlightedText
        text={content.message?.interactive?.button_reply?.title}
        highlight={search}
        sender={false}
      />
      <Text style={styles.time2}> {formatTime(content?.createdAt)}</Text>
    </View>
  );
};
export const ChatBotMessages = (props: TextProps) => {
  const parcedMessage = props.item.message;

  // Handle potential nested interactive structure
  let interactive = parcedMessage?.interactive;
  if (interactive?.interactive) {
    interactive = interactive.interactive;
  }
  const type = interactive?.type;

  return (
    <View>
      {(type === 'list' || type === 'list_reply') && (
        <ListMessage search={props.search} content={props.item} />
      )}
      {(type === 'button' || type === 'button_reply') && (
        <InteractiveButtonMessage search={props.search} content={props.item} />
      )}
      {(type === 'location_request_message' || type === 'address_message') && (
        <InteractiveMessage search={props.search} content={props.item} />
      )}
      {type === 'nfm_reply' && (
        <NfmReplyMessage search={props.search} item={props.item} />
      )}
    </View>
  );
};

const NfmReplyMessage = ({item, search}: {item: any; search?: string}) => {
  const {theme} = useTheme();
  const styles = chatStyles(theme);

  const interactive = item?.message?.interactive;
  const nfm_reply = interactive?.nfm_reply;
  if (!nfm_reply) return null;

  // Parse the form values
  let values = {};
  try {
    values = JSON.parse(nfm_reply?.response_json)?.values || {};
  } catch (e) {}

  return (
    <View style={styles.container}>
      <View>
        {item?.flag === 'outgoing' ? (
          <View style={styles.container1}>
            {item?.reply_to && (
              <View style={styles.ReplayCont}>
                <Text style={styles.replay}>{item?.reply_to.sender}</Text>
                {renderReplyContent(
                  item?.reply_to,
                  'outgoing',
                  undefined,
                  item.phone_number_id,
                )}
              </View>
            )}
            <HighlightedText
              text={nfm_reply.body}
              highlight={search}
              sender={true}
            />
            {RenderStatus(item)}
          </View>
        ) : (
          <View style={styles.container2}>
            {item?.reply_to && (
              <View style={styles.ReplayCont1}>
                <Text style={styles.replay1}>{item?.reply_to.sender}</Text>
                <HighlightedText
                  text={item?.reply_to?.content}
                  highlight={search}
                  sender={false}
                />
              </View>
            )}
            <HighlightedText
              text={nfm_reply.body}
              highlight={search}
              sender={false}
            />
            <Text style={styles.time2}> {formatTime(item?.createdAt)}</Text>
          </View>
        )}
      </View>
    </View>
  );
};

export default NfmReplyMessage;

interface LocationMessageProps {
  content: any; // your location message object
  search?: string;
}

interface LocationMapProps {
  latitude: number;
  longitude: number;
  onPress?: () => void;
  style?: any;
}

export const LocationMap: React.FC<LocationMapProps> = ({
  latitude,
  longitude,
  onPress,
  style,
}) => {
  if (!latitude || !longitude) return null;

  const openMap = () => {
    const url = `https://www.google.com/maps?q=${latitude},${longitude}`;
    Linking.openURL(url);
  };

  const htmlContent = `
    <html>
      <head>
        <meta name="viewport" content="initial-scale=1.0, maximum-scale=1.0">
      </head>
      <body style="margin:0;padding:0;">
        <iframe
          width="100%"
          height="100%"
          frameborder="0"
          src="https://www.openstreetmap.org/export/embed.html?bbox=${
            longitude - 0.005
          },${latitude - 0.005},${longitude + 0.005},${
    latitude + 0.005
  }&layer=mapnik&marker=${latitude},${longitude}">
        </iframe>
      </body>
    </html>
  `;

  return (
    <TouchableOpacity
      style={[
        {
          height: 200, // default height, can be overridden via `style` prop
          width: '100%',
          borderRadius: 12,
          overflow: 'hidden',
          backgroundColor: '#e8edf0',
        },
        style,
      ]}
      onPress={openMap}>
      {/* Background Placeholder View - Visible while loading or if rendering fails */}
      <View
        style={{
          ...StyleSheet.absoluteFillObject,
          justifyContent: 'center',
          alignItems: 'center',
          backgroundColor: '#e8edf0',
          paddingBottom: 20, // offset for the bottom caption
        }}>
        <Text style={{fontSize: 28, marginBottom: 4}}>📍</Text>
        <Text style={{color: '#7a8b99', fontSize: 12, fontWeight: '500'}}>
          Loading Map...
        </Text>
      </View>

      <WebView
        originWhitelist={['*']}
        source={{html: htmlContent}}
        style={{flex: 1, backgroundColor: 'transparent'}}
        opaque={false}
        scrollEnabled={false}
        javaScriptEnabled={true}
        domStorageEnabled={true}
      />

      {/* Bottom Caption Overlay */}
      <View
        style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          backgroundColor: 'rgba(0, 0, 0, 0.55)',
          paddingVertical: 6,
          paddingHorizontal: 10,
          alignItems: 'center',
        }}>
        <Text style={{color: '#fff', fontSize: 11, fontWeight: '600'}}>
          Tap to open in Google Maps
        </Text>
      </View>
    </TouchableOpacity>
  );
};

export const LocationMessage = ({content, search}) => {
  const {theme} = useTheme();
  const styles = chatStyles(theme);

  // Debug log to see what's coming in
  
  // Try multiple possible location data structures:
  // 1. content.message.location (standard structure from API)
  // 2. content.location (direct location on content)
  // 3. content.message (if message itself is the location object)
  let latitude = content?.message?.location?.latitude;
  let longitude = content?.message?.location?.longitude;

  // Fallback: check if location is directly on content
  if (!latitude && content?.location?.latitude) {
    latitude = content.location.latitude;
    longitude = content.location.longitude;
      }

  // Fallback: check if message itself has lat/long
  if (!latitude && content?.message?.latitude) {
    latitude = content.message.latitude;
    longitude = content.message.longitude;
      }

  // Parse string values if needed
  if (typeof latitude === 'string') {
    latitude = parseFloat(latitude);
  }
  if (typeof longitude === 'string') {
    longitude = parseFloat(longitude);
  }

  
  if (!latitude || !longitude) {
                return null;
  }

  return (
    <>
      {content?.flag === 'incoming' ? (
        <View style={[styles.mapContainer, {backgroundColor: theme.DARK_GRAY}]}>
          {content?.reply_to && (
            <View style={styles.ReplayCont1}>
              <Text style={styles.replay1}>{content?.reply_to?.sender}</Text>
              {content?.reply_to?.content && (
                <HighlightedText
                  text={content?.reply_to?.content}
                  highlight={search}
                  sender={false}
                />
              )}
            </View>
          )}
          <LocationMap
            latitude={latitude}
            longitude={longitude}
            style={{height: width * 0.45, borderRadius: 16}}
          />

          <Text style={styles.time}>{formatTime(content?.createdAt)}</Text>
        </View>
      ) : (
        <View style={styles.container1}>
          <LocationMap
            latitude={latitude}
            longitude={longitude}
            style={{height: width * 0.4, width: width * 0.7, borderRadius: 16}}
          />
          {RenderStatus(content)}
        </View>
      )}
    </>
  );
};

// export const LocationMessage: React.FC<LocationMessageProps> = ({
//   content,
//   search,
// }) => {

//   const {theme} = useTheme();
//   const styles = chatStyles(theme);
//   const latitude = content?.message?.location?.latitude;
//   const longitude = content?.message?.location?.longitude;

//   if (!latitude || !longitude) return null;

//   const openMap = () => {
//     const url = Platform.select({
//       ios: `maps:0,0?q=${latitude},${longitude}`,
//       android: `geo:0,0?q=${latitude},${longitude}`,
//     });
//     url && Linking.openURL(url);
//   };

//   return (
//     <View style={styles.mapContainer}>
//       <Text style={styles.time}>{formatTime(content?.createdAt)}</Text>

//       {/* Display reply or message content if available */}
//       {content?.message?.text && (
//         <HighlightedText
//           text={content.message.text}
//           highlight={search}
//           sender={false}
//         />
//       )}

//       {/* Map */}
//       <TouchableOpacity style={styles.mapContainer1} onPress={openMap}>
//         <View style={styles.container}>
//           <MapView
//             provider={PROVIDER_DEFAULT} // Use OpenStreetMap
//             style={styles.map}
//             region={{
//               latitude: latitude,
//               longitude: longitude,
//               latitudeDelta: 0.01,
//               longitudeDelta: 0.01,
//             }}>
//             <Marker coordinate={{latitude, longitude}} />
//           </MapView>
//         </View>
//         {/* <MapView
//           style={{flex: 1}}
//           initialRegion={{
//             latitude,
//             longitude,
//             latitudeDelta: 0.01,
//             longitudeDelta: 0.01,
//           }}
//           pointerEvents="none" // non-interactive inside chat
//         >
//           <Marker coordinate={{latitude, longitude}} />
//         </MapView> */}
//       </TouchableOpacity>
//     </View>
//   );
// };

export const TemplateMessages = (props: TextProps) => {
  const templates = useSelector((state: RootState) => state.chat.templates);
  const {theme} = useTheme();
  const styles = chatStyles(theme);
  const data =
    templates &&
    templates?.data?.filter((item: {name: string}) => {
      return item.name === props.item?.message?.template?.name;
    });
  const {downloadAttachment} = useRenderMedia();

  const handleUrlDynamicField = (url: string | any) => {
    const regex = /{{\d+}}/g; // Regular expression to match patterns like {{1}}, {{2}}, etc.
    return regex.test(url);
  };

  const [textBody, setTextBody] = useState('');
  // Asynchronous function to replace placeholders
  const replacePlaceholders = useCallback((text: string) => {
    let components = null;
    if (props?.item?.message?.template?.content) {
      const content = props.item.message.template.content;
      let parsedData = null;
      if (typeof content === 'object') {
        parsedData = content;
      } else {
        try {
          parsedData = JSON.parse(content);
        } catch (e) {
          console.error("Error parsing template content in replacePlaceholders:", e);
        }
      }
      components = parsedData?.template?.components;
    } else if (props?.item?.message?.template?.components) {
      components = props.item.message.template.components;
    }

    const parameters =
      components &&
      components.find(
        (component: {type: string}) =>
          component.type === 'body' ||
          component.type === 'BODY' ||
          component.type?.toLowerCase() === 'body',
      );
    if (!parameters?.parameters) return text;

    parameters.parameters.forEach((item: any, index: number) => {
      const placeholder = `{{${index + 1}}}`;
      const replacement = item.text;
      text = text.split(placeholder).join(replacement); // Use split/join instead of replaceAll
    });
    setTextBody(text);
    return text;
  }, [props.item]);

  useEffect(() => {
    if (data && data.length > 0 && data[0]?.components) {
      data[0]?.components?.map((item: {type: string; text: string}) => {
        if (item.type === 'BODY') {
          setTextBody(item.text);
          replacePlaceholders(item.text);
        }
      });
    }
  }, [data, props.item, replacePlaceholders]);
  const handleSwipe = (isSwiped: boolean) => {
    props.reply?.(isSwiped);
    props.playItem(props.item?.message);
    props.messenger?.(props.item?.flag);
  };

  return (
    <SwipeableWrapper onSwipe={handleSwipe} onLongPress={props.onSelect}>
      <View style={styles.container1}>
        {(data &&
          data.length > 0 &&
          data[0]?.components &&
          data[0]?.components?.map((item: any, index: number) => {
            return (
              <View key={index}>
                {item.type === 'HEADER' ? (
                  <View
                    style={{
                      flexDirection: 'row',
                      justifyContent: 'center',
                      alignItems: 'center',
                    }}>
                    {props.item?.message?.template?.isProductMsg && (
                      <FastImage
                        source={{
                          uri: props.item?.message?.template?.products?.[0]
                            ?.image_url,
                        }}
                        style={{width: width * 0.1, height: width * 0.1}}
                        resizeMode={FastImage.resizeMode.contain}
                      />
                    )}
                    {item.format === 'TEXT' ? (
                      <HighlightedText
                        text={item?.text}
                        highlight={props.search}
                        sender={true}
                      />
                    ) : item.format === 'IMAGE' ? (
                      props.item?.message?.template?.mediaUrl ? (
                        <FastImage
                          source={{
                            uri: props.item?.message?.template?.mediaUrl,
                          }}
                          style={styles.image}
                          resizeMode={FastImage.resizeMode.contain}
                        />
                      ) : (
                        <View
                          style={[
                            styles.image,
                            {
                              justifyContent: 'center',
                              alignItems: 'center',
                              backgroundColor: '#E1E9EC',
                            },
                          ]}>
                          <ImageIcon
                            width={width * 0.15}
                            height={width * 0.15}
                          />
                        </View>
                      )
                    ) : item.format === 'DOCUMENT' ? (
                      <View style={{}}>
                        <TouchableOpacity
                          onPress={() => {
                            downloadAttachment(
                              props.item?.message?.template,
                              'template',
                            );
                          }}
                          style={styles.pdfContanier}>
                          <Image
                            resizeMode="contain"
                            style={{
                              width: width * 0.07,
                              height: width * 0.07,
                            }}
                            source={C.images.chat.pdf}
                          />
                          <HighlightedText
                            text={props.item?.message?.template?.name}
                            highlight={props.search}
                            sender={false}
                          />
                        </TouchableOpacity>
                      </View>
                    ) : (
                      <TouchableOpacity
                        onPress={() => {
                          navigate(authStackEnum.VIDEO, {
                            data: props.item?.message?.template?.mediaUrl,
                          });
                        }}
                        style={styles.video}>
                        <View style={styles.videoCont}>
                          <Play width={width * 0.1} height={width * 0.1} />
                        </View>
                      </TouchableOpacity>
                    )}
                  </View>
                ) : item.type === 'BODY' ? (
                  <View style={{}}>
                    {handleUrlDynamicField(item.text) ? (
                      <HighlightedText
                        text={textBody}
                        highlight={props.search}
                        sender={true}
                      />
                    ) : (
                      <HighlightedText
                        text={item.text}
                        highlight={props.search}
                        sender={true}
                      />
                    )}
                    {props.item?.message?.template?.isProductMsg &&
                      props.item?.message?.template?.products?.map(item => {
                        return (
                          <View
                            style={{
                              flexDirection: 'row',
                              justifyContent: 'space-between',
                              alignItems: 'center',
                            }}>
                            <FastImage
                              source={{
                                uri: item.image_url,
                              }}
                              style={{
                                width: width * 0.15,
                                height: width * 0.15,
                              }}
                              resizeMode={FastImage.resizeMode.contain}
                            />
                            <Text>{item.name}</Text>
                            <Text>{item.price}</Text>
                          </View>
                        );
                      })}
                  </View>
                ) : item.type === 'BUTTONS' ? (
                  item?.buttons &&
                  item?.buttons?.map((item: any, index: number) => {
                    return (
                      <View key={index} style={styles.buttons}>
                        <HighlightedText
                          text={item?.text}
                          highlight={props.search}
                          sender={true}
                        />
                      </View>
                    );
                  })
                ) : null}
              </View>
            );
          })) ||
          []}
        {RenderStatus(props.item)}
      </View>
    </SwipeableWrapper>
  );
};

export const OrderMessages = (props: TextProps) => {
  const {theme} = useTheme();
  const styles = chatStyles(theme);
  return (
    <>
      {props.item?.flag === 'outgoing' ? (
        <View style={styles.imageContainer}></View>
      ) : (
        <View style={styles.imageContainer2}>
          {/* {props.item?.reply_to && ( */}
          <View style={styles.ReplayCont1}>
            <Text style={styles.replay1}>Order</Text>

            {props.item?.message?.order?.product_items?.map(item => {
              return (
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}>
                  <FastImage
                    source={{
                      uri: item.image_url,
                    }}
                    style={{width: width * 0.15, height: width * 0.15}}
                    resizeMode={FastImage.resizeMode.contain}
                  />
                  <View style={{padding: 15}}>
                    <Text style={styles.replay1}>{item.name}</Text>
                    <Text style={styles.replay1}> Qty:{item.quantity}</Text>
                  </View>
                  <View style={{padding: 15}}>
                    <Text style={styles.replay1}>
                      {item?.currency}
                      {item.item_price}
                    </Text>
                  </View>
                </View>
              );
            })}

            {renderReplyContent(
              props.item?.reply_to,
              'incoming',
              undefined,
              props.item.phone_number_id,
            )}
          </View>
          <Text style={styles.time2}> {formatTime(props.item?.createdAt)}</Text>
        </View>
      )}
    </>
  );
};

export const chatStyles = (theme: any) =>
  StyleSheet.create({
    backgroundVideo: {
      flex: 1,
      width: width,
      height: width,
      position: 'absolute',
      top: 0,
      left: 0,
      bottom: 0,
      right: 0,
    },
    buttons: {
      width: '70%',
      backgroundColor: theme.BTN_DARK_BLUE,
      marginVertical: 5,
      borderRadius: 10,
      alignSelf: 'center',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 2,
    },
    ineractiveBtn: {
      backgroundColor: theme.BTN_DARK_BLUE,
      marginVertical: 5,
      borderRadius: 10,
      alignItems: 'center',
    },
    locationInteractive: {
      backgroundColor: theme.GREEN,
      padding: width * 0.02,
    },
    btnText: {
      color: theme.WHITE,
      fontFamily: C.font.Regular,
      fontSize: 13,
      padding: 5,
    },
    videoContainer: {
      flex: 1,

      justifyContent: 'center',
      alignItems: 'center',
      marginVertical: 10,
    },
    videoCont: {
      width: width * 0.6,
      height: width * 0.6,
      backgroundColor: 'black',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
    },
    videoReplayCont: {
      width: width * 0.1,
      height: width * 0.1,
      backgroundColor: 'black',
      alignItems: 'center',
      justifyContent: 'center',
      borderRadius: 10,
    },
    video: {
      width: '100%',
      height: 300,
    },
    controls: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      marginTop: 20,
    },
    imageContainer: {
      backgroundColor: theme.BUTTON_COLOR,
      borderTopColor: 'transparent',
      borderBottomColor: 'transparent',
      borderLeftColor: '#f0f0f0',
      borderBottomRightRadius: 12,
      borderTopLeftRadius: 12,
      borderBottomLeftRadius: 12,
      marginVertical: 10,
      alignSelf: 'flex-end',
      padding: width * 0.01,
    },
    doc1: {
      backgroundColor: theme.BUTTON_COLOR,
      borderTopColor: 'transparent',
      borderBottomColor: 'transparent',
      borderLeftColor: '#f0f0f0',
      borderBottomRightRadius: 12,
      borderTopLeftRadius: 12,
      borderBottomLeftRadius: 12,
      marginVertical: 10,
      alignSelf: 'flex-end',
      paddingHorizontal: width * 0.01,
      paddingTop: width * 0.015,
    },
    image: {
      width: width * 0.54,
      height: width * 0.54,
      borderRadius: 5,
    },
    imageContainer2: {
      backgroundColor: theme.ASH,
      borderTopColor: 'transparent',
      borderBottomColor: 'transparent',
      borderLeftColor: '#f0f0f0',
      borderRadius: 12,
      marginVertical: 10,
      alignSelf: 'flex-start',
      paddingHorizontal: width * 0.012,
      paddingVertical: width * 0.012,
    },
    container: {},
    receiver: {
      color: theme.TEXT_BLACK,
      fontFamily: C.font.Regular,
      fontSize: 14,
    },
    time2: {
      paddingTop: 5,
      color: theme.GRAY_LIGHT,
      fontFamily: C.font.Regular,
      fontSize: 11,
      marginLeft: 'auto',
    },
    sender: {
      color: theme.WHITE,
      fontFamily: C.font.Regular,
      fontSize: 14,
    },
    lab: {
      paddingVertical: width * 0.013,
    },
    btnList: {
      alignSelf: 'center',
    },
    btnCont: {
      paddingVertical: width * 0.01,
    },

    time: {
      color: theme.WHITE,
      fontFamily: C.font.Regular,
      fontSize: 11,
      marginLeft: 'auto',
    },
    wrap: {
      backgroundColor: theme.BUTTON_COLOR,
    },
    container1: {
      backgroundColor: theme.BUTTON_COLOR,
      marginVertical: width * 0.01,
      borderTopColor: 'transparent',
      borderBottomColor: 'transparent',
      borderLeftColor: '#f0f0f0',
      borderBottomRightRadius: 10,
      borderTopLeftRadius: 10,
      borderBottomLeftRadius: 10,

      paddingHorizontal: width * 0.04,
      paddingVertical: width * 0.03,
      maxWidth: '85%',
      alignSelf: 'flex-end',
    },
    container2: {
      borderWidth: 0.7,
      borderColor: theme.BORDER,
      backgroundColor: theme.DARK_GRAY,
      marginVertical: width * 0.01,
      borderTopColor: 'transparent',
      borderBottomColor: 'transparent',
      borderLeftColor: '#f0f0f0',
      borderBottomRightRadius: 10,
      borderBottomLeftRadius: 10,
      borderTopRightRadius: 10,
      paddingHorizontal: width * 0.04,
      paddingVertical: width * 0.02,
      maxWidth: '85%',
      alignSelf: 'flex-start',
    },
    docCont: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      alignSelf: 'center',
    },
    btnContainer: {
      backgroundColor: theme.BUTTON_COLOR,
      marginVertical: width * 0.01,
      borderTopColor: 'transparent',
      borderBottomColor: 'transparent',
      borderLeftColor: '#f0f0f0',
      borderBottomRightRadius: 10,
      borderTopLeftRadius: 10,
      borderBottomLeftRadius: 10,

      paddingHorizontal: width * 0.04,
      paddingVertical: width * 0.03,
      alignSelf: 'flex-end',
    },
    doc: {
      marginVertical: width * 0.012,
      borderRadius: 10,
      paddingHorizontal: width * 0.028,
      backgroundColor: theme.ASH,
      maxWidth: '74%',
      justifyContent: 'center',
      paddingTop: width * 0.016,
    },
    pdf: {
      paddingHorizontal: 10,
      width: width * 0.5,
      color: theme.TEXT_BLACK,
      fontFamily: C.font.Regular,
      fontSize: 13,
    },
    pdfContanier: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingBottom: 3,
    },
    highlight: {
      backgroundColor: 'yellow', // Highlight color
      color: theme.TEXT_BLACK,
      fontFamily: C.font.Regular,
      fontSize: 13,
    },
    replay: {
      color: '#fff',
      fontFamily: C.font.Regular,
      fontSize: 13,
    },
    ReplayCont: {
      backgroundColor: theme.REPLAY_BG,
      borderRadius: 5,
      padding: 5,
    },
    ReplayCont1: {
      backgroundColor: theme.REPLAY_BG_LIGHT,
      borderRadius: 5,
      padding: 5,
    },
    replay1: {
      color: theme.TEXT_BLACK,
      fontFamily: C.font.Regular,
      fontSize: 13,
    },
    imageReplay: {
      width: width * 0.15,
      height: width * 0.15,
      borderRadius: 5,
    },
    playButtonContainer: {
      position: 'absolute',
      top: '50%',
      left: '50%',
      transform: [{translateX: -width * 0.05}, {translateY: -width * 0.05}], // Center the button
      zIndex: 2, // Ensure it's above the image
    },
    docName: {
      fontSize: 12,
      color: theme.WHITE,
      fontFamily: C.font.Regular,
      opacity: 1,
      paddingHorizontal: 5,
    },

    mapContainer: {
      padding: 10,
      marginHorizontal: 10,
      borderRadius: 12,
      width: '80%',

      borderWidth: 0.7,
      borderColor: theme.BORDER,
      backgroundColor: theme.DARK_GRAY,
      marginVertical: width * 0.01,
      borderTopColor: 'transparent',
      borderBottomColor: 'transparent',
      borderLeftColor: '#f0f0f0',
      borderBottomRightRadius: 10,
      borderBottomLeftRadius: 10,
      borderTopRightRadius: 10,
      paddingHorizontal: width * 0.04,
      paddingVertical: width * 0.02,
      maxWidth: '85%',
      alignSelf: 'flex-start',
    },

    mapContainer1: {
      height: 150,
      borderRadius: 12,
      overflow: 'hidden',
      marginTop: 5,
    },
    card: {
      backgroundColor: '#fff',
      borderRadius: 10,
      padding: 10,
      marginVertical: 5,
      elevation: 2,
    },
    header: {
      fontWeight: '600',
      fontSize: 15,
      marginBottom: 8,
      color: '#333',
    },
    fieldRow: {
      flexDirection: 'row',
      marginVertical: 2,
    },
    label: {
      width: 90,
      fontWeight: '500',
      color: '#666',
    },
  });
