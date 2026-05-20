// import React, {useState} from 'react';
// import {
//   View,
//   Text,
//   Modal,
//   TouchableOpacity,
//   StyleSheet,
//   KeyboardAvoidingView,
//   Platform,
// } from 'react-native';
// import {useTheme} from '../../hooks/DarkMode/Dartheme';
// import {width} from '../../constants/measurements';
// import {C} from '../../constants';
// import flags from '../../constants/flags';
// import InputField from '../../components/TextInput/TextInput.component';

// interface RequestModalProps {
//   visible: boolean;
//   type: 'location' | 'address' | null;
//   onClose: () => void;
//   onSubmit: (data: any) => void;
// }

// const RequestModal = ({
//   visible,
//   type,
//   onClose,
//   onSubmit,
// }: RequestModalProps) => {
//   const {theme} = useTheme();
//   const styles = makeStyles(theme);

//   const [message, setMessage] = useState('');
//   const [address, setAddress] = useState('');
//   const [country, setCountry] = useState(flags.find(f => f.code === 'IN'));
//   const [focused, setFocused] = useState(false);

//   const handleSubmit = () => {
//     if (type === 'location') {
//       onSubmit({type, message});
//     } else {
//       onSubmit({type, address, country});
//     }
//     resetState();
//   };

//   const resetState = () => {
//     setMessage('');
//     setAddress('');
//     onClose();
//   };

//   if (!type) return null;

//   return (
//     <Modal
//       visible={visible}
//       transparent
//       animationType="slide"
//       onBackdropPress={onClose}
//       onBackButtonPress={onClose}
//       onRequestClose={onClose}>
//       <KeyboardAvoidingView
//         behavior={Platform.OS === 'ios' ? 'padding' : undefined}
//         style={styles.modalBackdrop}>
//         <View style={styles.modalContainer}>
//           <Text style={styles.header}>
//             {type === 'location'
//               ? 'Send Location Request Message'
//               : 'Send Address Message'}
//           </Text>

//           {type === 'location' ? (
//             <InputField
//               value={message}
//               onChangeText={setMessage}
//               placeholder="Type your message..."
//               containerStyle={[
//                 styles.inputContainer,
//                 focused && {borderColor: theme.BUTTON_COLOR, borderWidth: 1},
//               ]}
//               focus={setFocused}
//             />
//           ) : (
//             <>
//               <InputField
//                 value={address}
//                 onChangeText={setAddress}
//                 placeholder="Enter address..."
//                 containerStyle={[
//                   styles.inputContainer,
//                   focused && {borderColor: theme.BUTTON_COLOR, borderWidth: 1},
//                 ]}
//                 focus={setFocused}
//               />

//               <TouchableOpacity
//                 style={styles.dropdown}
//                 onPress={() => {
//                   // 🔹 Replace this with a proper country picker if needed
//                   const next = flags[Math.floor(Math.random() * flags.length)];
//                   setCountry(next);
//                 }}>
//                 <Text style={styles.dropdownText}>
//                   {country?.label || '🇮🇳 +91'}
//                 </Text>
//               </TouchableOpacity>
//             </>
//           )}

//           <TouchableOpacity style={styles.submitButton} onPress={handleSubmit}>
//             <Text style={styles.submitText}>Send</Text>
//           </TouchableOpacity>

//           {/* <TouchableOpacity onPress={onClose} style={styles.closeButton}>
//             <Text style={styles.closeText}>Close</Text>
//           </TouchableOpacity> */}
//         </View>
//       </KeyboardAvoidingView>
//     </Modal>
//   );
// };

// export default RequestModal;

