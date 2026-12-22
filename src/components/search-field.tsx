import { Search } from 'lucide-react-native';
import { StyleSheet, TextInput, View } from 'react-native';

import { useT } from '@/state/settings';
import { colors, radius } from '@/theme';
import { textStyle } from '@/theme/fonts';

interface Props {
  value: string;
  onChangeText: (text: string) => void;
  placeholder: string;
}

export function SearchField({ value, onChangeText, placeholder }: Props) {
  const { lang } = useT();
  const { fontFamily, fontSize } = textStyle('body', lang);
  return (
    <View style={styles.box}>
      <Search size={18} color={colors.slate} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        accessibilityLabel={placeholder}
        placeholderTextColor={colors.slate}
        selectionColor={colors.teal}
        returnKeyType="search"
        clearButtonMode="while-editing"
        autoCorrect={false}
        style={[styles.input, { fontFamily, fontSize }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    minHeight: 48,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 14,
    borderRadius: radius.control,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.white,
  },
  input: { flex: 1, minHeight: 46, padding: 0, color: colors.ink },
});
