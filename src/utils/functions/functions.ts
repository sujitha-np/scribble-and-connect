import {useEffect, useState} from 'react';
import {Keyboard} from 'react-native';
import moment from 'moment';
import PhoneNumber from 'libphonenumber-js';
// import {parsePhoneNumberFromString, CountryCode} from 'libphonenumber-js';

export function toUpper(str: string | undefined | null) {
  if (str === undefined || str === '' || str === null) {
    return '';
  } else {
    let str_res = str
      .toLowerCase()
      .split('_')
      .map(function (word) {
        if (word[0] !== undefined) {
          return word[0].toUpperCase() + word.substr(1);
        } else {
          return '';
        }
      })
      .join(' ');
    return str_res;
  }
}

export const formatTime = (isoString: string) => {
  const date = new Date(isoString);

  let hours = date.getHours();
  const minutes = date.getMinutes();
  const ampm = hours >= 12 ? 'PM' : 'AM';

  hours = hours % 12;
  hours = hours ? hours : 12; // the hour '0' should be '12'
  const minutesStr = minutes < 10 ? `0${minutes}` : minutes;

  return `${hours}:${minutesStr} ${ampm}`;
};

export function formatDate(dateString: string) {
  const inputDate = new Date(dateString);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  // Remove time component for accurate comparison
  const inputDateOnly = new Date(
    inputDate.getFullYear(),
    inputDate.getMonth(),
    inputDate.getDate(),
  );
  const todayOnly = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate(),
  );
  const yesterdayOnly = new Date(
    yesterday.getFullYear(),
    yesterday.getMonth(),
    yesterday.getDate(),
  );

  // if (inputDateOnly.getTime() === todayOnly.getTime()) {
  //   return 'Today';
  // } else if (inputDateOnly.getTime() === yesterdayOnly.getTime()) {
  //   return 'Yesterday';
  // } else {
  //   // For all other dates, return the date in YYYY-MM-DD format
  //   return dateString;
  // }
  return dateString;
}

export function detectKeyboardActive() {
  const [isKeyboardVisible, setKeyboardVisible] = useState(false);
  useEffect(() => {
    const keyboardDidShowListener = Keyboard.addListener(
      'keyboardDidShow',
      () => {
        setKeyboardVisible(true);
      },
    );
    const keyboardDidHideListener = Keyboard.addListener(
      'keyboardDidHide',
      () => {
        setKeyboardVisible(false);
      },
    );

    return () => {
      keyboardDidHideListener.remove();
      keyboardDidShowListener.remove();
    };
  });
  return isKeyboardVisible;
}

/**
 * Function to check the current chat is expired or not
 *
 */

export const checkChatExpired = (selectedChat: any) => {
  /**
   * The below code is for check the expiration time with last_mes_received_at field
   */

  // const expirationTimestamp = selectedChat?.last_msg_received_at;
  if (!selectedChat) {
    return true;
  }

  const date = new Date(selectedChat * 1000); // Convert timestamp to milliseconds

  date.setTime(date.getTime() + 24 * 60 * 60 * 1000); // Add 24 hours in milliseconds
  const newTimestamp = Math.floor(date.getTime() / 1000);
  // Create a moment object from the timestamp

  const expirationDate = moment.unix(newTimestamp);

  const currentDate = moment();

  if (expirationDate.isBefore(currentDate)) {
    return true;
  } else if (expirationDate.isSame(currentDate)) {
    return true;
  } else {
    return false;
  }
};

export function validateEmail(email: string) {
  if (email) {
    const emailRegex =
      /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/;
    if (!emailRegex.test(email)) {
      return {isValid: false, error: 'Please enter valid email address'};
    }
    return {isValid: true};
  } else {
    return {isValid: false, error: 'Please enter email address'};
  }
}

export function validatePassword(password: string) {
  if (!password.length) {
    return {isValid: false, error: 'Please enter password'};
  } else if (password.length < 6) {
    return {
      isValid: false,
      error: 'Passwords should be at least 6 characters long',
    };
  }
  return {isValid: true};
}
// export function validatePhoneNumber(
//   phoneNumber: string,
//   country: CountryCode | any,
// ) {
//   try {
//     const phoneNumberObj = parsePhoneNumberFromString(phoneNumber, country);
//     if (
//       phoneNumberObj &&
//       phoneNumberObj.isValid() &&
//       phoneNumberObj.number === phoneNumber
//     ) {
//       return true; // Valid phone number format
//     }
//   } catch (error) {
//     console.log('error', error);
//   }
//   return false; // Invalid phone number format
// }

export const validatePhoneNumber = (phoneNumber, countryCode) => {
  try {
    const number = PhoneNumber(phoneNumber, countryCode);
    if (number.isValid()) {
      return true; // Phone number is valid.
    } else {
      return false; // Phone number is not valid.
    }
  } catch (e) {
    // Handle parsing errors, such as an invalid phone number.
    return false;
  }
};
