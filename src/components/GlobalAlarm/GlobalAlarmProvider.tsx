import React, {useEffect, useRef, useState} from 'react';
import {Text, TouchableOpacity, View} from 'react-native';
import Modal from 'react-native-modal';
import Sound from 'react-native-sound';
import {useDispatch, useSelector} from 'react-redux';
import {chat} from '../../redux/slices/chat.slice';
import {RootState} from '../../redux/store/rootReducer';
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
  const [alarmModal, setAlarmModal] = useState(false);
  const [alarmReminder, setAlarmReminder] = useState<any>(null);
  const alarmSoundRef = useRef<any>(null);
  // IDs already ringing — prevent re-trigger on next tick
  const ringingIds = useRef<Set<string>>(new Set());

  // Merge Redux + API reminders (deduplicate by _id)
  const allReminders = React.useMemo(() => {
    const map = new Map<string, any>();
    [...reduxReminders, ...apiReminders].forEach(r => {
      if (r?._id) map.set(r._id, r);
    });
    return Array.from(map.values());
  }, [reduxReminders, apiReminders]);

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

  useEffect(() => {
    loadReminders();
    const fetchInterval = setInterval(loadReminders, 60000);
    return () => clearInterval(fetchInterval);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Check for due reminders every 10 s
  useEffect(() => {
    const checkInterval = setInterval(() => {
      const now = new Date();
      const due = allReminders.find(
        (r: any) =>
          new Date(r.reminderTime) <= now &&
          !ringingIds.current.has(r._id),
      );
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
      try {
        await deleteReminderRequest(alarmReminder._id);
      } catch (_) {}
      dispatch(chat.actions.deleteReminder(alarmReminder._id as any));
      // Keep ID in ringingIds so it never re-triggers even if Redux/API is stale
      setApiReminders(prev => prev.filter((r: any) => r._id !== alarmReminder._id));
    }
    setAlarmModal(false);
    setAlarmReminder(null);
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

          {/* Stop Alarm */}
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
              🛑  Stop Alarm
            </Text>
          </TouchableOpacity>
        </View>
      </Modal>
    </>
  );
};

export default GlobalAlarmProvider;
