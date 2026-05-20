import NetInfo from '@react-native-community/netinfo';
import {Alert, Linking, PermissionsAndroid, Platform} from 'react-native';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';

export const useUtility = () => {
  const netInfo = NetInfo.useNetInfo();
  const showNetworkToast = () => {
    Toast.show({
      type: ALERT_TYPE.DANGER,
      title: 'Network unreachable. Check your connection.',
    });
  };
  const storagePermission = async () => {
    try {
      const permissions = [
        PermissionsAndroid.PERMISSIONS.READ_EXTERNAL_STORAGE,
        PermissionsAndroid.PERMISSIONS.WRITE_EXTERNAL_STORAGE,
      ];
      const result = await PermissionsAndroid.requestMultiple(permissions);

      const isGranted =
        result['android.permission.READ_EXTERNAL_STORAGE'] ===
          PermissionsAndroid.RESULTS.GRANTED &&
        result['android.permission.WRITE_EXTERNAL_STORAGE'] ===
          PermissionsAndroid.RESULTS.GRANTED;

      return isGranted;
    } catch (error) {
      console.error('Permission request error:', error);
      return false;
    }
  };
  const showPermissionAlert = () => {
    Alert.alert('Allow', 'storage_permission', [
      {
        text: 'Cancel',
        onPress: () => {},
        style: 'cancel',
      },
      {
        text: 'Settings',
        onPress: () => {
          if (Platform.OS === 'android') {
            // For Android, open the app settings
            Linking.openSettings();
          } else if (Platform.OS === 'ios') {
            // For iOS, open the settings app
            Linking.openURL('app-settings:');
          }
        },
      },
    ]);
  };

  return {
    showNetworkToast,
    storagePermission,
    showPermissionAlert,
    isConnected: netInfo.isInternetReachable,
  };
};
