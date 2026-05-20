import {useState} from 'react';
import ImagePicker from 'react-native-image-crop-picker';
import {
  ALERT_TYPE,
  Dialog,
  AlertNotificationRoot,
  Toast,
} from 'react-native-alert-notification';
import {useDispatch} from 'react-redux';
import {chat} from '../redux/slices/chat.slice';
import {pick, types} from '@react-native-documents/picker';
import {Platform} from 'react-native';
import {mediaUpload, setMediaUpload} from '../redux/slices/mediaUpload.slice';

interface ImageData {
  uri: string | undefined;
  name: string | null;
}
export const useUploadMediaFiles = () => {
  const dispatch = useDispatch();
  const [imageUpload, setImageUpload] = useState<ImageData | null>();
  const showAlertToast = (title: string) => {
    Toast.show({
      type: ALERT_TYPE.DANGER,
      title: title,
      textBody: '',
    });
  };
  // const handleImage = async (formData: FormData, key: any) => {
  //   dispatch(chat.actions.setMedia(true));
  //   dispatch(chat.actions.sendChatMessages({formData, id: key}));
  // };
  const [type, setType] = useState('');
  //  upload document with the required filetype
  const uploadDocument = async (
    fileType: string,
    key: any,
    replYFlag: boolean,
    replyItem: any,
    seReplayFlag: React.Dispatch<React.SetStateAction<boolean>>,
  ) => {
    try {
      if (
        fileType === 'media' ||
        fileType === 'VIDEO' ||
        fileType === 'IMAGE'
      ) {
        ImagePicker.openPicker({
          mediaType:
            fileType === 'IMAGE'
              ? 'photo'
              : fileType === 'VIDEO'
              ? 'video'
              : 'any',
          compressVideoPreset: 'LowQuality',
          // Compress images to avoid backend proxy timeouts
          compressImageQuality: 0.5,  // 50% quality - significant size reduction
          maxWidth: 1280,
          maxHeight: 1280,
          includeExif: false,         // strip EXIF metadata to save extra KB
          cropping: false,
          forceJpg: true,             // force HEIC/HEIF -> JPEG on iOS
        })
          .then(response => {
            console.log(
              '📷 [ImagePicker] Response:',
              JSON.stringify(response, null, 2),
            );

            if (
              response.mime === 'image/jpeg' ||
              response.mime === 'image/png' ||
              response.mime === 'image/webp'
            ) {
              setType('image');
              let payload = {
                type: 'image',
                res: response,
              };
              console.log(
                '📷 [ImagePicker] Setting image payload:',
                JSON.stringify(payload, null, 2),
              );
              dispatch(mediaUpload.actions.setMediaUpload(payload));
            } else if (response.mime.startsWith('video/')) {
              setType('video');
              let payload = {
                type: 'video',
                res: response,
              };
              console.log(
                '📷 [ImagePicker] Setting video payload:',
                JSON.stringify(payload, null, 2),
              );
              dispatch(mediaUpload.actions.setMediaUpload(payload));
            } else {
              console.warn(
                '📷 [ImagePicker] Unsupported mime type:',
                response.mime,
              );
            }

            if (response && key !== 'template') {
              if (
                fileType === 'media' &&
                (response.mime === 'image/jpeg' ||
                  response.mime === 'image/png') &&
                response?.size &&
                (response?.size > 5000000 || response?.size < 0)
              ) {
                // if()
                // Toast.show({
                //   type: ALERT_TYPE.WARNING,
                //   // title: 'Success',
                //   textBody: 'Image must be between 64kb to 5MB',
                // });

                showAlertToast('Image must be between up to 5MB');
              } else if (
                fileType === 'media' &&
                response.mime.startsWith('video/') &&
                response?.size &&
                (response?.size > 10000000 || response?.size < 0)
              ) {
                showAlertToast('Video must be up to 10MB');
              } else {
                // let formData = new FormData();
                // if (replYFlag) {
                //   formData.append('replyMsgId', replyItem.id);
                //   seReplayFlag(false);
                // }
                // formData.append('type', response?.mime.split('/')[0]);
                // formData.append('to', key?.phone_number);
                // formData.append('chatId', key?._id);
                // formData.append('file', {
                //   uri: response?.path,
                //   type: response?.mime,
                //   name: response?.path.replace(/^.*[\\\/]/, ''),
                // });
                // handleImage(formData, key);
              }
            } else {
              dispatch(chat.actions.setMediaTemplate(response));
            }
          })
          .catch(err => {
            // console.warn('lllll', err);
            // Toast.show({
            //   type: ALERT_TYPE.DANGER,
            //   title: 'Something went wrong!',
            //   textBody: 'Please try again later!',
            // });
          });
      } else {
        const [res] = await pick({
          type: [
            fileType === 'audio' ? types.audio : types.docx,
            types.plainText,
            types.xlsx,
            types.pdf,
            types.doc,
          ],
        });

        if (res && res?.size) {
          // res?.size && res?.size >= 0 && res?.size <= 16000000
          if (key && key !== 'template') {
            setType('document');
            let payload = {
              type: 'document',
              res: res,
            };

            dispatch(mediaUpload.actions.setMediaUpload(payload));
            // let formData = new FormData();
            // if (replYFlag) {
            //   formData.append('replyMsgId', replyItem.id);
            //   seReplayFlag(false);
            // }
            // formData.append('type', 'document');
            // formData.append('to',key?.phone_number);
            // formData.append('chatId',key?._id);
            // formData.append('file', {
            //   uri: res?.uri,
            //   name: res?.name,
            //   type: res.type,
            // });
            // // setImageUpload({
            // //   uri: res?.uri,
            // //   name: res?.name,
            // // });
            // handleImage(formData, key);
          } else {
            dispatch(chat.actions.setMediaTemplate(res));
          }
        } else {
          Toast.show({
            type: ALERT_TYPE.DANGER,
            title: 'File must be between 64kb to 16mb',
            textBody: '',
          });
        }
        // }
        // }
      }
    } catch (err) {
      console.error('kkkkk', err);
    }
  };
  return {
    uploadDocument,
  };
};
