import React from 'react';
import {View} from 'react-native';
import SkeletonPlaceholder from 'react-native-skeleton-placeholder';
import {dgl, width} from '../../constants/measurements';
import {useTheme} from '../../hooks/DarkMode/Dartheme';

const LoadingView = () => {
  const {theme, changeTheme, currentTheme} = useTheme();
  let skeleton = [];
  for (let i = 0; i < 9; i++) {
    skeleton.push(
      <View
        key={i}
        style={{
          width: width * 0.9,
          height: width * 0.12,
          alignSelf: 'center',
          marginBottom: width * 0.02,
          opacity: currentTheme === 'light' ? 1 : 0.15,
        }}
      />,
    );
  }
  return (
    <SkeletonPlaceholder
      speed={1000}
      // backgroundColor={'#E1E9EE'}
      backgroundColor={currentTheme === 'light' ? '#E1E9EE' : '#FFFFFF80'}
      highlightColor={'#F2F8FC'}>
      {skeleton}
    </SkeletonPlaceholder>
  );
};

export default LoadingView;
