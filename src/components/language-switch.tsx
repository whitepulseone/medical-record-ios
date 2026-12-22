import { Pressable, StyleSheet, View } from 'react-native';

import { LANGS } from '@/i18n';
import { useSettings, useT } from '@/state/settings';
import { colors, radius } from '@/theme';

import { AppText } from './app-text';

export function LanguageSwitch() {
  const { lang, t } = useT();
  const setLang = useSettings((s) => s.setLang);
  return (
    <View accessibilityLabel={t('common.language')} style={styles.group}>
      {LANGS.map(({ code, label, short }) => {
        const selected = code === lang;
        return (
          <Pressable
            key={code}
            accessibilityRole="button"
            accessibilityLabel={label}
            accessibilityState={{ selected }}
            hitSlop={{ top: 6, bottom: 6 }}
            onPress={() => setLang(code)}
            style={[styles.button, selected && styles.selected]}>
            <AppText variant="label" lang={code} color={selected ? colors.white : colors.ink}>
              {short}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  group: {
    flexDirection: 'row',
    padding: 3,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: 'rgba(11,31,42,0.1)',
    backgroundColor: colors.white,
  },
  button: {
    minWidth: 44,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 9,
  },
  selected: { backgroundColor: colors.teal },
});
