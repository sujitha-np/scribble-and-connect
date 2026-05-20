import React from 'react';
import {View, Text, StyleSheet} from 'react-native';
import SelectDropdown from 'react-native-select-dropdown';
import {useDispatch} from 'react-redux';
import {chat} from '../../redux/slices/chat.slice';
import {RightArrow} from '../../assets/images';
import {width} from '../../constants/measurements';
import {C} from '../../constants';
import {useTheme} from '../../hooks/DarkMode/Dartheme';

const ProfileLabelDropdown = ({
  data,
  profileLabel,
  handleSelect,
  renderButton,
}) => {
  const dispatch = useDispatch();
  const {theme} = useTheme();
  const styles = dropdownStyles(theme);

  return (
    <SelectDropdown
      data={profileLabel}
      onSelect={handleSelect}
      renderButton={renderButton}
      renderItem={(item, index, isSelected) => (
        <View
          style={{
            ...styles.dropdownItemStyle,
            ...(isSelected && {backgroundColor: '#D2D9DF'}),
          }}>
          <Text style={styles.dropdownItemTxtStyle}>{item.labelCategory}</Text>
        </View>
      )}
      showsVerticalScrollIndicator={false}
      dropdownStyle={styles.dropdownMenuStyle}
    />
  );
};

export default ProfileLabelDropdown;
const dropdownStyles = (theme: any) =>
  StyleSheet.create({
    dropdownButtonStyle: {
      width: width * 0.825,
      height: 50,
      backgroundColor: '#E9ECEF',
      borderRadius: 12,
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 12,
    },
    dropdownButtonTxtStyle: {
      flex: 1,
      fontSize: 16,
      fontWeight: '500',
      color: theme.TEXT_BLACK,
      fontFamily: C.font.Regular,
    },
    dropdownButtonArrowStyle: {
      fontSize: 28,
    },
    dropdownButtonIconStyle: {
      fontSize: 28,
      marginRight: 8,
    },
    dropdownMenuStyle: {
      backgroundColor: '#E9ECEF',
      borderRadius: 8,
    },
    dropdownItemStyle: {
      width: '100%',
      flexDirection: 'row',
      paddingHorizontal: 12,
      justifyContent: 'center',
      alignItems: 'center',
      paddingVertical: 8,
    },
    dropdownItemTxtStyle: {
      flex: 1,
      fontSize: 18,
      fontWeight: '500',
      color: '#151E26',
    },
    dropdownItemIconStyle: {
      fontSize: 28,
      marginRight: 8,
    },
  });
