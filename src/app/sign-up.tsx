import { router } from 'expo-router';
import { CircleAlert, MailCheck } from 'lucide-react-native';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { AppText } from '@/components/app-text';
import { AuthPage } from '@/components/auth-page';
import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import { TextField } from '@/components/text-field';
import { TextLink } from '@/components/text-link';
import { useT } from '@/state/settings';
import { useSignUp } from '@/state/use-sign-up';
import { colors, spacing } from '@/theme';

/** A new patient account, made in Keycloak like the web app's. The terms and the patient profile come next (`set-up.tsx`). */
export default function SignUpScreen() {
  const { t } = useT();
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const lastNameField = useRef<TextInputInstance>(null);
  const emailField = useRef<TextInputInstance>(null);
  const usernameField = useRef<TextInputInstance>(null);
  const passwordField = useRef<TextInputInstance>(null);
  const confirmField = useRef<TextInputInstance>(null);
  const { start, busy, fieldErrors, message } = useSignUp();
  const error = (field: keyof typeof fieldErrors) => {
    const key = fieldErrors[field];
    return key ? t(key) : undefined;
  };
  const submit = () =>
    start(
      {
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        email: email.trim(),
        username: username.trim(),
        password,
      },
      confirm,
    );

  return (
    <AuthPage title={t('auth.signUp')} intro={t('signUp.desc')}>
      <View style={styles.form}>
        <View style={styles.row}>
          <View style={styles.half}>
            <TextField
              label={t('signUp.firstName')}
              value={firstName}
              onChangeText={setFirstName}
              maxLength={100}
              autoComplete="given-name"
              textContentType="givenName"
              error={error('firstName')}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => lastNameField.current?.focus()}
            />
          </View>
          <View style={styles.half}>
            <TextField
              ref={lastNameField}
              label={t('signUp.lastName')}
              value={lastName}
              onChangeText={setLastName}
              maxLength={100}
              autoComplete="family-name"
              textContentType="familyName"
              error={error('lastName')}
              returnKeyType="next"
              submitBehavior="submit"
              onSubmitEditing={() => emailField.current?.focus()}
            />
          </View>
        </View>
        <TextField
          ref={emailField}
          label={t('signUp.email')}
          value={email}
          onChangeText={setEmail}
          maxLength={254}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
          textContentType="emailAddress"
          error={error('email')}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => usernameField.current?.focus()}
        />
        <TextField
          ref={usernameField}
          label={t('signUp.username')}
          value={username}
          onChangeText={setUsername}
          maxLength={100}
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="username-new"
          textContentType="username"
          error={error('username')}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordField.current?.focus()}
        />
        <TextField
          ref={passwordField}
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          password
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          hint={t('signUp.passwordHint')}
          error={error('password')}
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => confirmField.current?.focus()}
        />
        <TextField
          ref={confirmField}
          label={t('signUp.confirm')}
          value={confirm}
          onChangeText={setConfirm}
          password
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="new-password"
          textContentType="newPassword"
          returnKeyType="go"
          onSubmitEditing={submit}
          error={error('confirm')}
        />
        {message === 'signUp.verifyEmail' ? (
          <View accessibilityRole="alert">
            <Notice icon={MailCheck} status="signed">
              {t(message)}
            </Notice>
          </View>
        ) : message ? (
          <View accessibilityRole="alert">
            <Notice icon={CircleAlert} status="revoked">
              {t(message)}
            </Notice>
          </View>
        ) : null}
        <Button label={t('auth.signUp')} onPress={submit} loading={busy} />
      </View>
      <View style={styles.switch}>
        <AppText color={colors.slate}>{t('auth.haveAccount')}</AppText>
        <TextLink label={t('auth.signIn')} onPress={() => (router.canGoBack() ? router.back() : router.replace('/sign-in'))} />
      </View>
    </AuthPage>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  row: { flexDirection: 'row', gap: spacing.md },
  half: { flex: 1 },
  switch: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', columnGap: 6 },
});
