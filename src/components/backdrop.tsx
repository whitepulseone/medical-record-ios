import { StyleSheet, View } from 'react-native';
import Svg, { Defs, RadialGradient, Rect, Stop } from 'react-native-svg';

/** The soft teal and blue glow behind glass cards. */
export function Backdrop() {
  return (
    <View
      pointerEvents="none"
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={StyleSheet.absoluteFill}>
      <Svg width="100%" height="100%">
        <Defs>
          <RadialGradient id="teal" cx="8%" cy="40%" rx="65%" ry="30%">
            <Stop offset="0" stopColor="#5eead4" stopOpacity="0.4" />
            <Stop offset="1" stopColor="#5eead4" stopOpacity="0" />
          </RadialGradient>
          <RadialGradient id="sky" cx="92%" cy="8%" rx="65%" ry="28%">
            <Stop offset="0" stopColor="#7dd3fc" stopOpacity="0.45" />
            <Stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
          </RadialGradient>
        </Defs>
        <Rect width="100%" height="100%" fill="url(#teal)" />
        <Rect width="100%" height="100%" fill="url(#sky)" />
      </Svg>
    </View>
  );
}
