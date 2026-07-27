import axios from 'axios';
import {Appconfig} from '../../config/config';
import {chatEndPoints} from '../enums/chatEndPoints';
import {ALERT_TYPE, Toast} from 'react-native-alert-notification';
import {request} from '../requests/request';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  addContactInterfcae,
  chatRequestInterface,
} from '../interfaces/chatInterfaces';
import {decode} from 'base-64';
import ReactNativeBlobUtil from 'react-native-blob-util';
import RNFS from 'react-native-fs';
import {Platform} from 'react-native';
/**
 * get chat list axios request.
 * @returns Axios response.
 */
export const chatRequest = async (param: chatRequestInterface) => {
  const {
    page,
    search,
    filter,
    cursor,
    departmentId,
    quickAssistKeyword,
    leadStatus,
    campaignId,
    channel,
    socialAccountId,
    accountId,
  } = param;
  const params: any = {};

  // Use cursor for pagination if available (for loading more)
  // Otherwise, don't pass page parameter for first load
  if (cursor) {
    params.after = cursor;
  }

  if (search) {
    params.searchKey = search;
  }
  if (filter) {
    params.filter = filter;
  }
  if (departmentId) {
    params.departmentId = departmentId;
  }
  if (quickAssistKeyword) {
    params.quickAssistKeyword = quickAssistKeyword;
  }
  if (leadStatus) {
    params.leadStatus = leadStatus;
  }
  if (campaignId) {
    params.campaignId = campaignId;
  }
  if (channel) {
    params.channel = channel;
  }
  if (socialAccountId) {
    params.socialAccountId = socialAccountId;
  }
  if (accountId) {
    params.accountId = accountId;
  }

  const response = await request
    .get(chatEndPoints.chatList, {params})
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

export const chatNewRequest = async (num: string) => {
  const response = await request
    .post(chatEndPoints.addContact, num)
    .then(result => {
      return result;
    })
    .catch(error => {
      if (error.response && error.response.status === 409) {
        if (error.response.data) {
          Toast.show({
            type: ALERT_TYPE.WARNING,
            title: error.response.data.message || 'Chat already exists',
          });
        }
        return error.response;
      }
      if (error.response && error.response.data) {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: error.response.data.message || 'Something went wrong',
        });
      }
      return false;
    });
  return response;
};

/**
 * get chat list axios request.
 * @returns Axios response.
 */
export const addContactRequest = async (body: addContactInterfcae) => {
  // const url = `${chatEndPoints.chatList}?page=${page}`;
  const response = await request
    .post(chatEndPoints.addContact, body)
    .then(result => {
      return result;
    })
    .catch(error => {
      if (error.response.data) {
        Toast.show({
          type: ALERT_TYPE.DANGER,
          title: error.response.data.message,
          // textBody:''
        });
      }

      return false;
    });
  return response;
};

/**
 * profile details axios request.
 * @returns Axios response.
 */
export const buisnessRequest = async () => {
  const response = await request
    // .get(`${Appconfig.BASE_URL}${chatEndPoints.buisnessProfile}`)
    .get(chatEndPoints.buisnessProfile)
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * chat Mmessages axios request.
 * @returns Axios response.
 */
export const chagtMessagesRequest = async (params: any) => {
  const {id, page} = params;

  const url = `${chatEndPoints.chatMessages}${id}?page=${page}`;

  const response = await request
    .get(url)
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * chat Mmessages axios request.
 * @returns Axios response.
 */
export const sendMessagesRequest = async (body: any) => {
  const token = await AsyncStorage.getItem('token');
  const parsedToken = token && JSON.parse(token);
  const rawTenantID = await AsyncStorage.getItem('tenantID');
  const tenantID = rawTenantID ? rawTenantID.replace(/^"|"$/g, '') : '';

  // Determine headers based on message type
  const isInteractive = body?.type === 'interactive';
  const isFormData = body instanceof FormData;

  // For FormData (file uploads), use axios with proper multipart handling
  if (isFormData) {
    try {
      const response = await axios.post(
        `${Appconfig.BASE_URL}/backend/messages/send`,
        body,
        {
          headers: {
            Authorization: `Bearer ${parsedToken}`,
            'X-Tenant-ID': tenantID,
          },
          timeout: 120000,
        },
      );

      return response;
    } catch (error: any) {
      console.error('❌ [API] sendMessagesRequest axios error:', error);
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Something went wrong!',
        textBody: error?.message || 'Please try again',
      });
      return false;
    }
  }

  // For JSON requests (interactive messages), use axios
  const headers: any = {
    Authorization: `Bearer ${parsedToken}`,
    'X-Tenant-ID': tenantID,
    'Content-Type': 'application/json',
  };

  try {
    const response = await axios.post(
      `${Appconfig.BASE_URL}/backend/messages/send`,
      body,
      {
        headers,
        timeout: 60000,
      },
    );
    return response;
  } catch (error: any) {
    Toast.show({
      type: ALERT_TYPE.DANGER,
      title: 'Something went wrong!',
      textBody: error?.message || 'Please try again later!',
    });
    return false;
  }
};

