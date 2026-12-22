import { useQuery } from '@tanstack/react-query';
import { router } from 'expo-router';
import { openBrowserAsync } from 'expo-web-browser';
import { Download, FileText, Languages, PencilLine, ShieldCheck } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Avatar } from '@/components/avatar';
import { Button } from '@/components/button';
import { InfoRow, ListGroup, NavRow } from '@/components/list-group';
import { ErrorState, LoadingState } from '@/components/message-state';
import { Screen } from '@/components/screen';
import { links } from '@/data/links';
import { repository } from '@/data/repository';
import type { Patient } from '@/data/types';
import { LANGS } from '@/i18n';
import { signOut } from '@/state/session';
import { useT } from '@/state/settings';
import { colors } from '@/theme';
import { ageInYears } from '@/utils/age';
import { confirmDestructive } from '@/utils/dialogs';

export default function ProfileScreen() {
  const { t, lang } = useT();
  const patient = useQuery({ queryKey: ['patient'], queryFn: repository.getPatient });

  const askToSignOut = () =>
    confirmDestructive({
      title: t('prof.signOutTitle'),
      message: t('prof.signOutDesc'),
      cancel: t('common.cancel'),
      confirm: t('common.signOut'),
      sheet: true,
      onConfirm: signOut,
    });

  return (
    <Screen title={t('nav.profile')} languageSwitch={false}>
      <View style={styles.groups}>
        {patient.isPending ? <LoadingState rows={1} /> : null}
        {patient.isError ? <ErrorState error={patient.error} onRetry={() => patient.refetch()} /> : null}
        {patient.data ? <PatientDetails patient={patient.data} /> : null}
        <ListGroup title={t('prof.yourRecords')}>
          <NavRow icon={Download} label={t('pt.export')} onPress={() => router.push('/profile/export')} />
          <NavRow icon={PencilLine} label={t('pt.correction')} onPress={() => router.push('/profile/correction')} />
        </ListGroup>
        <ListGroup title={t('prof.settings')}>
          <NavRow
            icon={Languages}
            label={t('common.language')}
            value={LANGS.find(({ code }) => code === lang)?.label}
            onPress={() => router.push('/profile/language')}
          />
          <NavRow icon={ShieldCheck} label={t('legal.privacy')} onPress={() => openBrowserAsync(links.privacy)} />
          <NavRow icon={FileText} label={t('legal.terms')} onPress={() => openBrowserAsync(links.terms)} />
        </ListGroup>
        <Button variant="quietRed" label={t('common.signOut')} onPress={askToSignOut} />
        {__DEV__ ? (
          <Button variant="secondary" label="Component gallery" onPress={() => router.push('/gallery')} />
        ) : null}
      </View>
    </Screen>
  );
}

function PatientDetails({ patient }: { patient: Patient }) {
  const { t, date } = useT();
  return (
    <>
      <View accessible style={styles.person}>
        <Avatar name={patient.name} size={56} />
        <View style={styles.name}>
          <AppText variant="title" lang="en">
            {patient.name}
          </AppText>
          <AppText color={colors.slate}>{t('common.age', { n: ageInYears(patient.dob) })}</AppText>
        </View>
      </View>
      <ListGroup>
        <InfoRow label={t('pt.patientId')} value={patient.id} />
        <InfoRow label={t('pt.dob')} value={date(patient.dob)} />
        <InfoRow label={t('pt.phone')} value={patient.phone} />
      </ListGroup>
    </>
  );
}

const styles = StyleSheet.create({
  groups: { gap: 20 },
  person: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  name: { flex: 1 },
});
