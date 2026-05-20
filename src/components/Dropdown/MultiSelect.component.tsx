import React, {useEffect, useState} from 'react';
import {StyleSheet, View, TouchableOpacity, Text} from 'react-native';
import {MultiSelect} from 'react-native-element-dropdown';
import {Cancel} from '../../assets/images';
import {width} from '../../constants/measurements';
import {useTheme} from '../../hooks/DarkMode/Dartheme';

const MultiSelectDropdown = ({
  data,
  selectedItems,
  setSelectedItems,
  userDetails,
  renderItem,
  setRemoveItems,
}) => {
  const {theme} = useTheme();
  const styles = dropdownStyles(theme);
  // const [removeItems, setRemoveItems] = useState<string[]>([]);
  //  console.log("????????????????",removeItems)

  useEffect(() => {
    setSelectedItems(userDetails.assignedTo);
  }, []);

  return (
    <View style={styles.container}>
      <MultiSelect
        style={styles.dropdown}
        placeholderStyle={styles.placeholderStyle}
        selectedTextStyle={styles.selectedTextStyle}
        inputSearchStyle={styles.inputSearchStyle}
        iconStyle={styles.iconStyle}
        containerStyle={{marginTop: width * 0.06}}
        data={data}
        labelField="username"
        valueField="_id"
        placeholder={`${
          selectedItems?.length > 0
            ? `${selectedItems?.length}User`
            : 'Not assigned'
        } `}
        value={selectedItems}
        onChange={setSelectedItems}
        renderItem={renderItem}
        renderSelectedItem={(item, unSelect) => (
          <TouchableOpacity
            onPress={() => {
              unSelect && unSelect(item);
              setRemoveItems((prev: string[]) => [...prev, item?._id]);
            }}>
            <View style={styles.selectedStyle}>
              <Text style={styles.textSelectedStyle}>{item.username}</Text>
              <Cancel />
            </View>
          </TouchableOpacity>
        )}
      />
    </View>
  );
};

export default MultiSelectDropdown;

const dropdownStyles = (theme: any) =>
  StyleSheet.create({
    container: {alignSelf: 'center', paddingVertical: 10},
    dropdown: {
      height: 50,
      backgroundColor: theme.BACKGROUND,
      borderRadius: 12,
      padding: 12,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
      elevation: 2,
      width: width * 0.76,
      alignSelf: 'center',
      marginLeft: -10,
    },
    placeholderStyle: {fontSize: 16, color: theme.TEXT_BLACK},
    selectedTextStyle: {fontSize: 14},
    iconStyle: {width: 20, height: 20},
    inputSearchStyle: {height: 40, fontSize: 16},
    icon: {marginRight: 5},
    item: {
      padding: 17,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    selectedStyle: {
      flexDirection: 'row',
      justifyContent: 'center',
      alignItems: 'center',
      borderRadius: 14,
      backgroundColor: theme.BACKGROUND,
      marginTop: 8,
      marginRight: 12,
      paddingHorizontal: 12,
      paddingVertical: 8,
      shadowColor: '#000',
      shadowOffset: {width: 0, height: 1},
      shadowOpacity: 0.2,
      shadowRadius: 1.41,
      elevation: 2,
    },
    textSelectedStyle: {marginRight: 5, fontSize: 16, color: theme.TEXT_BLACK},
  });
