import React, {useEffect, useState} from 'react';
import Video from 'react-native-video';
import {width} from '../../constants/measurements';
import VideoPlayer from 'react-native-video-player';
import {
  ActivityIndicator,
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {useNavigation, useRoute} from '@react-navigation/native';
import {Arrow, Play} from '../../assets/images';
import {fetchMedia} from '../../services/api/chatRequests';
import RNFS from 'react-native-fs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {BASE_URL} from '../../services/requests/request';

const VideoScreen = () => {
  const navigation = useNavigation();
  const {theme} = useTheme();
  const {data, item, filename, videoUrl, phoneNumberId} = useRoute().params as {
    data: string;
    item: string;
    filename?: string;
    videoUrl?: string;
    phoneNumberId?: string;
  };
  useEffect(() => {
    // Hide tab bar when on this screen
    const parentNavigation = navigation.getParent();
    parentNavigation?.setOptions({tabBarStyle: {display: 'none'}});

    return () => {
      // Restore tab bar when leaving the screen
      parentNavigation?.setOptions({
        tabBarStyle: {
          display: 'flex',
          backgroundColor: theme.BACKGROUND,
          borderColor: theme.BACKGROUND,
        },
      });
    };
  }, [navigation]);

  const [thumbnail, setThumbnail] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    const fetchThumbnail = async () => {
      // If data is already a URL or base64, use it directly (for images passed from chat)
      if (
        item === 'image' &&
        data &&
        (data.startsWith('http') || data.startsWith('data:'))
      ) {
        setThumbnail(data);
        return;
      }

      // For videos, don't fetch automatically - wait for play button click
      if (item === 'video') {
        return;
      }

      // Otherwise fetch via API for images
      const base64 = await fetchMedia(data, phoneNumberId);

      if (item === 'image' && base64) {
        setThumbnail(base64 as string);
      }
    };
    fetchThumbnail();
  }, [data, item, phoneNumberId]);

  const handlePlayVideo = async () => {
    console.log(
      '🎬 handlePlayVideo called with data:',
      data,
      'filename:',
      filename,
      'videoUrl:',
      videoUrl,
    );
    setIsLoading(true);
    try {
      // If the video is already a local path, play it directly
      if (videoUrl && (videoUrl.startsWith('file://') || videoUrl.startsWith('/'))) {
        console.log('🎬 Playing local video directly:', videoUrl);
        setThumbnail(videoUrl);
        setIsPlaying(true);
        setIsLoading(false);
        return;
      }

      const videoFilename = filename || 'video.mp4';
      const path =
        Platform.OS === 'android'
          ? `${RNFS.CachesDirectoryPath}/${videoFilename}`
          : `${RNFS.DocumentDirectoryPath}/${videoFilename}`;

      // Check if file already exists in cache to avoid downloading again
      const fileExists = await RNFS.exists(path);
      if (fileExists) {
        console.log('🎬 Video file already exists in local storage:', path);
        const videoPath = `file://${path}`;
        setThumbnail(videoPath);
        setIsPlaying(true);
        setIsLoading(false);
        return;
      }

      let downloadUrl = '';
      if (data) {
        const url = `${BASE_URL}/backend/chats/media/${data}`;
        downloadUrl = phoneNumberId ? `${url}?phone_number_id=${phoneNumberId}` : url;
      } else if (videoUrl) {
        downloadUrl = videoUrl;
      } else {
        console.error('🎬 No video ID or URL provided');
        setIsLoading(false);
        return;
      }

      console.log('🎬 Downloading video from:', downloadUrl, 'to:', path);

      // Fetch auth headers for our backend request
      const token = await AsyncStorage.getItem('token');
      const tenantID = await AsyncStorage.getItem('tenantID');
      const headers: any = {};
      
      if (token) {
        headers['Authorization'] = `Bearer ${JSON.parse(token)}`;
      }
      if (tenantID) {
        headers['X-Tenant-ID'] = tenantID.replace(/^"|"$/g, '');
      }

      const downloadResult = await RNFS.downloadFile({
        fromUrl: downloadUrl,
        toFile: path,
        headers: headers,
      }).promise;

      if (downloadResult.statusCode === 200) {
        const videoPath = `file://${path}`;
        console.log('🎬 Video downloaded successfully, playing from:', videoPath);
        setThumbnail(videoPath);
        setIsPlaying(true);
      } else {
        console.error('🎬 Video download failed with status code:', downloadResult.statusCode);
      }
    } catch (error) {
      console.error('Error loading video:', error);
    } finally {
      setIsLoading(false);
    }
  };
  return (
    <View
      style={{
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: 'white',
      }}>
      <View
        style={{
          position: 'absolute',
          top: width * 0.15,
          left: 0,
          right: 0,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: width * 0.03,
        }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Arrow />
        </TouchableOpacity>
        {filename && (
          <Text
            style={{marginLeft: 15, fontSize: 16, color: '#333', flex: 1}}
            numberOfLines={1}>
            {filename}
          </Text>
        )}
      </View>
      {item === 'video' && isPlaying && thumbnail ? (
        <Video
          resizeMode="contain"
          style={{
            backgroundColor: '#343434',
            width: width * 1.1,
            height: width * 1.5,
            top: 0,
            left: 0,
            bottom: 0,
            right: 0,
          }}
          controls={true}
          paused={false}
          source={{
            uri: thumbnail || '',
          }}
          onLoad={() => console.log('🎬 Video loaded successfully')}
          onError={e => console.log('Video error:', e)}
        />
      ) : item === 'video' && !isPlaying ? (
        <TouchableOpacity
          onPress={handlePlayVideo}
          style={{
            backgroundColor: '#343434',
            width: width * 0.9,
            height: width * 1.2,
            justifyContent: 'center',
            alignItems: 'center',
            borderRadius: 10,
          }}>
          {isLoading ? (
            <ActivityIndicator color={'#fff'} size={'large'} />
          ) : (
            <Play width={width * 0.15} height={width * 0.15} />
          )}
        </TouchableOpacity>
      ) : thumbnail && item === 'image' ? (
        <Image
          resizeMode="contain"
          source={{uri: thumbnail || ''}}
          style={styles.image}
        />
      ) : (
        <ActivityIndicator color={'#0293D2'} size={'large'} />
      )}
    </View>
  );
};

export default VideoScreen;

const styles = StyleSheet.create({
  image: {
    width: width * 0.99,
    height: width * 1.5,
    borderRadius: 5,
  },
});
