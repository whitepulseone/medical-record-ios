import { router } from 'expo-router';
import { Share2 } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ListGroup, NavRow } from '@/components/list-group';
import { SegmentedControl } from '@/components/segmented-control';
import { SubPage } from '@/components/sub-page';
import { TextField } from '@/components/text-field';
import { useCreatePackage, useCreateShare } from '@/data/use-sharing';
import { useNewShare } from '@/state/new-share';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';

const DAY_MS = 24 * 60 * 60 * 1000;

export default function NewShareScreen() {
  const { t, date } = useT();
  const { isPackage, clinic, recordIds, packageKeyFor } = useNewShare();
  const [days, setDays] = useState(7);
  const [purpose, setPurpose] = useState(() => t('pt.purposeDefault'));
  const [openedAt] = useState(() => Date.now());
  const [concern, setConcern] = useState('');
  const share = useCreateShare();
  const sendPackage = useCreatePackage();
  const create = isPackage ? sendPackage : share;

  const nothingChosen = recordIds?.length === 0;
  const records = !recordIds
    ? t('share.allReleased')
    : nothingChosen
      ? t('share.chooseRecords')
      : t('share.selected', { n: recordIds.length });

  const done = (message: string) => () => {
    router.back();
    showToast(message);
  };
  const submit = () =>
    isPackage
      ? sendPackage.mutate(
          {
            clinicId: clinic.id,
            recordIds: recordIds ?? [],
            concern: concern.trim(),
            idempotencyKey: packageKeyFor(JSON.stringify([clinic.id, [...(recordIds ?? [])].sort(), concern.trim()])),
          },
          { onSuccess: done(t('share.packageSent', { clinic: clinic.name })) },
        )
      : share.mutate(
          { clinicId: clinic.id, days, purpose: purpose.trim() || t('pt.purposeDefault'), recordIds },
          { onSuccess: done(t('pt.shared', { clinic: clinic.name })) },
        );

  return (
    <SubPage>
      <AppText color={colors.slate}>{t(isPackage ? 'share.packageDesc' : 'pt.shareDesc')}</AppText>
      <ListGroup>
        <NavRow label={t('pt.clinic')} value={clinic.name} onPress={() => router.push('/new-share/clinic')} />
        <NavRow
          label={t('share.recordsLabel')}
          value={records}
          onPress={() => router.push('/new-share/records')}
        />
      </ListGroup>
      {isPackage ? (
        <TextField
          label={t('share.concern')}
          value={concern}
          onChangeText={setConcern}
          multiline
          maxLength={2000}
        />
      ) : (
        <>
          <View style={styles.duration}>
            <AppText variant="label">{t('pt.duration')}</AppText>
            <SegmentedControl
              label={t('pt.duration')}
              value={days}
              onChange={setDays}
              options={[1, 7, 30].map((n) => ({
                value: n,
                label: n === 1 ? t('pt.oneDay') : t('pt.days', { n }),
              }))}
            />
            <AppText variant="label" color={colors.slate}>
              {t('share.endsOn', { date: date(new Date(openedAt + days * DAY_MS).toISOString()) })}
            </AppText>
          </View>
          <TextField label={t('pt.purpose')} value={purpose} onChangeText={setPurpose} returnKeyType="done" />
        </>
      )}
      <View style={styles.footer}>
        <AppText variant="label" color={colors.slate} style={styles.centred}>
          {t('pt.revokeNote')}
        </AppText>
        {create.isError ? (
          <AppText variant="label" color={colors.dangerText} accessibilityRole="alert" style={styles.centred}>
            {t('common.error')}
          </AppText>
        ) : null}
        <Button
          label={t(isPackage ? 'share.sendPackage' : 'pt.shareBtn')}
          icon={Share2}
          onPress={submit}
          loading={create.isPending}
          disabled={nothingChosen || (isPackage && (!recordIds || !concern.trim()))}
        />
      </View>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  duration: { gap: spacing.sm },
  footer: { marginTop: 'auto', gap: spacing.md },
  centred: { textAlign: 'center' },
});
