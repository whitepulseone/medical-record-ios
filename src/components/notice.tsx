import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { radius, statusColors, type Status } from '@/theme';

import { AppText } from './app-text';

interface Props {
  icon: LucideIcon;
  /** Gives the notice the same colours as that status badge. */
  status: Status;
  children: string;
}

/** A coloured line of text at the top of a page. */
export function Notice({ icon: Icon, status, children }: Props) {
  const { background, text } = statusColors[status];
  return (
    <View accessible style={[styles.notice, { backgroundColor: background }]}>
      <Icon size={18} color={text} />
      <AppText variant="label" color={text} style={styles.text}>
        {children}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  notice: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: radius.control,
  },
  text: { flex: 1 },
});
