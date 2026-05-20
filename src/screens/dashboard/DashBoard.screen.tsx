import {
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import React, {useEffect} from 'react';
import {dashboardScreenStyles} from './styles';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {dashBoardItems} from '../../constants/filterOptions';
import Header from '../../components/Header/Header.component';
import {width} from '../../constants/measurements';
import {navigate, resetNavigation} from '../../utils/navigation';
import {authStackEnum, StacKEnum} from '../../enums/route.enums';
import {StackActions, useNavigation} from '@react-navigation/native';

const DashBoard = () => {
  const navigation = useNavigation();
  const {theme, changeTheme, currentTheme} = useTheme();
  const styles = dashboardScreenStyles(theme);
  useEffect(() => {
    // Hide tab bar when on this screen
    const parentNavigation = navigation.getParent();
    parentNavigation?.setOptions({tabBarStyle: {display: 'none'}});

    return () => {
      // Restore tab bar when leaving the screen
      parentNavigation?.setOptions({
        tabBarStyle: {
          display: 'flex',
          backgroundColor: theme.BACKGROUND,
          borderColor: theme.BACKGROUND,
        },
      });
    };
  }, [navigation]);
  const onClickRenderItem = (item: string) => {
    if (item === 'WhatsApp') {
      navigation.dispatch(StackActions.replace(StacKEnum.BOTTOMSTACK));
    }
  };
  const renderItem = (item: any) => {
    return (
      <>
        <TouchableOpacity
          style={styles.dashboardItems}
          onPress={() => {
            onClickRenderItem(item.label);
          }}>
          <item.svg width={width * 0.071} height={width * 0.071} />
          <Text style={styles.userName}>{item.label}</Text>
          <Text style={styles.number}>{item.title}</Text>
        </TouchableOpacity>
      </>
    );
  };
  return (
    <View style={styles.container}>
      <Header headerText="DASHBOARD" />
      <ScrollView style={styles.mainWrap}>
        <View>
          <FlatList
            contentContainerStyle={{paddingBottom: 20}}
            data={dashBoardItems}
            renderItem={({item}) => renderItem(item)}
            keyExtractor={(item, index) => index.toString()}
            onEndReachedThreshold={0.5}
          />
        </View>
      </ScrollView>
    </View>
  );
};

export default DashBoard;

const styles = StyleSheet.create({});
