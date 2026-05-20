import React, {useState} from 'react';
import {
  Image,
  Text,
  View,
  TouchableOpacity,
  ViewStyle,
  StyleProp,
} from 'react-native';
import {useTheme} from '../../hooks/DarkMode/Dartheme';
import {width as screenWidth} from '../../constants/measurements';

interface AvatarCircleProps {
  uri?: string | null;
  name?: string | null;
  size?: number; // diameter
  onPress?: () => void;
  style?: StyleProp<ViewStyle>;
  borderColor?: string;
  accessibilityLabel?: string;
}

const AvatarCircle: React.FC<AvatarCircleProps> = ({
  uri,
  name,
  size = screenWidth * 0.11,
  onPress,
  style,
  borderColor,
  accessibilityLabel,
}) => {
  const {theme} = useTheme();
  const [error, setError] = useState(false);
  const displayName = name || 'User';
  const initial = displayName.trim()[0]?.toUpperCase() || 'U';
  const diameter = size;
  const commonStyle: ViewStyle = {
    width: diameter,
    height: diameter,
    borderRadius: diameter / 2,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.FLAS_WHITE,
  };

  const Wrapper: React.ElementType = onPress ? TouchableOpacity : View;

  if (!uri || error) {
    return (
      <Wrapper
        onPress={onPress}
        accessibilityLabel={accessibilityLabel || `Avatar fallback: ${initial}`}
        style={[
          commonStyle,
          {
            borderWidth: 1,
            borderColor: borderColor || theme.BUTTON_COLOR,
          },
          style,
        ]}>
        <Text
          style={{
            fontSize: diameter * 0.55,
            fontWeight: '600',
            color: theme.BUTTON_COLOR,
          }}>
          {initial}
        </Text>
      </Wrapper>
    );
  }

  return (
    <Wrapper
      onPress={onPress}
      accessibilityLabel={
        accessibilityLabel || `Avatar image for ${displayName}`
      }
      style={[commonStyle, style]}>
      <Image
        source={{uri}}
        style={{
          width: diameter,
          height: diameter,
          borderRadius: diameter / 2,
          resizeMode: 'cover',
          backgroundColor: theme.FLAS_WHITE,
        }}
        onError={() => setError(true)}
      />
    </Wrapper>
  );
};

export default AvatarCircle;
