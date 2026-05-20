import React from 'react';
import {Svg, Path} from 'react-native-svg';

const UserIcon = ({
  stroke = '#727272',
  strokeWidth = 1.2,
  width = 24,
  height = 24,
}) => (
  <Svg
    xmlns="http://www.w3.org/2000/svg"
    width={width}
    height={height}
    viewBox="0 0 24 24"
    fill="none">
    <Path
      d="M11.6866 11.2686C13.5303 11.2686 15.0249 9.774 15.0249 7.93033C15.0249 6.08666 13.5303 4.59207 11.6866 4.59207C9.84298 4.59207 8.34839 6.08666 8.34839 7.93033C8.34839 9.774 9.84298 11.2686 11.6866 11.2686Z"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <Path
      d="M17.8214 19.619C18.4491 19.619 18.9342 19.0103 18.7344 18.4016C17.7738 15.4248 14.9872 13.2658 11.687 13.2658C8.38678 13.2658 5.60015 15.4248 4.63956 18.4016C4.44935 19.0008 4.92489 19.619 5.55259 19.619H17.8214Z"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeMiterlimit="10"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </Svg>
);

export default UserIcon;
