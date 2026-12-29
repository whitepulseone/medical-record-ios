import { useRef, useState } from 'react';
import { StyleSheet, View, type TextInputInstance } from 'react-native';

import { useT } from '@/state/settings';
import { useSignIn } from '@/state/use-sign-in';
import { spacing } from '@/theme';

import { Button } from './button';
import { TextField } from './text-field';

/** Username and password, checked by Keycloak. Used on Welcome and after the session ends. */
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
      <TextField
        ref={passwordField}
        label={t('auth.password')}
        value={password}
        onChangeText={setPassword}
        secureTextEntry
        autoCapitalize="none"
        autoCorrect={false}
        autoComplete="current-password"
        textContentType="password"
        returnKeyType="go"
        onSubmitEditing={submit}
        error={error ? t(error) : undefined}
      />
      <Button label={t('auth.signIn')} onPress={submit} loading={busy} disabled={!username.trim() || !password} />
    </View>
  );
}

const styles = StyleSheet.create({
  form: { gap: spacing.md },
});
