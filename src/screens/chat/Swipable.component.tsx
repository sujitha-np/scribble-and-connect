import React, {useRef, useState} from 'react';
import {View, Text, Alert, StyleSheet, TouchableOpacity} from 'react-native';
import {GestureHandlerRootView, Swipeable} from 'react-native-gesture-handler';
import SwipeIcon from '../../assets/images/icons/SwipeArrow';
import {useTheme} from '../../hooks/DarkMode/Dartheme';

// Swipeable Wrapper Component
const SwipeableWrapper = ({
  children,
  onSwipe,
  onLongPress,
}: {
  children: React.ReactNode;
  onSwipe: (value: boolean) => void;
  onLongPress?: () => void;
}) => {
  const swipeableRef = useRef(null);
  const {theme, currentTheme} = useTheme();

  // Render the left action
  const renderLeftActions = () => (
    <View
      style={{
        justifyContent: 'center',
        paddingHorizontal: 20,
      }}>
      <SwipeIcon fill={currentTheme == 'dark' ? '#fff' : 'black'} />
    </View>
  );

  // Handle swipe open event
  const handleSwipeOpen = () => {
    // Close the Swipeable component after alert
    if (swipeableRef.current) {
      swipeableRef.current.close();
      onSwipe(true);
      //   setSwipable(true);
    }
  };

  return (
    <Swipeable
      ref={swipeableRef}
      renderLeftActions={renderLeftActions}
      onSwipeableOpen={handleSwipeOpen}
      leftThreshold={50} // Set threshold as desired
    >
      <TouchableOpacity
        activeOpacity={1}
        onLongPress={onLongPress}
        delayLongPress={500}>
        {children}
      </TouchableOpacity>
    </Swipeable>
  );
};

const styles = StyleSheet.create({
  itemContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderColor: '#ddd',
  },
  leftAction: {
    backgroundColor: 'lightgreen',
    justifyContent: 'center',
    paddingHorizontal: 20,
    flex: 1,
  },
  actionText: {
    color: '#fff',
    fontWeight: 'bold',
  },
});

export default SwipeableWrapper;