// const makeStyles = (theme: any) =>
//   StyleSheet.create({
//     modalBackdrop: {
//       flex: 1,
//       backgroundColor: 'rgba(0,0,0,0.4)',
//       justifyContent: 'center',
//       alignItems: 'center',
//     },
//     modalContainer: {
//       backgroundColor: theme.CARD,
//       borderRadius: 16,
//       width: width * 0.9,
//       padding: 20,
//       alignItems: 'center',
//     },
//     header: {
//       fontSize: 18,
//       fontFamily: C.font.SemiBold,
//       color: theme.TEXT,
//       marginBottom: 15,
//     },
//     inputContainer: {
//       width: width * 0.8,
//       borderColor: theme.BORDER,
//       borderWidth: 0.6,
//     },
//     dropdown: {
//       marginTop: 10,
//       width: width * 0.8,
//       padding: 12,
//       borderWidth: 0.8,
//       borderColor: theme.BORDER,
//       borderRadius: 12,
//       backgroundColor: theme.ASH,
//     },
//     dropdownText: {
//       fontSize: 15,
//       color: theme.TEXT,
//       fontFamily: C.font.Regular,
//     },
//     submitButton: {
//       marginTop: 20,
//       backgroundColor: theme.BUTTON_COLOR,
//       paddingVertical: 12,
//       width: width * 0.8,
//       borderRadius: 10,
//       alignItems: 'center',
//     },
//     submitText: {
//       color: '#fff',
//       fontSize: 16,
//       fontFamily: C.font.Medium,
//     },
//     closeButton: {
//       marginTop: 10,
//     },
//     closeText: {
//       color: theme.TEXT_SECONDARY,
//     },
//   });

import React, {useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  TextInput,
} from 'react-native';
import Modal from 'react-native-modal'; // ✅ use this import
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {width} from '../../constants/measurements';
import {C} from '../../constants';
import InputField from '../../components/TextInput/TextInput.component';
import flags from '../../constants/flags';
import {CountryPicker} from 'react-native-country-codes-picker';

interface RequestModalProps {
  visible: boolean;
  type: 'location' | 'address' | null;
  onClose: () => void;
  onSubmit: (data: any) => void;
}
export interface CountryItem {
  dial_code: string;
  flag: string;
  code: string;
}

