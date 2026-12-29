import { Image } from 'expo-image';
import { FileText } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { IconTile } from '@/components/icon-tile';
import { StatusBadge } from '@/components/status-badge';
import { useT } from '@/state/settings';
import { useUpload } from '@/state/upload';
import { colors, spacing, type Status } from '@/theme';
import { toDay } from '@/utils/dates';

/** The document being added: a small picture, its type and date, then its size or a badge. */
export function DocumentCard({ status }: { status?: Status }) {
  const { t, date } = useT();
  const { type, date: day, dateUnknown, file } = useUpload();
  if (!file) return null;
  const isPhoto = file.mimeType.startsWith('image/');
  const details = [
    isPhoto ? t('upload.onePhoto') : 'PDF',
    file.size ? `${Math.max(file.size / 1_000_000, 0.1).toFixed(1)} MB` : null,
  ].filter(Boolean);
  return (
    <AppCard style={styles.card}>
      {isPhoto ? (
        // Kept out of the disk cache, because it is a medical document.
        <Image source={file.uri} contentFit="cover" cachePolicy="memory" style={styles.photo} />
      ) : (
        <IconTile icon={FileText} size={60} />
      )}
      <View style={styles.text}>
        <AppText variant="headline">{t(`doc.${type}`)}</AppText>
        <AppText variant="label" color={colors.slate}>
          {`${t('pt.docDate')} · ${dateUnknown ? t('record.noDate') : date(day ?? toDay(new Date()))}`}
        </AppText>
        {status ? (
          <StatusBadge status={status} />
        ) : (
          <AppText variant="label" color={colors.slate}>
            {details.join(' · ')}
          </AppText>
        )}
      </View>
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  photo: { width: 60, height: 78, borderRadius: 4, backgroundColor: colors.hairline },
  text: { flex: 1, gap: spacing.xs },
});
