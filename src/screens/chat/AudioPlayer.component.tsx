import React, {useState, useEffect, useRef, useMemo} from 'react';
import {View, Text, TouchableOpacity, ActivityIndicator} from 'react-native';
import Slider from '@react-native-community/slider';
import RNFS from 'react-native-fs';
import Video from 'react-native-video';
import {Appconfig} from '../../config/config';
import {width} from '../../constants/measurements';
import {C} from '../../constants';
import {useTheme} from '../../hooks/DarkMode/Dartheme';

import {useRenderMedia} from '../../hooks/useRenderMediaFiles';
import {formatTime} from '../../utils/functions/functions';
import {Pause, Play} from '../../assets/images';
import {fetchMedia} from '../../services/api/chatRequests';

const bitRateKbps = 20;
const videoStyle = { width: 0, height: 0 };

const AudioPlayer = ({audio, currentlyPlayingId, setCurrentlyPlayingId, phoneNumberId}: any) => {
  const {downloadAttachment} = useRenderMedia();
  const {theme} = useTheme();

  const audioData = audio?.message?.audio;
  const mediaId = audioData?.uploaded_id || audioData?.id;

  const path = audioData?.path
    ? (audioData.path.startsWith('http://') || audioData.path.startsWith('https://')
        ? audioData.path
        : `${Appconfig.URL}/${audioData.path}`)
    : (audioData?.url || '');

  const isNetworkUrl = path.startsWith('http://') || path.startsWith('https://');
  const hasMediaId = !!mediaId;
  const shouldDownload = isNetworkUrl || hasMediaId;

  const videoRef = useRef<any>(null);

  const calculateDurationFromFileSize = () => {
    const fileSize = audioData?.file_size;
    if (fileSize && !isNaN(fileSize)) {
      const fileSizeInBits = fileSize * 8; // Convert bytes to bits
      const bitRate = bitRateKbps * 1000; // Convert kbps to bps
      const durationInSeconds = fileSizeInBits / bitRate;
      if (durationInSeconds > 0) {
        setDuration(durationInSeconds);
        return durationInSeconds;
      }
    }
    return 0;
  };

  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(0);
  const [currentPosition, setCurrentPosition] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const isPlayingRef = useRef(false);
  const [resolvedPath, setResolvedPath] = useState<string | null>(null);

  const videoSource = useMemo(() => {
    return resolvedPath ? { uri: resolvedPath } : undefined;
  }, [resolvedPath]);

  const [estimatedDuration, setEstimatedDuration] = useState(30);

  useEffect(() => {
    calculateDurationFromFileSize();
  }, [audioData]);

  // Stop playback when a different audio item starts playing
  useEffect(() => {
    const myId = audio?._id || audio?.messageId;
    if (currentlyPlayingId && currentlyPlayingId !== myId) {
      if (isPlayingRef.current) {
        setIsPlaying(false);
        isPlayingRef.current = false;
        setCurrentPosition(0);
        if (videoRef.current) {
           videoRef.current.seek(0);
        }
      }
    }
  }, [currentlyPlayingId, audio]);

  const resolveLocalPath = async (): Promise<string | null> => {
    if (!path && !mediaId) return null;

    let finalPath = path;

    if (!shouldDownload) return finalPath || null;

    try {
      let extension = 'mp4';
      const mimeType = audioData?.mime_type;
      if (mimeType) {
        if (mimeType.includes('ogg') || mimeType.includes('opus')) {
          extension = 'ogg';
        } else if (mimeType.includes('wav')) {
          extension = 'wav';
        } else if (mimeType.includes('aac')) {
          extension = 'aac';
        } else if (mimeType.includes('mp4') || mimeType.includes('m4a')) {
          extension = 'm4a';
        } else {
          extension = audioData?.filename?.split('.').pop() || 'mp4';
        }
      } else if (audioData?.filename) {
        extension = audioData?.filename?.split('.').pop() || 'mp4';
      }

      let localFileName = `${audio?.messageId || audio?._id || mediaId || 'temp_audio'}.${extension}`;
      let localPath = `${RNFS.CachesDirectoryPath}/${localFileName}`;

      let fileExists = await RNFS.exists(localPath);
      if (!fileExists) {
        const altExtension = extension === 'mp4' ? 'm4a' : (extension === 'm4a' ? 'mp4' : null);
        if (altExtension) {
          const altFileName = `${audio?.messageId || audio?._id || mediaId || 'temp_audio'}.${altExtension}`;
          const altLocalPath = `${RNFS.CachesDirectoryPath}/${altFileName}`;
          const altFileExists = await RNFS.exists(altLocalPath);
          if (altFileExists) {
            localPath = altLocalPath;
            fileExists = true;
          }
        }
      }

      if (fileExists) {
        try {
          const fileStat = await RNFS.stat(localPath);
          if (fileStat.size === 0) {
            await RNFS.unlink(localPath);
            fileExists = false;
          }
        } catch (statError) {
          fileExists = false;
        }
      }

      if (!fileExists) {
        const phoneNumberIdToUse = audio?.phone_number_id || phoneNumberId;
        let base64Loaded = false;

        if (mediaId) {
          const base64 = await fetchMedia(mediaId, phoneNumberIdToUse);
          if (base64) {
            let cleanBase64 = base64 as string;
            if (cleanBase64.includes(';base64,')) {
              cleanBase64 = cleanBase64.split(';base64,')[1];
            }
            cleanBase64 = cleanBase64.replace(/\r?\n|\r/g, '');
            await RNFS.writeFile(localPath, cleanBase64, 'base64');
            base64Loaded = true;
          }
        }

        if (!base64Loaded) {
          if (path) {
            const downloadResult = RNFS.downloadFile({
              fromUrl: path,
              toFile: localPath,
            });
            const result = await downloadResult.promise;
            if (result.statusCode !== 200) {
              throw new Error(`Direct download failed with status code ${result.statusCode}`);
            }
          } else {
            throw new Error('No remote path available for download');
          }
        }
      }
      return localPath;
    } catch (downloadError) {
      console.log('Download error, falling back to remote path:', downloadError);
      return path || null;
    }
  };

  const loadAndPlaySound = async () => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const finalPath = await resolveLocalPath();
      if (!finalPath) {
        setIsLoading(false);
        return;
      }

      setResolvedPath(finalPath);
      // Wait for Video component to load it (onLoad handles setting isLoading to false)
      setIsPlaying(true);
      isPlayingRef.current = true;
      const myId = audio?._id || audio?.messageId;
      if (setCurrentlyPlayingId) {
        setCurrentlyPlayingId(myId || null);
      }
    } catch (error) {
      console.log('Failed to load/play audio:', error);
      setIsLoading(false);
      setIsPlaying(false);
      isPlayingRef.current = false;
    }
  };

  const playPauseAudio = async () => {
    const myId = audio?._id || audio?.messageId;

    if (!resolvedPath) {
      // First time — need to load and play
      await loadAndPlaySound();
      return;
    }

    if (isPlaying) {
      setIsPlaying(false);
      isPlayingRef.current = false;
      if (setCurrentlyPlayingId && currentlyPlayingId === myId) {
        setCurrentlyPlayingId(null);
      }
    } else {
      if (setCurrentlyPlayingId) {
        setCurrentlyPlayingId(myId || null);
      }
      setIsPlaying(true);
      isPlayingRef.current = true;
    }
  };

  const onSliderValueChange = (value: number) => {
    setCurrentPosition(value);
    if (videoRef.current) {
      videoRef.current.seek(value);
    }
  };

  const isOutgoing = audio?.flag === 'outgoing';

  return (
    <View style={{ alignItems: isOutgoing ? 'flex-end' : 'flex-start', width: '100%' }}>
      {resolvedPath && (
        <Video
          source={videoSource}
          ref={videoRef}
          paused={!isPlaying}
          onProgress={(data) => {
             setCurrentPosition(data.currentTime);
          }}
          onLoad={(data) => {
             setIsLoading(false);
             if (data.duration > 0) {
               setDuration(data.duration);
             }
          }}
          onEnd={() => {
             setIsPlaying(false);
             isPlayingRef.current = false;
             setCurrentPosition(0);
             if (videoRef.current) {
               videoRef.current.seek(0);
             }
             const myId = audio?._id || audio?.messageId;
             if (setCurrentlyPlayingId && currentlyPlayingId === myId) {
               setCurrentlyPlayingId(null);
             }
          }}
          onError={(e) => {
             console.log('Video error:', e);
             setIsLoading(false);
             setIsPlaying(false);
             isPlayingRef.current = false;
          }}
          style={videoStyle}
          ignoreSilentSwitch="ignore"
          playInBackground={false}
        />
      )}
      <View
        style={{
          marginVertical: width * 0.012,
          borderRadius: 10,
          paddingHorizontal: width * 0.028,
          backgroundColor: isOutgoing ? theme.BUTTON_COLOR : theme.ASH,
          maxWidth: '70%',
          paddingRight: 10,
          paddingTop: width * 0.02,
        }}>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
          }}>
          {isLoading ? (
            <View style={{ width: width * 0.1, height: width * 0.1, justifyContent: 'center', alignItems: 'center' }}>
              <ActivityIndicator size="small" color={isOutgoing ? '#ffffff' : theme.BUTTON_COLOR} />
            </View>
          ) : isPlaying ? (
            <TouchableOpacity style={{}} onPress={playPauseAudio}>
              <Pause width={width * 0.1} height={width * 0.1} />
            </TouchableOpacity>
          ) : (
            <TouchableOpacity onPress={playPauseAudio}>
              <Play width={width * 0.1} height={width * 0.1} />
            </TouchableOpacity>
          )}
          <View style={{width: '70%'}}>
            <Slider
              maximumTrackTintColor={isOutgoing ? 'rgba(255,255,255,0.3)' : '#b3b3b3'}
              minimumTrackTintColor={isOutgoing ? '#ffffff' : '#999'}
              thumbTintColor={isOutgoing ? '#ffffff' : undefined}
              value={currentPosition}
              minimumValue={0}
              maximumValue={duration > 0 ? duration : estimatedDuration}
              onValueChange={onSliderValueChange}
            />
          </View>
        </View>

        <Text
          style={{
            color: isOutgoing ? 'rgba(255,255,255,0.8)' : theme.GRAY_LIGHT,
            fontFamily: C.font.Regular,
            fontSize: 11,
            marginLeft: 'auto',
            marginTop: 4,
          }}>
          {' '}
          {formatTime(audio?.createdAt)}
        </Text>
      </View>
    </View>
  );
};

export default AudioPlayer;
