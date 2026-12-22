import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { SubPage } from '@/components/sub-page';
import { TextField } from '@/components/text-field';
import { repository } from '@/data/repository';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors } from '@/theme';

export default function CorrectionScreen() {
  const { t } = useT();
  const [details, setDetails] = useState('');
  const send = useMutation({ mutationFn: repository.requestCorrection });

  const submit = () =>
    send.mutate(details.trim(), {
      onSuccess: () => {
        router.back();
        showToast(t('correction.sent'));
      },
    });

  return (
    <SubPage aboveTabBar>
      <AppText color={colors.slate}>{t('correction.desc')}</AppText>
      <TextField
        label={t('record.details')}
        value={details}
        onChangeText={setDetails}
        multiline
        error={send.isError ? t('common.error') : undefined}
      />
      <Button
        label={t('correction.send')}
        onPress={submit}
        loading={send.isPending}
        disabled={!details.trim()}
      />
    </SubPage>
  );
}
