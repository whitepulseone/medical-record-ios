import { StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { ListGroup, OptionRow } from '@/components/list-group';
import { SubPage } from '@/components/sub-page';
import { LANGS } from '@/i18n';
import { useSettings, useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

export default function LanguageScreen() {
  const { t, lang } = useT();
  const setLang = useSettings((s) => s.setLang);
  return (
    <SubPage aboveTabBar>
      <View style={styles.section}>
        <ListGroup>
          {LANGS.map(({ code, label, english }) => (
            <OptionRow
              key={code}
              role="radio"
              title={label}
              titleLang={code}
              subtitle={english}
              selected={code === lang}
              onPress={() => setLang(code)}
            />
          ))}
        </ListGroup>
        <AppText variant="label" color={colors.slate} style={styles.note}>
          {t('prof.langNote')}
        </AppText>
      </View>
    </SubPage>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.sm },
  note: { paddingHorizontal: spacing.lg },
});
