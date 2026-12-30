import { router } from 'expo-router';
import { Clock, PenLine, Share2 } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { MedicineRow } from '@/components/medicine-row';
import { Notice } from '@/components/notice';
import { StatusBadge } from '@/components/status-badge';
import type { Entry } from '@/data/types';
import { useAvailableClinics } from '@/data/use-sharing';
import type { Lang } from '@/i18n';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { entryTitle } from '@/utils/entries';

import { RecordFile } from './record-file';
import { RecordSection } from './record-section';
import { VersionHistory } from './version-history';

export function RecordDetails({ entry }: { entry: Entry }) {
  const { t, date } = useT();
  const { type, status, summary, clinic, author, medicines = [], versions = [] } = entry;
  const title = entryTitle(entry, t);
  const titleLang = entry.documentKind ? undefined : 'en';
  const isPrescription = type === 'prescription';
  const latest = versions.length > 1 ? versions[versions.length - 1] : undefined;
  // With every clinic already shared with, there is nobody to choose.
  const canShare = Boolean(useAvailableClinics().data?.length) && status !== 'pendingReview';

  return (
    <View style={styles.page}>
      <View style={styles.title}>
        {/* Titles and notes are written by the clinic and are not translated. */}
        <AppText variant="display" lang={titleLang} accessibilityRole="header">
          {title}
        </AppText>
        <StatusBadge status={status} />
      </View>

      {status === 'pendingReview' ? (
        <Notice icon={Clock} status="pendingReview">
          {t('record.awaiting')}
        </Notice>
      ) : null}
      {latest ? (
        <>
          <Notice icon={PenLine} status="amended">
            {t('record.amendedNote', { date: date(latest.at), clinic: clinic?.name ?? latest.by })}
          </Notice>
          <VersionHistory versions={versions} />
        </>
      ) : null}

      {/* A prescription's summary only repeats its medicines. */}
      {summary && !isPrescription ? (
        <RecordSection title={t(type === 'visit' ? 'record.doctorNote' : 'record.details')}>
          <AppText lang="en">{summary}</AppText>
        </RecordSection>
      ) : null}

      <AppCard style={styles.facts}>
        <Fact label={t('record.clinicalDate')} value={entry.clinicalDate ? date(entry.clinicalDate) : t('record.noDate')} />
        {clinic ? (
          <Fact label={t(`type.${type}`)} value={title} lang={titleLang} />
        ) : (
          <Fact label={t('pt.docType')} value={entry.documentKind ? title : t(`type.${type}`)} />
        )}
        {author ? (
          <Fact
            label={t(status === 'verified' ? 'record.verifiedByLabel' : 'record.signedBy')}
            value={[author, clinic?.name].filter(Boolean).join('\n')}
            lang="en"
          />
        ) : null}
        {entry.uploadedAt ? <Fact label={t('record.uploadedOn')} value={date(entry.uploadedAt)} /> : null}
        {entry.fileName ? <Fact label={t('record.file')} value={entry.fileName} lang="en" /> : null}
      </AppCard>

      {medicines.length > 0 || isPrescription ? (
        <RecordSection title={t('record.medicines')}>
          {medicines.map((medicine) => (
            <MedicineRow
              key={medicine.id}
              medicine={medicine}
              detail={[medicine.dose, medicine.frequency, medicine.duration].filter(Boolean).join(' · ')}
            />
          ))}
          {medicines.length === 0 ? <AppText color={colors.slate}>{t('record.medicinesLater')}</AppText> : null}
        </RecordSection>
      ) : null}

      {entry.file ? <RecordFile file={entry.file} name={entry.fileName?.replace(/\.[^.]+$/, '') || entry.id} /> : null}

      {canShare ? (
        <Button
          icon={Share2}
          label={t('record.share')}
          onPress={() => router.push({ pathname: '/new-share', params: { recordId: entry.id } })}
        />
      ) : null}
    </View>
  );
}

function Fact({ label, value, lang }: { label: string; value: string; lang?: Lang }) {
  return (
    <View accessible style={styles.fact}>
      <AppText variant="label" color={colors.slate}>
        {label}
      </AppText>
      <AppText variant="label" lang={lang} style={styles.value}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { gap: spacing.md },
  title: { gap: spacing.sm },
  facts: { gap: spacing.md },
  fact: { flexDirection: 'row', gap: spacing.md },
  value: { flex: 1, textAlign: 'right' },
});
