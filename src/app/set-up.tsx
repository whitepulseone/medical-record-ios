import { openBrowserAsync } from 'expo-web-browser';
import { FileText, ShieldCheck } from 'lucide-react-native';
import { useState, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { LanguageSwitch } from '@/components/language-switch';
import { ListGroup, NavRow, OptionRow } from '@/components/list-group';
import { ErrorState, LoadingState } from '@/components/message-state';
import { OfflineBanner } from '@/components/offline-banner';
import { TextField } from '@/components/text-field';
import { links } from '@/data/links';
import { repository } from '@/data/repository';
import type { Account } from '@/data/types';
import { useAccount, useAccountStep } from '@/data/use-account';
import { signOut } from '@/state/session';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { toDay } from '@/utils/dates';

/** Comes before the app itself: the terms, then the patient profile. `_layout.tsx` moves on when both are done. */
export default function SetUpScreen() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const account = useAccount();

  const content = () => {
    if (account.data) return account.data.termsAccepted ? <Profile account={account.data} /> : <Terms account={account.data} />;
    if (account.isError) return <ErrorState error={account.error} onRetry={() => account.refetch()} />;
    return <LoadingState rows={1} />;
  };

  return (
    <View style={styles.page}>
      <Backdrop />
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + spacing.sm, paddingBottom: insets.bottom + spacing.lg },
        ]}>
        <View style={styles.toolbar}>
          <LanguageSwitch />
        </View>
        <OfflineBanner />
        {content()}
        <Button variant="quietRed" label={t('common.signOut')} onPress={signOut} />
      </ScrollView>
    </View>
  );
}

function Terms({ account }: { account: Account }) {
  const { t } = useT();
  const accept = useAccountStep(repository.acceptTerms);
  return (
    <Step title={t('setup.termsTitle')} text={t('setup.termsDesc')} failed={accept.isError ? t('common.error') : null}>
      <ListGroup>
        <NavRow icon={FileText} label={t('legal.terms')} onPress={() => openBrowserAsync(links.terms)} />
        <NavRow icon={ShieldCheck} label={t('legal.privacy')} onPress={() => openBrowserAsync(links.privacy)} />
      </ListGroup>
      <Button
        label={t('setup.accept')}
        onPress={() => accept.mutate(account.termsVersion)}
        loading={accept.isPending}
      />
    </Step>
  );
}

function Profile({ account }: { account: Account }) {
  const { t } = useT();
  const [hasCode, setHasCode] = useState(false);
  return (
    <>
      {hasCode ? <ClinicCode /> : <NewProfile name={account.name} />}
      <Button
        variant="secondary"
        label={t(hasCode ? 'setup.noCode' : 'setup.haveCode')}
        onPress={() => setHasCode(!hasCode)}
      />
    </>
  );
}

/** The latest birthday of someone who is 18 today. */
function adultBirthday() {
  const day = new Date();
  day.setFullYear(day.getFullYear() - 18);
  return toDay(day);
}

function NewProfile({ name: accountName }: { name: string }) {
  const { t } = useT();
  const [name, setName] = useState(accountName);
  const [dob, setDob] = useState<string | null>(null);
  const [dobUnknown, setDobUnknown] = useState(false);
  const [phone, setPhone] = useState('');
  const create = useAccountStep(repository.createPatient);
  return (
    <Step
      title={t('setup.profileTitle')}
      text={t('setup.profileDesc')}
      failed={create.isError ? t('common.error') : null}>
      <TextField label={t('setup.name')} value={name} onChangeText={setName} maxLength={200} autoComplete="name" />
      {dobUnknown ? null : <DateField label={t('pt.dob')} value={dob} onChange={setDob} max={adultBirthday()} />}
      <ListGroup>
        <OptionRow
          role="checkbox"
          title={t('setup.dobUnknown')}
          subtitle={t('setup.dobUnknownDesc')}
          selected={dobUnknown}
          onPress={() => setDobUnknown(!dobUnknown)}
        />
      </ListGroup>
      <TextField
        label={t('setup.phone')}
        value={phone}
        onChangeText={setPhone}
        maxLength={30}
        keyboardType="phone-pad"
        autoComplete="tel"
      />
      <Button
        label={t('setup.create')}
        onPress={() => create.mutate({ name: name.trim(), dob: dobUnknown ? null : dob, phone: phone.trim() })}
        loading={create.isPending}
        disabled={!name.trim() || (!dob && !dobUnknown)}
      />
    </Step>
  );
}

function ClinicCode() {
  const { t } = useT();
  const [code, setCode] = useState('');
  const claim = useAccountStep(repository.claimPatient);
  return (
    <Step title={t('setup.codeTitle')} text={t('setup.codeDesc')} failed={claim.isError ? t('setup.codeFailed') : null}>
      <TextField
        label={t('setup.code')}
        value={code}
        onChangeText={setCode}
        maxLength={16}
        autoCapitalize="characters"
        autoCorrect={false}
      />
      <Button
        label={t('setup.link')}
        onPress={() => claim.mutate(code.trim())}
        loading={claim.isPending}
        disabled={!code.trim()}
      />
    </Step>
  );
}

interface StepProps {
  title: string;
  text: string;
  failed: string | null;
  children: ReactNode;
}

function Step({ title, text, failed, children }: StepProps) {
  return (
    <View style={styles.step}>
      <View style={styles.intro}>
        <AppText variant="largeTitle" accessibilityRole="header">
          {title}
        </AppText>
        <AppText color={colors.slate}>{text}</AppText>
      </View>
      {children}
      {failed ? (
        <AppText variant="label" color={colors.dangerText} accessibilityRole="alert">
          {failed}
        </AppText>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { flexGrow: 1, gap: spacing.lg, paddingHorizontal: 20 },
  toolbar: { minHeight: 44, flexDirection: 'row', alignItems: 'center', justifyContent: 'flex-end' },
  step: { gap: spacing.lg },
  intro: { gap: spacing.sm },
});
