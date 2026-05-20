import React from 'react';
import {Svg, Path} from 'react-native-svg';

const ReadIcon = ({stroke = 'white', width = 21, height = 21}) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 18 17"
    fill="none">
    <Path
      d="M3.97827 9.21551L7.30243 12.9817L14.0052 4.96016"
      stroke={stroke}
      stroke-miterlimit="10"
      stroke-linecap="round"
      stroke-linejoin="round"
    />
  </Svg>
);

export default ReadIcon;
