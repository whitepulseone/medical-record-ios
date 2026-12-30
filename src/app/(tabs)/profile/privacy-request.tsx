import { useMutation } from '@tanstack/react-query';
import { router } from 'expo-router';
import { useState } from 'react';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { ListGroup, OptionRow } from '@/components/list-group';
import { SubPage } from '@/components/sub-page';
import { TextField } from '@/components/text-field';
import { repository } from '@/data/repository';
import type { PrivacyRequestType } from '@/data/types';
import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors } from '@/theme';

/** The same four requests as the website, each with what to write in the details. */
const types: { type: PrivacyRequestType; title: TextKey; desc: TextKey; hint: TextKey }[] = [
  { type: 'correction', title: 'privacy.correction', desc: 'privacy.correctionDesc', hint: 'privacy.correctionHint' },
  { type: 'access', title: 'privacy.access', desc: 'privacy.accessDesc', hint: 'privacy.accessHint' },
  { type: 'restriction', title: 'privacy.restriction', desc: 'privacy.restrictionDesc', hint: 'privacy.restrictionHint' },
  { type: 'deletion', title: 'privacy.deletion', desc: 'privacy.deletionDesc', hint: 'privacy.deletionHint' },
];

/** Asks the privacy team to correct, show, restrict or delete the patient's data. */
export default function PrivacyRequestScreen() {
  const { t } = useT();
  const [type, setType] = useState<PrivacyRequestType>('correction');
  const [details, setDetails] = useState('');
  const send = useMutation({
    mutationFn: () => repository.sendPrivacyRequest(type, details.trim()),
    onSuccess: () => {
      router.back();
      showToast(t('privacy.sent'));
    },
  });
  const chosen = types.find((option) => option.type === type)!;

  return (
    <SubPage aboveTabBar>
      <AppText color={colors.slate}>{t('privacy.desc')}</AppText>
      <ListGroup title={t('privacy.type')}>
        {types.map((option) => (
          <OptionRow
            key={option.type}
            role="radio"
            title={t(option.title)}
            subtitle={t(option.desc)}
            selected={type === option.type}
            onPress={() => setType(option.type)}
          />
        ))}
      </ListGroup>
      <TextField
        label={t('record.details')}
        hint={t(chosen.hint)}
        value={details}
        onChangeText={setDetails}
        maxLength={2000}
        multiline
        error={send.isError ? t('common.error') : undefined}
      />
      <Button label={t('privacy.send')} onPress={() => send.mutate()} loading={send.isPending} disabled={!details.trim()} />
    </SubPage>
  );
}