// export const sendMessagesRequest = async (body: any) => {
//   const token = await AsyncStorage.getItem('token');
//   const parsedToken = token && JSON.parse(token);
//   const tenantID = await AsyncStorage.getItem('tenantID');
//   const response = await axios
//     .post(`${Appconfig.BASE_URL}/messages/send`, body, {
//       headers: {
//         Authorization: `Bearer ${parsedToken}`,
//         'Content-Type': 'multipart/form-data',
//         'Tenant-ID': tenantID,
//       },
//     })
//     .then(result => {
//
//       return result;
//     })
//     .catch(error => {
//       Toast.show({
//         type: ALERT_TYPE.DANGER,
//         title: 'Something went wrong!',
//         textBody: 'Please try again later!',
//       });
//       return false;
//     });
//   return response;
// };

/**
 * chat Mmessages axios request.
 * @returns Axios response.
 */
export const lastMessagesRequest = async (id: string) => {
  // const {id, page} = params;
  const url = `${chatEndPoints.lastMessage}${id}`;

  const response = await request
    .get(url)
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * Template list axios request.
 * @returns Axios response.
 */
export const templateRequest = async (phoneNumberId?: string) => {
  const url = `${chatEndPoints.template}`;

  const response = await request
    .get(url, {
      params: phoneNumberId ? {phone_number_id: phoneNumberId} : undefined,
    })
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * Upload media to Meta (WhatsApp) and get uploadAssetId.
 * This is used for template messages with media headers.
 * @param file - The file object with uri, name, and type
 * @returns The uploadAssetId from Meta or null on failure
 */
export const uploadToMetaRequest = async (
  file: {
    uri: string;
    name: string;
    type: string;
  },
  phoneNumberId?: string,
): Promise<string | null> => {
  const token = await AsyncStorage.getItem('token');
  const parsedToken = token && JSON.parse(token);
  const rawTenantID = await AsyncStorage.getItem('tenantID');
  const tenantID = rawTenantID ? rawTenantID.replace(/^"|"$/g, '') : '';

  const fieldName = 'file';

  console.log('[Media Upload] Starting upload:', {
    platform: Platform.OS,
    fileName: file.name,
    fileType: file.type,
    phoneNumberId,
    tenantID,
  });

  // Log file size to debug timeouts/502s
  try {
    const filePath = file.uri.replace('file://', '');
    const exists = await RNFS.exists(filePath);
    if (exists) {
      const stat = await RNFS.stat(filePath);
      console.log(
        `[Media Upload] File size: ${(stat.size / (1024 * 1024)).toFixed(
          2,
        )} MB (${stat.size} bytes)`,
      );
    } else {
      console.warn('[Media Upload] File does not exist at path:', filePath);
    }
  } catch (fsError) {
    console.warn('[Media Upload] Error getting file size:', fsError);
  }

  try {
    let responseData;
    let status;

    // Fix file URI for BlobUtil: remove file:// prefix for both platforms and decode URL-encoded characters
    const cleanPath = decodeURIComponent(file.uri.replace(/^file:\/\//, ''));

    console.log(
      '[Media Upload] Using ReactNativeBlobUtil for reliable native multipart/form-data upload.',
    );

    const uploadUrl = `${Appconfig.BASE_URL}/backend/utils/upload-to-meta${
      phoneNumberId ? `?phone_number_id=${phoneNumberId}` : ''
    }`;

    const fetchResponse = await ReactNativeBlobUtil.config({
      timeout: 300000,
    }).fetch(
      'POST',
      uploadUrl,
      {
        Authorization: `Bearer ${parsedToken}`,
        'X-Tenant-ID': tenantID,
        'Tenant-ID': tenantID,
      },
      [
        {
          name: fieldName,
          filename: file.name,
          type: file.type,
          data: ReactNativeBlobUtil.wrap(cleanPath),
        },
      ],
    );

    status = fetchResponse.info().status;

    console.log('[Media Upload] File Upload Status:', status);

    if (status < 200 || status >= 300) {
      let errorText = '';
      try {
        errorText = await fetchResponse.text();
      } catch (e) {}
      throw new Error(
        `Server returned status code ${status}. ${
          errorText ? errorText.substring(0, 1000) : ''
        }`,
      );
    }

    try {
      responseData = fetchResponse.json();
    } catch (e) {
      responseData = fetchResponse.text();
    }

    console.log('[Media Upload] Success Status:', status);

    // Handle various response formats
    const data = responseData?.data || responseData;
    const mediaId =
      data?.uploadAssetId || data?.media_id || data?.id || data?.h;

    if (mediaId) {
      return mediaId;
    } else {
      console.warn(
        '[Media Upload] No media ID in success response:',
        responseData,
      );
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Upload Failed',
        textBody: 'Server response did not contain a valid media ID.',
      });
      return null;
    }
  } catch (error: any) {
    const errStatus = error.response?.status || error.status || error.message;
    const errorData = error.response?.data || error.data || {};
    const errorMessage =
      errorData?.message || error.message || 'Unknown upload error';

    console.error('[Media Upload] Error:', {
      status: errStatus,
      message: error.message,
      data: errorData,
    });

    Toast.show({
      type: ALERT_TYPE.DANGER,
      title: 'Upload Failed',
      textBody: `Error: ${errorMessage} (Status: ${errStatus})`,
    });

    return null;
  }
};

/**
 * contact search axios request.
 * @returns Axios response.
 */
export const chagtMessagesSearchRequest = async (
  chatId: string,
  keyword: string,
) => {
  const response = await request
    .get(`${chatEndPoints.chatSearch}${chatId}/search?keyword=${keyword}`)

    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * contact profile update axios request.
 * @returns Axios response.
 */
export const profileUpdate = async (body: any) => {
  const response = await request
    .put(chatEndPoints.profileUpdate, body)

    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

export const profileLabelRequest = async () => {
  const url = `${chatEndPoints.label}`;
  const response = await request
    .get(url)
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * contact  label  add axios request.
 * @returns Axios response.
 */

export const profileAddLabelRequest = async (params: string) => {
  const url = `${chatEndPoints.addLabel}/${params?.id}`;

  const response = await request
    .patch(url, {labelId: params.labelId})
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * contact    block unblock axios request.
 * @returns Axios response.
 */

export const blockUnblockRequest = async (params: string) => {
  const url = `${chatEndPoints.blockUnblock}/${params?.chatId}`;

  const response = await request
    .patch(url, {isBlock: params.isBlock})
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * contact  label axios request.
 * @returns Axios response.
 */

export const getClientUsersRequest = async () => {
  const url = `${chatEndPoints.getClientUsers}`;
  const response = await request
    .get(url)
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

/**
 * contact  user assign axios request.
 * @returns Axios response.
 */

export const userAssignRequest = async body => {
  const url = `${chatEndPoints.userAssign}`;
  const response = await request
    .post(url, body)
    .then(result => {
      Toast.show({
        type: ALERT_TYPE.SUCCESS,
        title: 'User assigned Successfully',
      });
      return result;
    })
    .catch(error => {
      Toast.show({
        type: ALERT_TYPE.DANGER,
        title: 'Something went wrong!',
        textBody: 'Please try again later!',
      });
      return false;
    });
  return response;
};

/**
 * contact search axios request.
 * @returns Axios response.
 */
// export const fetchMediaFileRequest = async (params: string) => {

//   const response = await request
//     .get(`${chatEndPoints.mediaFile}/${params}`,{
//       responseType: "blob", // Get response as binary data
//     })

//     .then(result => {
//       return result;
//     })
//     .catch(error => {
//       return false;
//     });
//   return response;
// };

// export const fetchMediaFileRequest = async (mediaId) => {
//   if (!mediaId) return;

//   try {
//      const response = await request.get(`/chats/media/thumbnail/${mediaId}`, {
//         responseType: "blob", // Get response as binary data
//      });

//      // Convert Blob to a URL and update state
//      const imageUrl = URL.createObjectURL(response.data);

//      return imageUrl;
//   } catch (error) {
//      return null
//   }
// };

export const fetchMediaFileRequest = async (
  mediaId: string | undefined,
  phoneNumberId: string | undefined,
) => {
  if (!mediaId) return;

  try {
    const response = await request.get(
      `/backend/chats/media/thumbnail/${mediaId}`,
      {
        responseType: 'blob', // Get response as binary data
        params: phoneNumberId ? {phone_number_id: phoneNumberId} : undefined,
      },
    );

    // Convert blob to Base64
    const reader = new FileReader();
    return new Promise((resolve, reject) => {
      reader.onloadend = () => resolve(reader.result);
      reader.onerror = reject;
      reader.readAsDataURL(response.data);
    });
  } catch (error) {
    return null;
  }
};

export const fetchMedia = async (
  mediaId: string | undefined,
  phoneNumberId?: string,
) => {
  if (!mediaId) return null;

  try {
    let token = null;
    let tenantID = null;

    const storedToken = await AsyncStorage.getItem('token');
    if (storedToken) {
      try {
        token = JSON.parse(storedToken);
      } catch (err) {
        token = storedToken;
      }
    }
    if (token) {
      token = token.replace(/^"|"$/g, '');
    }

    const storedTenant = await AsyncStorage.getItem('tenantID');
    if (storedTenant) {
      tenantID = storedTenant.replace(/^"|"$/g, '');
    }

    const headers: any = {};
    if (token) headers.Authorization = `Bearer ${token}`;
    if (tenantID) headers['X-Tenant-ID'] = tenantID;

    const baseURL =
      request.defaults.baseURL ||
      'https://gatewayglobal.scribbleandconnect.com/api/v1';
    let url = `${baseURL}/backend/chats/media/${mediaId}`;
    if (phoneNumberId) {
      url += `?phone_number_id=${phoneNumberId}`;
    }

    // Fetch binary directly with native module, bypass JS bridge corruption
    const response = await ReactNativeBlobUtil.fetch('GET', url, headers);

    return `data:application/octet-stream;base64,${response.base64()}`;
  } catch (error) {
    console.error('fetchMedia blob util error:', error);
    return null;
  }
};

/**
 * catalog list axios request.
 * @returns Axios response.
 */
export const catalogRequest = async () => {
  const url = `${chatEndPoints.catalog}`;

  const response = await request
    .get(url)
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

export const profileDetaiilsRequest = async () => {
  const url = `${chatEndPoints.account_details}`;
  const response = await request
    .get(url)
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

export const profileQuickMessagesRequest = async () => {
  const url = `${chatEndPoints.quick_message}`;
  const response = await request
    .get(url)
    .then(result => {
      return result;
    })
    .catch(error => {
      return false;
    });
  return response;
};

export const fetchDepartmentsRequest = async () => {
  const response = await request
    .get(chatEndPoints.department)
    .then(result => result)
    .catch(error => false);
  return response;
};

export const fetchKeywordsRequest = async () => {
  const response = await request
    .get(chatEndPoints.keywords, {params: {page: 1, limit: 500, keyword: ''}})
    .then(result => result)
    .catch(error => false);
  return response;
};

export const toggleChatStatusRequest = async (payload: {
  chatId: string;
  isOpen: boolean;
  phone_number_id: string;
}) => {
  const response = await request
    .patch(`${chatEndPoints.toggleChatStatus}/${payload.chatId}`, {
      isOpen: payload.isOpen,
      phone_number_id: payload.phone_number_id,
    })
    .then(result => result)
    .catch(error => false);
  return response;
};

export const createReminderRequest = async (payload: {
  chatId: string;
  content: string;
  reminderTime: string;
}) => {
  const response = await request
    .post(chatEndPoints.reminders, payload)
    .then(result => result)
    .catch(() => false);
  return response;
};

export const getRemindersRequest = async (chatId?: string) => {
  const params = chatId ? {chatId} : {};
  const response = await request
    .get(chatEndPoints.reminders, {params})
    .then(result => result)
    .catch(() => false);
  return response;
};

export const deleteReminderRequest = async (reminderId: string) => {
  const response = await request
    .delete(`${chatEndPoints.reminders}/${reminderId}`)
    .then(result => result)
    .catch(() => false);
  return response;
};
