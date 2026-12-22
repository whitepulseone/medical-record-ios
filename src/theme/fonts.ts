import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { NotoSansSinhala_400Regular } from '@expo-google-fonts/noto-sans-sinhala/400Regular';
import { NotoSansSinhala_500Medium } from '@expo-google-fonts/noto-sans-sinhala/500Medium';
import { NotoSansSinhala_600SemiBold } from '@expo-google-fonts/noto-sans-sinhala/600SemiBold';
import { NotoSansSinhala_700Bold } from '@expo-google-fonts/noto-sans-sinhala/700Bold';
import { NotoSansTamil_400Regular } from '@expo-google-fonts/noto-sans-tamil/400Regular';
import { NotoSansTamil_500Medium } from '@expo-google-fonts/noto-sans-tamil/500Medium';
import { NotoSansTamil_600SemiBold } from '@expo-google-fonts/noto-sans-tamil/600SemiBold';
import { NotoSansTamil_700Bold } from '@expo-google-fonts/noto-sans-tamil/700Bold';
import { PlusJakartaSans_700Bold } from '@expo-google-fonts/plus-jakarta-sans/700Bold';

import type { Lang } from '@/i18n';

import { textVariants, type TextVariant } from '.';

export const fontFiles = {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  NotoSansSinhala_400Regular,
  NotoSansSinhala_500Medium,
  NotoSansSinhala_600SemiBold,
  NotoSansSinhala_700Bold,
  NotoSansTamil_400Regular,
  NotoSansTamil_500Medium,
  NotoSansTamil_600SemiBold,
  NotoSansTamil_700Bold,
  PlusJakartaSans_700Bold,
};

type FontName = keyof typeof fontFiles;

const families: Record<Lang, Record<400 | 500 | 600 | 700, FontName>> = {
  en: {
    400: 'Inter_400Regular',
    500: 'Inter_500Medium',
    600: 'Inter_600SemiBold',
    700: 'PlusJakartaSans_700Bold',
  },
  si: {
    400: 'NotoSansSinhala_400Regular',
    500: 'NotoSansSinhala_500Medium',
    600: 'NotoSansSinhala_600SemiBold',
    700: 'NotoSansSinhala_700Bold',
  },
  ta: {
    400: 'NotoSansTamil_400Regular',
    500: 'NotoSansTamil_500Medium',
    600: 'NotoSansTamil_600SemiBold',
    700: 'NotoSansTamil_700Bold',
  },
};

/** Font settings for a text style. Sinhala and Tamil get 20% more line height, as in the Kit. */
export function textStyle(variant: TextVariant, lang: Lang) {
  const { fontSize, lineHeight, weight } = textVariants[variant];
  return {
    fontFamily: families[lang][weight],
    fontSize,
    lineHeight: lang === 'en' ? lineHeight : Math.round(lineHeight * 1.2),
  };
}
