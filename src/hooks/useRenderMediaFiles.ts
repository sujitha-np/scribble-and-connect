import {Platform} from 'react-native';
import ReactNativeBlobUtil from 'react-native-blob-util';
// import RNFetchBlob from 'rn-fetch-blob';
import {DOWNLOAD_PATH} from '../constants/filePath';
import RNFS from 'react-native-fs';
import FileViewer from 'react-native-file-viewer';
import {Appconfig} from '../config/config';
import {useUtility} from './useUtility';
import RNBlobUtil from 'react-native-blob-util';
export const useRenderMedia = () => {
  const {storagePermission, showPermissionAlert} = useUtility();
  // const IOS_PATH = RNBlobUtil.fs.dirs.DocumentDir;
  const IOS_PATH = ReactNativeBlobUtil.fs.dirs.DocumentDir;
  const documentPath = Platform.OS === 'android' ? DOWNLOAD_PATH : IOS_PATH;
  // Function to copy the downloaded file to the android Download directory
  // const handleDownloadedFile = async (sourcePath: string, fileName: string) => {
  //   try {
  //     const destinationPath = `${RNFS.DownloadDirectoryPath}/${fileName}`;
  //     RNFS.exists(RNFS.DownloadDirectoryPath)
  //       .then(exists => {
  //         if (!exists && Platform.OS !== 'ios') {
  //         } else if (Platform.OS !== 'ios') {
  //           RNFS.copyFile(`${sourcePath}/${fileName}`, destinationPath)
  //             .then(() => {})
  //             .catch(moveError => {
  //               console.log('moveError', moveError);
  //             });
  //         }
  //       })
  //       .catch(error => {
  //         console.log('Error checking file existence: ', error);
  //       });
  //   } catch (error) {}
  // };

  // //File viewer for downloaded csv
  // const selectOneFile = (path: string, item: string) => {
  //   FileViewer.open(
  //     Platform.OS === 'android'
  //       ? `${path}/${item}`
  //       : `${ReactNativeBlobUtil.fs.dirs.DocumentDir}/${item}`,
  //   )
  //     .then(() => {
  //       // File opened successfully
  //     })
  //     .catch(_err => {
  //       const errorMessage = _err.toString();
  //       console.warn('_err', _err);

  //       if (
  //         errorMessage.includes('Error: No app associated with this mime type')
  //       ) {
  //         console.warn('NO APP FOUND');

  //         //   Toast.show({PAS
  //         //     type: ALERT_TYPE.SUCCESS,
  //         //     title: 'File downloaded successfully!',
  //         //     textBody: "You don't have an app to open this file",
  //         //   });
  //       } else {
  //         //   Toast.show({
  //         //     type: ALERT_TYPE.WARNING,
  //         //     title: 'Verify',
  //         //     // textBody: _err.toString(),
  //         //   });
  //       }
  //     });
  // };

  //Download sample csv file
  const downloadAttachment = async (item: any, base64: any, key?: string) => {
    let downloadsPath: string = '';
    if (Platform.OS === 'android') {
      const deviceModel = Platform.constants.Model;

      // Check if the device is a Redmi device
      if (deviceModel && deviceModel.includes('Redmi')) {
        downloadsPath = '/storage/emulated/0/Download/';
      } else {
        downloadsPath = RNBlobUtil.fs.dirs.DownloadDir;
        // console.warn('HI', downloadsPath);
      }
    } else {
      // downloadsPath = RNBlobUtil.fs.dirs.DocumentDir;
      downloadsPath = ReactNativeBlobUtil.fs.dirs.DocumentDir;
    }
    if (Platform.OS === 'ios') {
      downloadDocument(IOS_PATH, item,base64, key);
    } else if (Platform.OS === 'android' && Platform.Version < 33) {
      const isPermissionGranted = await storagePermission();
      if (isPermissionGranted) {
        downloadDocument(downloadsPath, item,base64, key);
      } else {
        showPermissionAlert();
      }
    } else {
      downloadDocument(downloadsPath, item, base64, key);
    }
  };

  const downloadDocument = async (
    path: string,
    item: any,
    base64: string,
    key?: string,
  ) => {
    try {
      // Early validation - check if base64 data is available
      if (!base64 || typeof base64 !== 'string') {
        console.error('Download error: No valid base64 data provided');
        return;
      }

      let fileName: string = item?.filename || item?.name || 'downloaded_file';
      const fileExtension = item?.mime_type
        ? `.${item.mime_type.split('/')[1]}`
        : '.txt';
      fileName = fileName && fileName.includes('.') ? fileName : fileName + fileExtension;

      let fullPath = `${path}/${fileName}`;
      // Check if base64 has a prefix like data:image/png;base64,
      if (base64.includes(';base64,')) {
        base64 = base64.split(';base64,')[1];
      }

      // Remove newlines (if present)
      base64 = base64.replace(/\r?\n|\r/g, '');

      // Debugging
      // console.log('Saving file to:', fullPath);
      // console.log('Base64 preview:', base64.substring(0, 50)); // Print first 50 characters

      // Write file
      await RNFS.writeFile(fullPath, base64, 'base64');
      console.log('File saved at:', fullPath);

      // Open file
      selectOneFiles(fullPath);
    } catch (error) {
      console.error('Download error:', error);
    }
  };

  const selectOneFiles = async (filePath: string) => {
    try {
      await FileViewer.open(filePath);
      console.log('File opened successfully:', filePath);
    } catch (error) {
      console.warn('Error opening file:', error);
    }
  };

  
  return {
    downloadDocument,
    downloadAttachment,
  };
};

//   //Download sample csv file
//   const downloadAttachment = async () => {
//     let downloadsPath: string = '';
//     if (Platform.OS === 'android') {
//       const deviceModel = Platform.constants.Model;

//       // Check if the device is a Redmi device
//       if (deviceModel && deviceModel.includes('Redmi')) {
//         downloadsPath = '/storage/emulated/0/Download/';
//       } else {
//         downloadsPath = RNFetchBlob.fs.dirs.DownloadDir;
//       }
//     } else {
//       downloadsPath = RNFetchBlob.fs.dirs.DocumentDir;
//     }
//     if (Platform.OS === 'ios') {
//       downloadDocument(IOS_PATH);
//     } else if (Platform.OS === 'android' && Platform.Version < 33) {
//       const isPermissionGranted = await storagePermission();
//       if (isPermissionGranted) {
//         downloadDocument(downloadsPath);
//       } else {
//         showPermissionAlert();
//       }
//     } else {
//       downloadDocument(downloadsPath);
//     }
//   };
