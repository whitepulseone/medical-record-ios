import { Pill } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import type { Medicine } from '@/data/types';
import { colors, spacing, type Status } from '@/theme';

import { AppText } from './app-text';
import { IconTile } from './icon-tile';
import { StatusBadge } from './status-badge';

export function MedicineRow({ medicine, detail, status }: { medicine: Medicine; detail: string; status?: Status }) {
  return (
    <View accessible style={styles.row}>
      <IconTile icon={Pill} />
      <View style={styles.text}>
        <AppText variant="bodyStrong" lang="en">
          {`${medicine.name} ${medicine.strength}`.trim()}
        </AppText>
        <AppText variant="label" color={colors.slate}>
          {detail}
        </AppText>
      </View>
      {status ? <StatusBadge status={status} /> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  text: { flex: 1 },
});
