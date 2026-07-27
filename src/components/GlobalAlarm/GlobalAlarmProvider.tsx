import React, {useEffect, useRef, useState} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import Modal from 'react-native-modal';
import Sound from 'react-native-sound';
import {useDispatch, useSelector} from 'react-redux';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {chat} from '../../redux/slices/chat.slice';
import {RootState} from '../../redux/store/rootReducer';
import {navigate} from '../../utils/navigation';
import {authStackEnum} from '../../enums/route.enums';
import {
  deleteReminderRequest,
  getRemindersRequest,
} from '../../services/api/chatRequests';

/**
 * GlobalAlarmProvider
 * Mounts once at the app root. Fetches ALL reminders every 60 s from the
 * API directly (independent of which chat is open), then checks for any
 * that are due. Fires regardless of which screen the user is on while the
 * app is in the foreground.
 */
const GlobalAlarmProvider: React.FC<{children: React.ReactNode}> = ({
  children,
}) => {
  const dispatch = useDispatch();
  // Redux reminders (populated when any chat is opened)
  const reduxReminders = useSelector(
    (state: RootState) => state.chat.reminders as any[],
  );

  const [apiReminders, setApiReminders] = useState<any[]>([]);
  const [localReminders, setLocalReminders] = useState<any[]>([]);
  const [alarmModal, setAlarmModal] = useState(false);
  const [alarmReminder, setAlarmReminder] = useState<any>(null);
  const alarmSoundRef = useRef<any>(null);
  // IDs already ringing — prevent re-trigger on next tick
  const ringingIds = useRef<Set<string>>(new Set());

  // Merge Redux + API + locally-stored reminders (deduplicate by id)
  const allReminders = React.useMemo(() => {
    const map = new Map<string, any>();
    [...reduxReminders, ...apiReminders, ...localReminders].forEach(r => {
      if (!r) return;
      const id = r._id || r.id;
      if (id) {
        map.set(id, {
          ...r,
          _id: id,
          content: r.content || r.text,
          reminderTime: r.reminderTime || r.time,
          chatData: r.chatData || r.chat,
        });
      }
    });
    return Array.from(map.values());
  }, [reduxReminders, apiReminders, localReminders]);

  // Fetch all reminders from API (no chatId = all) every 60 s
  const loadReminders = async () => {
    try {
      const response: any = await getRemindersRequest();
      const data: any[] = response?.data?.data || [];
      setApiReminders(data);
    } catch (_) {
      // silently ignore — no auth yet or network error
    }
  };

  // Fetch all locally-stored profile reminders from AsyncStorage
  const loadLocalReminders = async () => {
    try {
      const keys = await AsyncStorage.getAllKeys();
      const reminderKeys = keys.filter((k: string) =>
        k.startsWith('reminders_'),
      );
      const values = await AsyncStorage.multiGet(reminderKeys);
      const merged: any[] = [];
      values.forEach(([key, raw]) => {
        if (!raw) return;
        const chatId = key.replace('reminders_', '');
        const list: any[] = JSON.parse(raw);
        if (!Array.isArray(list)) return;
        list.forEach(r => merged.push({...r, chatId}));
      });
      setLocalReminders(merged);
    } catch (_) {
      // silently ignore
    }
  };

  useEffect(() => {
    loadReminders();
    loadLocalReminders();
    const fetchInterval = setInterval(() => {
      loadReminders();
      loadLocalReminders();
    }, 60000);
    return () => clearInterval(fetchInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check for due reminders every 10 s
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = new Date();
      const due = allReminders.find((r: any) => {
        const target = new Date(r.reminderTime).getTime();
        const diff = now.getTime() - target;
        return diff >= 0 && diff < 60000 && !ringingIds.current.has(r._id);
      });
      if (due) {
        ringingIds.current.add(due._id);
        Sound.setCategory('Playback');
        const alarmSound = new Sound('msg.mp3', Sound.MAIN_BUNDLE, err => {
          if (!err) {
            alarmSound.setNumberOfLoops(-1);
            alarmSound.play();
            alarmSoundRef.current = alarmSound;
          }
        });
        setAlarmReminder(due);
        setAlarmModal(true);
      }
    }, 10000);
    return () => clearInterval(checkInterval);
  }, [allReminders]);

  const stopSound = () => {
    if (alarmSoundRef.current) {
      alarmSoundRef.current.stop();
      alarmSoundRef.current.release();
      alarmSoundRef.current = null;
    }
  };

  const handleStop = async () => {
    stopSound();
    if (alarmReminder?._id) {
      // Only delete from the API/Redux if this is not a local AsyncStorage reminder
      if (!alarmReminder.chatId) {
        try {
          await deleteReminderRequest(alarmReminder._id);
        } catch (_) {}
        dispatch(chat.actions.deleteReminder(alarmReminder._id as any));
      }
      setApiReminders(prev =>
        prev.filter((r: any) => r._id !== alarmReminder._id),
      );

      // Remove from AsyncStorage if it is a local reminder
      if (alarmReminder.chatId) {
        try {
          const key = `reminders_${alarmReminder.chatId}`;
          const raw = await AsyncStorage.getItem(key);
          if (raw) {
            const list: any[] = JSON.parse(raw);
            const updated = list.filter((r: any) => r.id !== alarmReminder._id);
            await AsyncStorage.setItem(key, JSON.stringify(updated));
          }
        } catch (_) {}
      }
      setLocalReminders(prev =>
        prev.filter((r: any) => r._id !== alarmReminder._id),
      );
    }
    setAlarmModal(false);
    setAlarmReminder(null);
  };

  const handleViewChat = async () => {
    const chatData = alarmReminder?.chatData;
    await handleStop();
    if (chatData) {
      navigate(authStackEnum.CHAT, {key: chatData});
    }
  };

  return (
    <>
      {children}

      <Modal
        isVisible={alarmModal}
        onBackdropPress={() => {}}
        animationIn="zoomIn"
        animationOut="zoomOut"
        useNativeDriver={true}
        hideModalContentWhileAnimating={true}
        style={{justifyContent: 'center', alignItems: 'center', margin: 0}}>
        <View
          style={{
            backgroundColor: '#fff',
            borderRadius: 20,
            paddingVertical: 32,
            paddingHorizontal: 24,
            alignItems: 'center',
            width: '88%',
            shadowColor: '#000',
            shadowOffset: {width: 0, height: 4},
            shadowOpacity: 0.2,
            shadowRadius: 8,
            elevation: 10,
          }}>
          {/* Bell badge */}
          <View
            style={{
              backgroundColor: '#FFF3CD',
              borderRadius: 50,
              width: 72,
              height: 72,
              justifyContent: 'center',
              alignItems: 'center',
              marginBottom: 16,
            }}>
            <Text style={{fontSize: 36}}>🔔</Text>
          </View>

          <Text
            style={{
              fontSize: 20,
              fontWeight: '800',
              color: '#1A2E4A',
              marginBottom: 6,
            }}>
            Reminder Alert
          </Text>
          <Text
            style={{
              fontSize: 14,
              color: '#4A6A8A',
              textAlign: 'center',
              marginBottom: 8,
              lineHeight: 20,
            }}>
            {alarmReminder?.content}
          </Text>
          {alarmReminder?.reminderTime ? (
            <Text style={{fontSize: 11, color: '#90A9C0', marginBottom: 24}}>
              {new Date(alarmReminder.reminderTime).toLocaleString()}
            </Text>
          ) : null}

          {/* View Chat */}
          {alarmReminder?.chatData ? (
            <TouchableOpacity
              style={{
                backgroundColor: '#2E86AB',
                borderRadius: 25,
                paddingHorizontal: 40,
                paddingVertical: 13,
                width: '100%',
                alignItems: 'center',
                marginBottom: 12,
              }}
              onPress={handleViewChat}>
              <Text style={{color: '#fff', fontWeight: '700', fontSize: 15}}>
                💬 View Chat
              </Text>
            </TouchableOpacity>
          ) : null}

          {/* Dismiss */}
          <TouchableOpacity
            style={{
              backgroundColor: '#C0392B',
              borderRadius: 25,
              paddingHorizontal: 40,
              paddingVertical: 13,
              width: '100%',
              alignItems: 'center',
            }}
            onPress={handleStop}>
            <Text style={{color: '#fff', fontWeight: '700', fontSize: 15}}>
              ✕ Dismiss
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
};

export default GlobalAlarmProvider;
