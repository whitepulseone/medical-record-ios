import { router } from 'expo-router';
import { Camera, ChevronRight, FileText, Files, Image as ImageIcon, type LucideIcon } from 'lucide-react-native';
import { ActivityIndicator, Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { DateField } from '@/components/date-field';
import { IconTile } from '@/components/icon-tile';
import { ListGroup, OptionRow } from '@/components/list-group';
import { Screen } from '@/components/screen';
import { quickKinds } from '@/data/document-kinds';
import { useT } from '@/state/settings';
import { useUpload } from '@/state/upload';
import { colors, radius, spacing } from '@/theme';
import { toDay } from '@/utils/dates';
import { pickPdf, pickPhoto } from '@/utils/document-files';

import { useAddDocument } from './use-add-document';

export function ChooseSource() {
  const { t } = useT();
  const { type, date, dateUnknown, preparing } = useUpload();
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
          {quickKinds.map((option) => {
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
                  {t(`doc.${option}`)}
                </AppText>
              </Pressable>
            );
          })}
        </View>
        <OtherKind />
      </View>
      <View style={styles.section}>
        {dateUnknown ? null : (
          <DateField
            label={t('pt.docDate')}
            value={date ?? today}
            max={today}
            onChange={(day) => useUpload.setState({ date: day })}
          />
        )}
        <ListGroup>
          <OptionRow
            role="checkbox"
            title={t('pt.dateUnknown')}
            selected={dateUnknown}
            onPress={() => useUpload.setState({ dateUnknown: !dateUnknown })}
          />
        </ListGroup>
      </View>
      <View style={[styles.section, styles.sources]}>
        <AppText variant="label">{t('upload.how')}</AppText>
        <AppCard padded={false} style={styles.card}>
          <SourceRow
            main
            icon={Camera}
            title={t('upload.scan')}
            hint={t('upload.scanHint')}
            onPress={() => router.push('/scan')}
            disabled={preparing}
          />
          <SourceRow
            icon={ImageIcon}
            title={t('upload.photos')}
            hint={t('upload.photosHint')}
            onPress={() => addDocument(pickPhoto)}
            disabled={preparing}
          />
          <SourceRow
            icon={FileText}
            title={t('upload.pdf')}
            hint={t('upload.pdfHint')}
            onPress={() => addDocument(pickPdf)}
            disabled={preparing}
          />
          <SourceRow
            icon={Files}
            title={t('bulk.pickMany')}
            hint={t('bulk.pickManyHint')}
            onPress={() => router.push('/upload-many')}
            disabled={preparing}
          />
        </AppCard>
        {preparing ? (
          <View accessibilityLiveRegion="polite" style={styles.preparing}>
            <ActivityIndicator color={colors.teal} />
            <AppText variant="label" color={colors.slate}>
              {t('upload.preparing')}
            </AppText>
          </View>
        ) : (
          <AppText variant="caption" color={colors.slate} style={styles.limit}>
            {t('pt.pickHint')}
          </AppText>
        )}
      </View>
    </Screen>
  );
}

/** Opens the list of every other kind. Shows the one chosen from it. */
function OtherKind() {
  const { t } = useT();
  const type = useUpload((s) => s.type);
  const chosen = !quickKinds.includes(type);
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ selected: chosen }}
      onPress={() => router.push('/document-type')}
      style={({ pressed }) => [styles.other, chosen && styles.selected, pressed && styles.pressed]}>
      <IconTile icon={Files} tone={chosen ? 'teal' : 'neutral'} size={36} />
      <View style={styles.sourceText}>
        <AppText variant={chosen ? 'bodyStrong' : 'body'} color={chosen ? colors.tealDark : colors.ink}>
          {chosen ? t(`doc.${type}`) : t('dt.more')}
        </AppText>
        <AppText variant="label" color={colors.slate}>
          {chosen ? t('dt.more') : t('dt.moreHint')}
        </AppText>
      </View>
      <ChevronRight size={16} color={colors.slate} />
    </Pressable>
  );
}

interface SourceRowProps {
  /** The suggested choice, at the top of the list. */
  main?: boolean;
  icon: LucideIcon;
  title: string;
  hint: string;
  onPress: () => void;
  disabled?: boolean;
}

function SourceRow({ main, icon, title, hint, onPress, disabled }: SourceRowProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.source, !main && styles.divider, pressed && styles.pressed, disabled && styles.disabled]}>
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
  other: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.control,
    borderWidth: 1.5,
    borderColor: colors.cardBorder,
    backgroundColor: colors.card,
  },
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
  preparing: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.sm },
  disabled: { opacity: 0.45 },
});
