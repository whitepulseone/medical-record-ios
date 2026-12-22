import { Tabs } from 'expo-router';
import { LayoutGrid, List, Share2, Upload, UserRound } from 'lucide-react-native';
import { StyleSheet, Text } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { colors, TAB_BAR_HEIGHT } from '@/theme';
import { textStyle } from '@/theme/fonts';

const tabs: { name: string; label: TextKey; Icon: typeof List }[] = [
  { name: '(overview)', label: 'nav.overview', Icon: LayoutGrid },
  { name: '(timeline)', label: 'nav.timeline', Icon: List },
  { name: 'upload', label: 'nav.upload', Icon: Upload },
  { name: 'sharing', label: 'nav.sharing', Icon: Share2 },
  { name: 'profile', label: 'nav.profile', Icon: UserRound },
];

export default function TabLayout() {
  const { t, lang } = useT();
  const insets = useSafeAreaInsets();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.teal,
        tabBarInactiveTintColor: colors.slate,
        tabBarStyle: {
          height: TAB_BAR_HEIGHT + insets.bottom,
          backgroundColor: colors.frost,
          borderTopColor: 'rgba(11,31,42,0.08)',
        },
        tabBarItemStyle: styles.item,
        // Tab bars keep a fixed text size on iOS, so long labels shrink a little instead of ending in "…".
        tabBarLabel: ({ color, children }) => (
          <Text
            numberOfLines={1}
            adjustsFontSizeToFit
            minimumFontScale={0.8}
            allowFontScaling={false}
            style={[styles.label, { color, fontFamily: textStyle('label', lang).fontFamily }]}>
            {children}
          </Text>
        ),
      }}>
      {tabs.map(({ name, label, Icon }) => (
        <Tabs.Screen
          key={name}
          name={name}
          options={{
            title: t(label),
            tabBarIcon: ({ color, size }) => <Icon color={color} size={size} />,
          }}
        />
      ))}
    </Tabs>
  );
}

const styles = StyleSheet.create({
  item: { paddingHorizontal: 0 },
  // The negative margin cancels the tab button's built-in padding.
  label: { alignSelf: 'stretch', marginHorizontal: -4, textAlign: 'center', fontSize: 11, lineHeight: 18 },
});
