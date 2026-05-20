import React from 'react';
import {Svg, Path} from 'react-native-svg';

const ChatIcon = ({
  stroke = '#0293D2',
  strokeWidth = 2.2,
  width = 21,
  height = 21,
}) => (
  <Svg
    width={width}
    height={height}
    viewBox="0 0 21 21"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <Path
      id="Icon"
      fillRule="evenodd"
      clipRule="evenodd"
      d="M19.3877 13.1957C19.3877 14.2627 18.5227 15.1277 17.4557 15.1277H5.86392L2 18.9916V3.53591C2 2.46891 2.86497 1.60394 3.93196 1.60394H17.4557C18.5227 1.60394 19.3877 2.46891 19.3877 3.53591V13.1957Z"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default ChatIcon;
