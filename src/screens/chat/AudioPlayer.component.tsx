import React, {useState, useEffect} from 'react';
import {View, Text, ActivityIndicator} from 'react-native';
import RNFS from 'react-native-fs';
import {AudioWaveformView} from 'react-native-waveform-player';
import {Appconfig} from '../../config/config';
import {width} from '../../constants/measurements';
import {C} from '../../constants';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {formatTime} from '../../utils/functions/functions';
import {fetchMedia} from '../../services/api/chatRequests';

const AudioPlayer = ({audio, currentlyPlayingId, setCurrentlyPlayingId, phoneNumberId}: any) => {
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

  const [resolvedPath, setResolvedPath] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const myId = audio?._id || audio?.messageId;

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

      let localFileName = `${myId || mediaId || 'temp_audio'}.${extension}`;
      let localPath = `${RNFS.CachesDirectoryPath}/${localFileName}`;

      let fileExists = await RNFS.exists(localPath);
      if (!fileExists) {
        const altExtension = extension === 'mp4' ? 'm4a' : (extension === 'm4a' ? 'mp4' : null);
        if (altExtension) {
          const altFileName = `${myId || mediaId || 'temp_audio'}.${altExtension}`;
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

  useEffect(() => {
    let isMounted = true;
    const loadAudio = async () => {
      try {
        const finalPath = await resolveLocalPath();
        if (isMounted) {
          if (finalPath) {
            const cleanPath = finalPath.startsWith('file://') ? finalPath : `file://${finalPath}`;
            setResolvedPath(cleanPath);
          }
          setIsLoading(false);
        }
      } catch (err) {
        console.warn('Failed to resolve local path:', err);
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };
    loadAudio();
    return () => {
      isMounted = false;
    };
  }, [path, mediaId]);

  const isOutgoing = audio?.flag === 'outgoing';
  const isPlaying = currentlyPlayingId === myId;

  if (isLoading || !resolvedPath) {
    return (
      <View style={{ alignItems: isOutgoing ? 'flex-end' : 'flex-start', width: '100%' }}>
        <View
          style={{
            marginVertical: width * 0.012,
            borderRadius: 10,
            paddingHorizontal: width * 0.028,
            backgroundColor: isOutgoing ? theme.BUTTON_COLOR : theme.ASH,
            width: width * 0.65,
            height: 56,
            justifyContent: 'center',
            alignItems: 'center',
          }}>
          <ActivityIndicator size="small" color={isOutgoing ? '#ffffff' : theme.BUTTON_COLOR} />
        </View>
      </View>
    );
  }

  return (
    <View style={{ alignItems: isOutgoing ? 'flex-end' : 'flex-start', width: '100%' }}>
      <View
        style={{
          marginVertical: width * 0.012,
          borderRadius: 10,
          paddingHorizontal: width * 0.028,
          backgroundColor: isOutgoing ? theme.BUTTON_COLOR : theme.ASH,
          maxWidth: '85%',
          paddingRight: 10,
          paddingTop: width * 0.02,
        }}>
        <AudioWaveformView
          source={{ uri: resolvedPath }}
          playing={isPlaying}
          onPlayerStateChange={(e) => {
            if (e.isPlaying !== isPlaying) {
              setCurrentlyPlayingId(e.isPlaying ? myId : null);
            }
          }}
          playedBarColor={isOutgoing ? '#ffffff' : theme.BUTTON_COLOR}
          unplayedBarColor={isOutgoing ? 'rgba(255,255,255,0.35)' : '#b3b3b3'}
          playButtonColor={isOutgoing ? '#ffffff' : theme.BUTTON_COLOR}
          timeColor={isOutgoing ? 'rgba(255,255,255,0.8)' : theme.GRAY_LIGHT}
          showBackground={false}
          showSpeedControl={false}
          timeMode="count-up"
          style={{ height: 40, width: width * 0.55 }}
        />
        <Text
          style={{
            color: isOutgoing ? 'rgba(255,255,255,0.8)' : theme.GRAY_LIGHT,
            fontFamily: C.font.Regular,
            fontSize: 11,
            marginLeft: 'auto',
            marginTop: 4,
            marginBottom: 4,
          }}>
          {' '}
          {formatTime(audio?.createdAt)}
        </Text>
      </View>
    </View>
  );
};

export default AudioPlayer;
