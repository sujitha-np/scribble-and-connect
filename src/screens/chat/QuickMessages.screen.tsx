import React, {useEffect, useState} from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  TextInput,
  Platform,
  KeyboardAvoidingView,
} from 'react-native';
import Modal from 'react-native-modal';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {width} from '../../constants/measurements';
import {Dimensions} from 'react-native';
import {useDispatch, useSelector} from 'react-redux';
import {RootState} from '../../redux/store/rootReducer';
import {chat} from '../../redux/slices/chat.slice';

const QuickMessagesModal = ({
  visible,
  onClose,
  onSend,
}: {
  visible: boolean;
  onClose: () => void;
  onSend: (msg?: {text: string}) => void;
}) => {
  const {theme} = useTheme();
  const styles = templateStyles(theme);

  const quickMessages = useSelector(
    (state: RootState) => state.chat.quickMessages,
  );

  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const dispatch = useDispatch();

  useEffect(() => {
    if (visible) {
      dispatch(chat.actions.fetchQuickMessages(undefined));
    }
  }, [visible]);

  // Filter messages based on search
  const filteredMessages = quickMessages?.filter((msg: {text: string}) =>
    msg.text.toLowerCase().includes(search.toLowerCase()),
  );

  const renderItem = ({item}: any) => {
    const isSelected = selectedId === item._id;
    return (
      <TouchableOpacity
        style={[
          styles.itemContainer,
          {backgroundColor: isSelected ? theme.GRAY_LIGHT : theme.PROFILE_BG},
        ]}
        activeOpacity={0.7}
        onPress={() => setSelectedId(item._id)}>
        <Text
          style={[
            styles.itemText,
            {color: isSelected ? theme.WHITE : theme.TEXT_BLACK},
          ]}>
          {item.text}
        </Text>
      </TouchableOpacity>
    );
  };

  return (
    <Modal
      isVisible={visible}
      onBackdropPress={onClose}
      onBackButtonPress={onClose}
      style={styles.modal}
      backdropOpacity={0.5}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      backdropColor="rgba(0, 0, 0, 0.5)"
      useNativeDriver={true}
      animationInTiming={1000}
      animationOutTiming={1000}
      backdropTransitionInTiming={800}
      backdropTransitionOutTiming={800}
      useNativeDriverForBackdrop>
      {Platform.OS === 'android' && (
        <StatusBar translucent backgroundColor="transparent" hidden />
      )}

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.modalContainer}>
        <SafeAreaView style={{flex: 1}}>
          <Text style={styles.title}>Select Quick Message</Text>
          {/* Search Bar */}
          <View style={styles.searchBox}>
            <TextInput
              placeholder="Search quick messages..."
              placeholderTextColor="#999"
              value={search}
              onChangeText={setSearch}
              style={styles.input}
            />
          </View>

          {/* FlatList Messages */}
          <FlatList
            data={filteredMessages || []}
            renderItem={renderItem}
            keyExtractor={item => item._id}
            contentContainerStyle={{paddingBottom: 20}}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            ListEmptyComponent={
              <Text style={styles.emptyText}>No messages found</Text>
            }
          />

          {/* Send Button */}
          <View style={styles.buttonWrapper}>
            <TouchableOpacity
              style={[
                styles.sendButton,
                {
                  backgroundColor: selectedId
                    ? theme.BUTTON_COLOR
                    : theme.GRAY_LIGHT,
                },
              ]}
              disabled={!selectedId}
              onPress={() => {
                const selectedMsg =
                  quickMessages &&
                  quickMessages?.find(
                    (msg: {_id: string | null}) => msg._id === selectedId,
                  );
                if (selectedMsg) {
                  onSend(selectedMsg);
                  onClose();
                  setSelectedId(null);
                }
              }}>
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>
        </SafeAreaView>
      </KeyboardAvoidingView>
    </Modal>
  );
};

export default QuickMessagesModal;

const templateStyles = (theme: any) =>
  StyleSheet.create({
    modal: {
      justifyContent: 'flex-end',
      margin: 0,
    },
    modalContainer: {
      height: Dimensions.get('window').height * 0.6,
      backgroundColor: theme.BACKGROUND,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
      paddingHorizontal: width * 0.05,
      paddingTop: 10,
      overflow: 'hidden',
    },
    searchBox: {
      width: '100%',
      backgroundColor: '#efefef',
      borderRadius: 10,
      paddingHorizontal: 15,
      paddingVertical: 2,
      marginBottom: width * 0.04,
    },
    input: {
      fontSize: 16,
      color: theme.TEXT,
    },
    itemContainer: {
      padding: 15,
      borderRadius: 10,
      marginVertical: 5,
    },
    itemText: {
      fontSize: 15,
    },
    buttonWrapper: {
      paddingHorizontal: width * 0.05,
      paddingBottom: Platform.OS === 'ios' ? 20 : 15,
      paddingTop: 10,
      alignItems: 'center',
    },
    sendButton: {
      width: '100%',
      paddingVertical: 15,
      borderRadius: 10,
      alignItems: 'center',
      justifyContent: 'center',
    },
    sendButtonText: {
      color: '#fff',
      fontWeight: '600',
      fontSize: 16,
    },
    title: {
      fontSize: 18,
      fontWeight: '600',
      color: theme.TEXT_BLACK,
      marginVertical: width * 0.04,
      textAlign: 'center',
    },
    emptyText: {
      textAlign: 'center',
      color: '#999',
      marginTop: 20,
    },
  });
