import { Text, type TextProps } from 'react-native';

import type { Lang } from '@/i18n';
import { useSettings } from '@/state/settings';
import { colors, type TextVariant } from '@/theme';
import { textStyle } from '@/theme/fonts';

interface Props extends TextProps {
  variant?: TextVariant;
  color?: string;
  /** Set only when the text is not in the app's current language, such as a language's own name. */
  lang?: Lang;
}

export function AppText({ variant = 'body', color = colors.ink, lang, style, ...props }: Props) {
  const appLang = useSettings((s) => s.lang);
  return <Text {...props} style={[textStyle(variant, lang ?? appLang), { color }, style]} />;
}
