import {StyleSheet, Text, View, ViewStyle} from 'react-native';
import React from 'react';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import Modal from 'react-native-modal';
import {width} from '../../constants/measurements';

interface Props {
  children?: any;
  isVisible?: boolean;
  modalHeaderText?: string | null;
  onBackground_Press?: () => void;
  handleIsModalInvisible?: () => void;
  onBackgroundPress?: () => void;
  modalHeaderStyle?: ViewStyle;
  modalHeader?: ViewStyle;
  title?: string;
  data?: any;
  handleSelect?: () => void;
  onPress?: () => void;
  style?: ViewStyle;
  modalContainer?: ViewStyle;
  modal?: ViewStyle;
}
const ModalStructure = (props: Props) => {
  const {theme} = useTheme();
  const styles = Modalstyles(theme);
  return (
    <Modal
      animationInTiming={1000}
      animationOutTiming={1000}
      backdropTransitionInTiming={800}
      backdropTransitionOutTiming={800}
      isVisible={props.isVisible}
      onBackButtonPress={props.onBackgroundPress}
      onBackdropPress={props.onBackground_Press}
      backdropColor="rgba(0, 0, 0, 0.5)" // A semi-transparent backdrop
      backdropOpacity={0.1} // Controls the transparency of the backdrop
      animationIn="fadeIn" // Simple fade-in animation
      animationOut="fadeOut" // Simple fade-out animation
      useNativeDriver={true}
      style={[styles.modal, props.modal]} // Custom styles for modal
    >
      <View style={[styles.modalContainer, props.modalContainer]}>
        {props.children}
      </View>
    </Modal>
  );
};

export default ModalStructure;

export const Modalstyles = (theme: any) =>
  StyleSheet.create({
    modal: {
      justifyContent: 'flex-start',
      margin: 0,
      maxHeight: '25%',
      minHeight: '10%',
      width: '60%',
      backgroundColor: theme.BACKGROUND,
      borderWidth: 1,
      borderRadius: 20,
      borderColor: 'rgba(0, 0, 0, 0.04)',
      marginTop: width * 0.15,
      marginLeft: width * 0.08,
    },
    modalContainer: {
      flex: 1,
    },
  });
