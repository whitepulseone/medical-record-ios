import { WifiOff } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { useOnline } from '@/data/online';
import { useT } from '@/state/settings';
import { colors, radius, spacing } from '@/theme';

import { AppText } from './app-text';

/** At the top of every page while there is no connection. What was already loaded stays below it. */
export function OfflineBanner() {
  const { t } = useT();
  if (useOnline()) return null;
  return (
    <View accessible accessibilityRole="alert" style={styles.banner}>
      <WifiOff size={18} color={colors.white} />
      <AppText color={colors.white} style={styles.text}>
        {t('offline.banner')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: spacing.md,
    borderRadius: radius.control,
    backgroundColor: colors.ink,
  },
  text: { flex: 1 },
});
