import {Platform} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
export const IOS_PATH = ReactNativeBlobUtil.fs.dirs.DocumentDir;
export const DOCUMENT_PATH =
  Platform.OS === 'android'
    ? Platform.Version < 33
      ? `file://${IOS_PATH}`
      : 'file:///storage/emulated/0/Android/Media/com.scribbleandconnect.app/ScribbleConnect/Media/ScribbleConnect Documents'
    : IOS_PATH;

export const DOWNLOAD_PATH =
  'file:///storage/emulated/0/Android/Media/com.scribbleandconnect.app/ScribbleConnect/Media/ScribbleConnect Documents';
