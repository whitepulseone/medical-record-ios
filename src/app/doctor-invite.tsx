import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import { KeyRound } from 'lucide-react-native';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { IconTile } from '@/components/icon-tile';
import { ListGroup, OptionRow } from '@/components/list-group';
import { ErrorState, LoadingState } from '@/components/message-state';
import { ModalClose } from '@/components/modal-close';
import { doctorInvitesKey } from '@/components/sharing/doctor-section';
import { SubPage } from '@/components/sub-page';
import { TextField } from '@/components/text-field';
import { repository } from '@/data/repository';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { stackHeader } from '@/theme/stack-header';
import { entryTitle } from '@/utils/entries';

const looksLikeEmail = (text: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text);

/** Invites a doctor by email to review chosen records. The one-time code is shown once, afterwards. */
export default function DoctorInviteScreen() {
  const { t, lang, date } = useT();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [chosen, setChosen] = useState<string[]>([]);
  const records = useQuery({ queryKey: ['shareable-records'], queryFn: repository.getShareableRecords });
  const invite = useMutation({
    mutationFn: repository.inviteDoctor,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: doctorInvitesKey }),
  });
  const toggle = (id: string) => setChosen(chosen.includes(id) ? chosen.filter((other) => other !== id) : [...chosen, id]);

  if (invite.data) {
    return (
      <>
        <Stack.Screen options={{ ...stackHeader(lang, colors.frost), title: t('share.outside'), headerLeft: () => null }} />
        <SubPage>
          <AppCard style={styles.code}>
            <IconTile icon={KeyRound} tone="solid" size={56} />
            <AppText variant="label" color={colors.slate}>
              {t('share.codeFor', { name })}
            </AppText>
            <AppText variant="largeTitle" lang="en" selectable style={styles.digits}>
              {invite.data}
            </AppText>
            <AppText color={colors.slate} style={styles.centred}>
              {t('share.codeOnce')}
            </AppText>
          </AppCard>
          <Button label={t('bulk.done')} onPress={() => router.back()} />
        </SubPage>
      </>
    );
  }

  return (
    <>
      <Stack.Screen options={{ ...stackHeader(lang, colors.frost), title: t('share.outside'), headerLeft: () => <ModalClose /> }} />
      <SubPage>
        <AppText color={colors.slate}>{t('share.outsideDesc')}</AppText>
        <TextField label={t('share.doctorName')} value={name} onChangeText={setName} autoComplete="name" maxLength={200} />
        <TextField
          label={t('share.email')}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
        />
        <View style={styles.section}>
          <AppText variant="label" accessibilityRole="header">
            {t('share.chooseRecords')}
          </AppText>
          {records.isPending ? <LoadingState rows={2} /> : null}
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
                  subtitle={record.clinicalDate ? date(record.clinicalDate) : t('record.noDate')}
                  selected={chosen.includes(record.id)}
                  onPress={() => toggle(record.id)}
                />
              ))}
            </ListGroup>
          ) : null}
        </View>
        <View style={styles.footer}>
          {invite.isError ? (
            <AppText variant="label" color={colors.dangerText} accessibilityRole="alert">
              {t('common.error')}
            </AppText>
          ) : null}
          <Button
            label={t('share.inviteDoctor')}
            onPress={() => invite.mutate({ name: name.trim(), email: email.trim(), recordIds: chosen })}
            loading={invite.isPending}
            disabled={!name.trim() || !looksLikeEmail(email.trim()) || chosen.length === 0}
          />
        </View>
      </SubPage>
    </>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  footer: { marginTop: 'auto', gap: spacing.md },
  code: { alignItems: 'center', gap: spacing.md },
  digits: { letterSpacing: 6 },
  centred: { textAlign: 'center' },
});
