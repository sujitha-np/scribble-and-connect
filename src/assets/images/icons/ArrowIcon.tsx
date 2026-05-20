import React from 'react';
import {Svg, Path} from 'react-native-svg';

const Cancel = ({
  stroke = '#0293D2',
  strokeWidth = 2.2,
  width = 21,
  height = 21,
}) => (
  //   <Svg
  //     width={width}
  //     height={height}
  //     viewBox="0 0 21 21"
  //     fill="none"
  //     xmlns="http://www.w3.org/2000/svg">
  //     <Path
  //       id="Icon"
  //       fillRule="evenodd"
  //       clipRule="evenodd"
  //       d="M19.3877 13.1957C19.3877 14.2627 18.5227 15.1277 17.4557 15.1277H5.86392L2 18.9916V3.53591C2 2.46891 2.86497 1.60394 3.93196 1.60394H17.4557C18.5227 1.60394 19.3877 2.46891 19.3877 3.53591V13.1957Z"
  //       stroke={stroke}
  //       strokeWidth={strokeWidth}
  //       strokeLinecap="round"
  //       strokeLinejoin="round"
  //     />
  //   </Svg>

  <Svg
    width="16"
    height="13"
    viewBox="0 0 10 10"
    fill="none"
    xmlns="http://www.w3.org/2000/svg">
    <Path
      d="M5.00001 4.05732L8.30001 0.757324L9.24267 1.69999L5.94267 4.99999L9.24267 8.29999L8.30001 9.24266L5.00001 5.94266L1.70001 9.24266L0.757339 8.29999L4.05734 4.99999L0.757339 1.69999L1.70001 0.757324L5.00001 4.05732Z"
      fill="gray"
    />
  </Svg>
);

export default Cancel;
