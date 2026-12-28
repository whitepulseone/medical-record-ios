import { useMutation, useQueryClient } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ListGroup, OptionRow } from '@/components/list-group';
import { ModalClose } from '@/components/modal-close';
import { familyKey } from '@/components/sharing/family-section';
import { SubPage } from '@/components/sub-page';
import { TextField } from '@/components/text-field';
import { ApiError } from '@/data/errors';
import { repository } from '@/data/repository';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, spacing } from '@/theme';
import { stackHeader } from '@/theme/stack-header';

const looksLikeEmail = (text: string) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(text);

/** Invites a trusted adult by email. They accept with their own Medifo account. */
export default function FamilyInviteScreen() {
  const { t, lang } = useT();
  const queryClient = useQueryClient();
  const [email, setEmail] = useState('');
  const [canUpload, setCanUpload] = useState(false);
  const invite = useMutation({
    mutationFn: repository.inviteFamily,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: familyKey });
      router.back();
      showToast(t('share.familyInvited'));
    },
  });
  // The server refuses until a clinic has checked who the patient is.
  const refused = invite.error instanceof ApiError && invite.error.status === 403;
  return (
    <>
      <Stack.Screen options={{ ...stackHeader(lang, colors.frost), title: t('share.family'), headerLeft: () => <ModalClose /> }} />
      <SubPage>
        <AppText color={colors.slate}>{t('share.familyDesc')}</AppText>
        <TextField
          label={t('share.email')}
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          autoComplete="email"
        />
        <ListGroup>
          <OptionRow role="checkbox" title={t('share.canUpload')} selected={canUpload} onPress={() => setCanUpload(!canUpload)} />
        </ListGroup>
        <View style={styles.footer}>
          {invite.isError ? (
            <AppText variant="label" color={colors.dangerText} accessibilityRole="alert">
              {t(refused ? 'share.needVerified' : 'common.error')}
            </AppText>
          ) : null}
          <Button
            label={t('share.invite')}
            onPress={() => invite.mutate({ email: email.trim(), canUpload })}
            loading={invite.isPending}
            disabled={!looksLikeEmail(email.trim())}
          />
        </View>
      </SubPage>
    </>
  );
}

const styles = StyleSheet.create({
  footer: { marginTop: 'auto', gap: spacing.md },
});
