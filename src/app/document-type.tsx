import { router, Stack } from 'expo-router';
import { X } from 'lucide-react-native';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import { AppText } from '@/components/app-text';
import { ListGroup, OptionRow } from '@/components/list-group';
import { SearchField } from '@/components/search-field';
import { SubPage } from '@/components/sub-page';
import { documentGroups, kindsIn, type DocumentKind } from '@/data/document-kinds';
import { translate } from '@/i18n';
import { useT } from '@/state/settings';
import { useUpload } from '@/state/upload';
import { colors } from '@/theme';
import { stackHeader } from '@/theme/stack-header';

/** Every kind of document besides a prescription or lab report, grouped and searchable, as on the website. */
export default function DocumentTypeScreen() {
  const { t, lang } = useT();
  const type = useUpload((s) => s.type);
  const [query, setQuery] = useState('');

  // Also matches the English words, so "MRI" or "discharge" find their kind in any language.
  const words = query.trim().toLowerCase();
  const matches = (kind: DocumentKind) =>
    !words ||
    [t(`doc.${kind}`), t(`doc.${kind}.hint`), translate('en', `doc.${kind}`), translate('en', `doc.${kind}.hint`)]
      .join(' ')
      .toLowerCase()
      .includes(words);
  const groups = documentGroups
    .map((group) => ({ group, kinds: kindsIn(group).filter(matches) }))
    .filter(({ kinds }) => kinds.length > 0);

  const choose = (kind: DocumentKind) => {
    useUpload.setState({ type: kind });
    router.back();
  };

  return (
    <>
      <Stack.Screen options={{ ...stackHeader(lang, colors.frost), title: t('dt.more'), headerLeft: () => <CloseButton /> }} />
      <SubPage>
        <SearchField value={query} onChangeText={setQuery} placeholder={t('dt.search')} />
        {groups.length === 0 ? <AppText color={colors.slate}>{t('dt.none')}</AppText> : null}
        {groups.map(({ group, kinds }) => (
          <ListGroup key={group} title={t(`docgroup.${group}`)}>
            {kinds.map((kind) => (
              <OptionRow
                key={kind}
                role="radio"
                title={t(`doc.${kind}`)}
                subtitle={t(`doc.${kind}.hint`)}
                selected={kind === type}
                onPress={() => choose(kind)}
              />
            ))}
          </ListGroup>
        ))}
      </SubPage>
    </>
  );
}

// Rendered as its own component: set from this screen, the header only gets it after the first render.
function CloseButton() {
  const { t } = useT();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={t('common.cancel')}
      onPress={() => router.back()}
      style={styles.close}>
      <X size={24} color={colors.teal} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