const RequestModal = ({
  visible,
  type,
  onClose,
  onSubmit,
}: RequestModalProps) => {
  const {theme} = useTheme();
  const styles = makeStyles(theme);

  const [message, setMessage] = useState('');
  const addressDefault =
    "Thanks for your order!Tell us what address you'd like this order delivered to.";

  const [address, setAddress] = useState(addressDefault);
  //   const [country, setCountry] = useState(flags.find(f => f.code === 'IN'));
  const [focused, setFocused] = useState<boolean | undefined>(false);
  const [show, setShow] = useState(false);
  const [countryFlag, setCountryFlag] = useState(false);
  const [focus, setFocus] = useState(false);
  let flg = {
    dial_code: '+91',
    flag: '🇮🇳',
    code: 'IN',
  };
  const [country, setCountry] = useState<CountryItem>(flg);
  const disable = type !== 'location' && !address ? true : false;

  const handleSubmit = () => {
    if (type === 'location') {
      onSubmit({type, message});
    } else {
      onSubmit({type, address, country});
    }
    resetState();
  };

  const resetState = () => {
    setMessage('');
    setAddress(addressDefault);
    onClose();
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose} // closes on backdrop tap
      onBackButtonPress={onClose} // Android back button
      backdropTransitionOutTiming={0}
      useNativeDriver={true}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      avoidKeyboard
      style={styles.modal}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.centeredView}>
        <View style={styles.modalContainer}>
          <Text style={styles.header}>
            {type === 'location'
              ? 'Send Location Request Message'
              : 'Send Address Message'}
          </Text>

          {type === 'location' ? (
            <InputField
              value={message}
              onChangeText={setMessage}
              placeholder="Type your message..."
              containerStyle={[
                styles.inputContainer,
                focused && {borderColor: theme.BUTTON_COLOR, borderWidth: 1},
              ]}
              focus={setFocused}
              //   multiline
              //   editable
            />
          ) : (
            <>
              {/* <InputField
                value={address}
                onChangeText={setAddress}
                placeholder="enter address.."
                containerStyle={[
                  styles.inputContainer,
                  focused && {borderColor: theme.BUTTON_COLOR, borderWidth: 1},
                ]}
                focus={setFocused}
                // multiline={true}
                numberOfLines={1}
              /> */}
              <TextInput
                value={address}
                onChangeText={setAddress}
                placeholder="Enter address..."
                multiline={true} // important for line breaks
                scrollEnabled={true}
                style={[
                  styles.inputContainer,
                  focus && {borderColor: theme.BUTTON_COLOR, borderWidth: 1},
                ]}
                onFocus={() => {
                  setFocus(true);
                }}
                onBlur={() => {
                  setFocus(false);
                }}
              />

              <TouchableOpacity
                onFocus={() => {
                  setCountryFlag(true);
                }}
                onBlur={() => {
                  setCountryFlag(false);
                }}
                onPress={() => {
                  setShow(true);
                  setCountryFlag(true);
                }}
                style={[
                  styles.flagCont,
                  countryFlag && {
                    borderColor: theme.BUTTON_COLOR,
                    borderWidth: 1,
                  },
                ]}>
                <Text style={styles.flag}>
                  {country?.dial_code}
                  {country?.flag}
                </Text>
              </TouchableOpacity>
              {/* Country picker modal */}
              <CountryPicker
                show={show}
                pickerButtonOnPress={item => {
                  setCountry({
                    dial_code: item?.dial_code,
                    flag: item?.flag,
                    code: item?.code,
                  });
                  setShow(false);
                }}
                lang="en"
                style={{
                  modal: {
                    backgroundColor: theme.CARD,
                    height: 500,
                  },
                  textInput: {
                    backgroundColor: theme.ASH,
                    color: theme.TEXT,
                    borderRadius: 10,
                    paddingHorizontal: 15,
                  },
                  countryButtonStyles: {
                    backgroundColor: theme.CARD,
                  },
                  countryName: {color: theme.TEXT},
                  dialCode: {color: theme.TEXT},
                  flag: {},
                  line: {backgroundColor: theme.BORDER},
                }}
              />
            </>
          )}

          <TouchableOpacity
            disabled={disable}
            style={[
              styles.submitButton,
              {
                backgroundColor: disable
                  ? theme.GRAY_LIGHT
                  : theme.BUTTON_COLOR,
              },
            ]}
            onPress={handleSubmit}>
            <Text style={styles.submitText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default RequestModal;

const makeStyles = (theme: any) =>
  StyleSheet.create({
    centeredView: {
      justifyContent: 'center',
      alignItems: 'center',
    },
    modalContainer: {
      width: '90%', // modal itself
      padding: 20,
      borderRadius: 16,
      backgroundColor: theme.CARD,
      alignItems: 'center',
    },
    header: {
      fontSize: 18,
      fontFamily: C.font.SemiBold,
      color: theme.TEXT,
      marginBottom: 15,
    },
    inputContainer: {
      //   width: width * 0.8,
      borderColor: theme.GRAY,
      //   borderWidth: 0.6,
      //   marginBottom: width * 0.02,
      width: width * 0.8,
      //   minHeight: 80,
      maxHeight: 100,
      borderWidth: 1,
      borderRadius: 8,
      padding: 10,
      textAlignVertical: 'top', // start from top
      marginBottom: width * 0.025,
      color: theme.TEXT,
    },
    dropdown: {
      marginTop: 10,
      width: width * 0.8,
      padding: 12,
      borderWidth: 0.8,
      borderColor: theme.BORDER,
      borderRadius: 12,
      backgroundColor: theme.ASH,
    },
    dropdownText: {
      fontSize: 15,
      color: theme.TEXT,
      fontFamily: C.font.Regular,
    },
    submitButton: {
      marginTop: 20,
      //   backgroundColor: theme.BUTTON_COLOR,
      paddingVertical: 12,
      width: width * 0.8,
      borderRadius: 10,
      alignItems: 'center',
    },
    submitText: {
      color: '#fff',
      fontSize: 16,
      fontFamily: C.font.Medium,
    },
    closeButton: {
      marginTop: 10,
    },
    closeText: {
      color: theme.TEXT_SECONDARY,
    },
    modal: {
      margin: 0, // ✅ ensures full width and height for backdrop
      justifyContent: 'center',
      alignItems: 'center',
    },
    flagCont: {
      width: width * 0.8,
      //   marginBottom: width * 0.018,
      height: width * 0.11,
      borderRadius: 10,
      //   marginTop: 10,
      alignItems: 'flex-start',
      justifyContent: 'center',
      //   position: 'absolute',
      backgroundColor: theme.ASH,
      //   borderWidth: 1,
      //   borderColor: theme.LIGHT_BLUE,
      alignContent: 'flex-start',
      borderColor: theme.GRAY,
    },
    flag: {
      fontSize: 18,
      color: theme.TEXT,
      left: width * 0.06,
    },
  });
