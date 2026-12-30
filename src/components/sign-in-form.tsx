import { openBrowserAsync } from 'expo-web-browser';
import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { isLive, resetPasswordUrl } from '@/data/config';
import { useT } from '@/state/settings';
import { useSignIn } from '@/state/use-sign-in';
import { spacing } from '@/theme';

import { Button } from './button';
import { TextField } from './text-field';
import { TextLink } from './text-link';

/**
 * Username or email and password, checked by Keycloak. Used on the sign-in page and after the session ends.
 * The demo account (`src/data/demo.ts`) opens the sample records instead.
 */
export function SignInForm() {
  const { t } = useT();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const passwordField = useRef<TextInputInstance>(null);
  const { start, busy, error } = useSignIn();
  const submit = () => start(username.trim(), password);

  return (
    <View style={styles.form}>
      <TextField
        label={t('auth.username')}
        value={username}
        onChangeText={setUsername}
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="username"
        textContentType="username"
        returnKeyType="next"
        submitBehavior="submit"
        onSubmitEditing={() => passwordField.current?.focus()}
      />
      <View>
        <TextField
          ref={passwordField}
          label={t('auth.password')}
          value={password}
          onChangeText={setPassword}
          password
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="current-password"
          textContentType="password"
          returnKeyType="go"
          onSubmitEditing={submit}
          error={error ? t(error) : undefined}
        />
        {/* Keycloak's own page emails a link to choose a new password. */}
        {isLive ? (
          <TextLink label={t('auth.forgot')} onPress={() => openBrowserAsync(resetPasswordUrl)} style={styles.forgot} />
        ) : null}
      </View>
      <Button label={t('auth.signIn')} onPress={submit} loading={busy} disabled={!username.trim() || !password} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.lg },
  forgot: { alignSelf: 'flex-end' },
});
