import React from 'react';
import Svg, {Path} from 'react-native-svg';

const MenuIcon = ({
  stroke = '#303535',
  strokeWidth = 1.6,
  width = 21,
  height = 16,
}) => (
  <Svg
    width={width}
    height={height}
    viewBox="0 0 21 16"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <Path
      d="M1 8.10527H20.0259"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M1 1.54656H20.0259"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M1 14.664H20.0259"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default MenuIcon;
