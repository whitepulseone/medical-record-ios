import { StyleSheet, View } from 'react-native';

import { useT } from '@/state/settings';
import { radius, statusColors, type Status } from '@/theme';

import { AppText } from './app-text';

export function StatusBadge({ status }: { status: Status }) {
  const { t } = useT();
  const { background, text } = statusColors[status];
  return (
    <View style={[styles.badge, { backgroundColor: background }]}>
      <AppText variant="caption" color={text}>
        {t(`status.${status}`)}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.full,
  },
});
