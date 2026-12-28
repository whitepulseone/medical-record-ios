import { useQuery } from '@tanstack/react-query';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ListGroup, OptionRow } from '@/components/list-group';
import { ErrorState, LoadingState } from '@/components/message-state';
import { SubPage } from '@/components/sub-page';
import { repository } from '@/data/repository';
import type { Entry } from '@/data/types';
import { useNewShare } from '@/state/new-share';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { entryTitle } from '@/utils/entries';

const isOwn = (record: Entry) => record.status === 'patientUpload';

export default function ChooseRecordsScreen() {
  const { t, date } = useT();
  const { isPackage, recordIds, setRecordIds } = useNewShare();
  const records = useQuery({ queryKey: ['shareable-records'], queryFn: repository.getShareableRecords });

  const chosen = recordIds ?? [];
  const toggle = (id: string) =>
    setRecordIds(chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id]);

  return (
    <SubPage>
      {isPackage ? null : (
        <ListGroup>
          <OptionRow
            role="checkbox"
            title={t('share.allReleased')}
            selected={recordIds === null}
            onPress={() => setRecordIds(recordIds === null ? [] : null)}
          />
        </ListGroup>
      )}
      <View style={styles.section}>
        <AppText variant="label" accessibilityRole="header">
          {t('share.chooseRecords')}
        </AppText>
        {records.isPending ? <LoadingState /> : null}
        {records.isError ? <ErrorState error={records.error} onRetry={() => records.refetch()} /> : null}
        {records.data?.length === 0 ? <AppText color={colors.slate}>{t('share.noReleased')}</AppText> : null}
        {records.data?.length ? (
          <ListGroup>
            {records.data.map((record) => (
              <OptionRow
                key={record.id}
                role="checkbox"
                title={entryTitle(record, t)}
                titleLang={record.documentKind ? undefined : 'en'}
                subtitle={[
                  record.clinicalDate ? date(record.clinicalDate) : t('record.noDate'),
                  isOwn(record) ? t('share.ownTag') : null,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                selected={chosen.includes(record.id)}
                onPress={() => toggle(record.id)}
              />
            ))}
          </ListGroup>
        ) : null}
        {records.data?.some((record) => isOwn(record) && chosen.includes(record.id)) ? (
          <AppText variant="label" color={colors.slate}>
            {t('share.ownNote')}
          </AppText>
        ) : null}
      </View>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
});
