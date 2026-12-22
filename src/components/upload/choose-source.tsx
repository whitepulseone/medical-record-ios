import { router } from 'expo-router';
import { Camera, ChevronRight, FileText, Image as ImageIcon, type LucideIcon } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { DateField } from '@/components/date-field';
import { IconTile } from '@/components/icon-tile';
import { Screen } from '@/components/screen';
import type { DocumentType } from '@/data/types';
import { useT } from '@/state/settings';
import { useUpload } from '@/state/upload';
import { colors, radius, spacing } from '@/theme';
import { toDay } from '@/utils/dates';
import { pickPdf, pickPhoto } from '@/utils/document-files';

import { useAddDocument } from './use-add-document';

const TYPES: DocumentType[] = ['prescription', 'lab'];

export function ChooseSource() {
  const { t } = useT();
  const { type, date } = useUpload();
  const addDocument = useAddDocument();
  const today = toDay(new Date());
  return (
    <Screen title={t('pt.uploadTitle')}>
      <AppText color={colors.slate} style={styles.intro}>
        {t('pt.uploadDesc')}
      </AppText>
      <View style={styles.section}>
        <AppText variant="label">{t('pt.docType')}</AppText>
        <View accessibilityRole="radiogroup" accessibilityLabel={t('pt.docType')} style={styles.types}>
          {TYPES.map((option) => {
            const selected = option === type;
            return (
              <Pressable
                key={option}
                accessibilityRole="radio"
                accessibilityState={{ checked: selected }}
                onPress={() => useUpload.setState({ type: option })}
                style={[styles.type, selected && styles.selected]}>
                <AppText
                  variant={selected ? 'bodyStrong' : 'body'}
                  color={selected ? colors.tealDark : colors.ink}
                  style={styles.typeText}>
                  {t(`type.${option}`)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
      </View>
      <DateField
        label={t('pt.docDate')}
        value={date ?? today}
        max={today}
        onChange={(day) => useUpload.setState({ date: day })}
      />
      <View style={[styles.section, styles.sources]}>
        <AppText variant="label">{t('upload.how')}</AppText>
        <AppCard padded={false} style={styles.card}>
          <SourceRow
            main
            icon={Camera}
            title={t('upload.scan')}
            hint={t('upload.scanHint')}
            onPress={() => router.push('/scan')}
          />
          <SourceRow
            icon={ImageIcon}
            title={t('upload.photos')}
            hint={t('upload.photosHint')}
            onPress={() => addDocument(pickPhoto)}
          />
          <SourceRow
            icon={FileText}
            title={t('upload.pdf')}
            hint={t('upload.pdfHint')}
            onPress={() => addDocument(pickPdf)}
          />
        </AppCard>
        <AppText variant="caption" color={colors.slate} style={styles.limit}>
          {t('pt.pickHint')}
        </AppText>
      </View>
    </Screen>
  );
}

interface SourceRowProps {
  /** The suggested choice, at the top of the list. */
  main?: boolean;
  icon: LucideIcon;
  title: string;
  hint: string;
  onPress: () => void;
}

function SourceRow({ main, icon, title, hint, onPress }: SourceRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.source, !main && styles.divider, pressed && styles.pressed]}>
      <IconTile icon={icon} tone={main ? 'solid' : 'teal'} size={44} />
      <View style={styles.sourceText}>
        <AppText variant="bodyStrong">{title}</AppText>
        <AppText variant="label" color={colors.slate}>
          {hint}
        </AppText>
      </View>
      <ChevronRight size={16} color={colors.slate} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  intro: { marginTop: -spacing.md },
  section: { gap: spacing.sm },
  types: { flexDirection: 'row', gap: spacing.sm },
  type: {
    flex: 1,
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
  },
  selected: { borderColor: colors.teal, backgroundColor: colors.frost },
  typeText: { textAlign: 'center' },
  sources: { marginTop: spacing.md },
  card: { overflow: 'hidden' },
  source: {
    minHeight: 72,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: 14,
    paddingVertical: spacing.sm,
  },
  divider: { borderTopWidth: 1, borderTopColor: colors.hairline },
  pressed: { backgroundColor: 'rgba(15,118,110,0.08)' },
  sourceText: { flex: 1, gap: 2 },
  limit: { textAlign: 'center' },
});
