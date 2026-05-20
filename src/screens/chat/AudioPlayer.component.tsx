import React, {useState, useEffect} from 'react';
import {View, Text, TouchableOpacity} from 'react-native';
import Sound from 'react-native-sound';
import Slider from '@react-native-community/slider';
import {Appconfig} from '../../config/config';
import {width} from '../../constants/measurements';
import {C} from '../../constants';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
const {getAudioDurationInSeconds} = require('get-audio-duration');
import {useRenderMedia} from '../../hooks/useRenderMediaFiles';
import {formatTime} from '../../utils/functions/functions';
import {Pause, Play} from '../../assets/images';

const AudioPlayer = ({audio}) => {
  const {downloadAttachment} = useRenderMedia();
  const {theme, changeTheme, currentTheme} = useTheme();
  const path = Appconfig.URL + '/' + audio?.message?.audio?.path;

  const bitRateKbps = 20;
  const calculateDurationFromFileSize = () => {
    const fileSizeInBits = audio?.message?.audio?.file_size * 8; // Convert bytes to bits
    const bitRate = bitRateKbps * 1000; // Convert kbps to bps
    const durationInSeconds = fileSizeInBits / bitRate;
    setDuration(durationInSeconds);
    return durationInSeconds;
  };

  const [sound, setSound] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentDuration, setCurrentDuration] = useState(0);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [playbackSpeed, setPlaybackSpeed] = useState(1.0); // Default to normal speed

  const [estimatedDuration, setEstimatedDuration] = useState(30);
  const [active, setActive] = useState(false);
  useEffect(() => {
    const loadSound = () => {
      const soundInstance: any =
        path &&
        new Sound(path, Sound.MAIN_BUNDLE, error => {
          if (error) {
            console.log('Failed to load the sound', error);
            return;
          }

          soundInstance.setVolume(1.0);
          const soundDuration = soundInstance.getDuration();
          setCurrentDuration(soundDuration);
          if (soundDuration > 0) {
            setDuration(soundDuration);
          } else {
            const durations = calculateDurationFromFileSize();
          }

          setSound(soundInstance);
        });

      setActive(false);
    };

    loadSound();

    // Cleanup when component unmounts
    return () => {
      if (sound) {
        sound?.release();
      }
    };
  }, [path, active]);

  const resetAudio = async () => {
    // Stop the sound and rewind to the beginning
    sound?.stop(() => {
      // Note: If you want to play a sound after stopping and rewinding it,
      // it is important to call play() in a callback.
      sound?.play();
    });
  };

  const playPauseAudio = async () => {
    if (isPlaying) {
      sound?.pause();
      setIsPlaying(false);
    } else {
      await sound?.play(async success => {
        if (success) {
          setActive(true);
          // await sound?.release();
          setIsPlaying(false);
          setCurrentPosition(0);
          // setIsPlaying(false);

          // isPlaying && resetAudio();
        } else {
          sound?.reset();
          setIsPlaying(false);
          console.warn('Playback failed due to audio decoding errors');
        }
      });

      setIsPlaying(true);
    }
  };

  const updateProgress = () => {
    if (sound) {
      sound.getCurrentTime(seconds => setCurrentPosition(seconds));
    }
  };

  useEffect(() => {
    let interval = null;
    if (isPlaying) {
      interval = setInterval(updateProgress, 100);
    } else if (!isPlaying && currentPosition !== 0) {
      clearInterval(interval);
    }
    return () => clearInterval(interval);
  }, [isPlaying]);

  const onSliderValueChange = value => {
    if (sound) {
      sound.setCurrentTime(value);
      setCurrentPosition(value);
    }
  };

  const changePlaybackSpeed = speed => {
    if (sound) {
      sound.setSpeed(speed);
      setPlaybackSpeed(speed);
    }
  };

  return (
    <View>
      <View
        style={{
          marginVertical: width * 0.012,
          borderRadius: 10,
          paddingHorizontal: width * 0.028,
          backgroundColor: theme.ASH,
          maxWidth: '70%',
          paddingRight: 10,
          paddingTop: width * 0.02,
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          {isPlaying ? (
            <TouchableOpacity style={{}} onPress={playPauseAudio}>
              <Pause width={width * 0.1} height={width * 0.1} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={playPauseAudio}>
              <Play width={width * 0.1} height={width * 0.1} />
            </TouchableOpacity>
          )}
          <View style={{width: '70%'}}>
            {duration > 0 && (
              <Slider
                maximumTrackTintColor={'#b3b3b3'}
                minimumTrackTintColor="#999"
                value={currentPosition}
                minimumValue={0}
                maximumValue={duration}
                onValueChange={onSliderValueChange}
              />
            )}
          </View>

          {/* Buttons to change playback speed */}
          {/* <View
        style={{
          flexDirection: 'row',
          justifyContent: 'space-around',
          marginTop: 10,
        }}>
        <Button title="0.5x" onPress={() => changePlaybackSpeed(0.5)} />
        <Button title="1x" onPress={() => changePlaybackSpeed(1.0)} />
        <Button title="1.5x" onPress={() => changePlaybackSpeed(1.5)} />
        <Button title="2x" onPress={() => changePlaybackSpeed(2.0)} />
       </View> */}
        </View>

        {/* <View style={{marginLeft: 'auto'}}> */}
        <Text
          style={{
            color: theme.GRAY_LIGHT,
            fontFamily: C.font.Regular,
            // fontWeight: '00',
            fontSize: 11,
            marginLeft: 'auto',
          }}>
          {' '}
          {formatTime(audio?.createdAt)}
        </Text>
      </View>
      {/* </View> */}
    </View>
  );
};

export default AudioPlayer;
