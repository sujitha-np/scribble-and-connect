import {Dimensions} from 'react-native';

export const width = Dimensions.get('window').width;
export const height = Dimensions.get('window').width;

/**
 * This code calculates the diagonal length of a screen given its width and height,
 * by finding the square of the hypotenuse and taking the square root of the result.
 * The final answer is rounded to 2 decimal places.
 * Used as a screen responsive const.
 */
export const dgl = parseFloat(
  Math.sqrt(width * width + height * height).toFixed(2),
);
