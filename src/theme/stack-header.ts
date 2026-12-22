import type { Lang } from '@/i18n';

import { colors } from '.';
import { textStyle } from './fonts';

/** Header bar settings for pages that open on top of another one. */
export function stackHeader(lang: Lang, background: string) {
  const { fontFamily, fontSize } = textStyle('headline', lang);
  return {
    headerTintColor: colors.teal,
    headerTitleStyle: { color: colors.ink, fontFamily, fontSize },
    headerTitleAlign: 'center',
    headerStyle: { backgroundColor: background },
    headerShadowVisible: false,
    // Only the arrow: the word beside it would be in the phone's language, not the app's.
    headerBackButtonDisplayMode: 'minimal',
    contentStyle: { backgroundColor: background },
  } as const;
}
