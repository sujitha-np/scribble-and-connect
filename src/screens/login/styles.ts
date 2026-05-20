import {StyleSheet} from 'react-native';
import {C} from '../../constants';
import {width} from '../../constants/measurements';
const loginstyles = (colors: any) => {
  return StyleSheet.create({
    container: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      alignContent: 'center',
      backgroundColor: colors.BACKGROUND,
    },
    btnContainer: {
      paddingVertical: 20,
    },
    error: {
      color: 'red',
      fontFamily: C.font.Regular,
      fontSize: width * 0.0282,
      paddingTop: width * 0.012,
      width: width * 0.73,
      paddingLeft: 3,
    },
  });
};
export default loginstyles;
