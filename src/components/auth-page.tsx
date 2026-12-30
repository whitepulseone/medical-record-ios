import { Plus } from 'lucide-react-native';
import { useId, type ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

import { useT } from '@/state/settings';
import { artColors, colors, spacing } from '@/theme';

import { AppText } from './app-text';
import { IconTile } from './icon-tile';
import { LanguageSwitch } from './language-switch';
import { RecordsArt } from './records-art';

interface Props {
  title: string;
  /** A line under the title. */
  intro?: string;
  /** The drawing of records above the form. Left out where the form is long. */
  art?: boolean;
  children: ReactNode;
}

/** Sign-in and sign-up: the Medifo name and languages on a sky, and a white sheet with the form. */
export function AuthPage({ title, intro, art, children }: Props) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  return (
    <ScrollView
      style={styles.page}
      automaticallyAdjustKeyboardInsets
      keyboardShouldPersistTaps="handled"
      contentContainerStyle={styles.content}>
      <View style={[styles.top, { paddingTop: insets.top + spacing.md }, !art && styles.topPlain]}>
        <Sky />
        <View style={styles.header}>
          {/* Swap the plus for the Medifo logo when there is one. */}
          <IconTile icon={Plus} tone="solid" size={44} />
          <AppText variant="title" lang="en" style={styles.name}>
            {t('app.name')}
          </AppText>
          <LanguageSwitch />
        </View>
        {art ? <RecordsArt /> : null}
      </View>
      <View style={[styles.sheet, { paddingBottom: insets.bottom + spacing.xl }]}>
        <View style={styles.intro}>
          <AppText variant="largeTitle" accessibilityRole="header">
            {title}
          </AppText>
          {intro ? <AppText color={colors.slate}>{intro}</AppText> : null}
        </View>
        {children}
      </View>
    </ScrollView>
  );
}

function Sky() {
  // Each page has its own, as pages stay open under one another (and in one document on the web).
  const id = `sky${useId().replace(/[^\w-]/g, '')}`;
  return (
    <Svg style={StyleSheet.absoluteFill} width="100%" height="100%">
      <Defs>
        <LinearGradient id={id} x1="0" y1="1" x2="1" y2="0">
          <Stop offset="0" stopColor={artColors.skyBottom} />
          <Stop offset="1" stopColor={artColors.skyTop} />
        </LinearGradient>
      </Defs>
      <Rect width="100%" height="100%" fill={`url(#${id})`} />
    </Svg>
  );
}

const SHEET_RADIUS = 28;

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  content: { flexGrow: 1 },
  // The sheet comes up over the bottom of the drawing, or of the sky.
  top: { paddingHorizontal: 20, gap: spacing.md, overflow: 'hidden' },
  topPlain: { paddingBottom: SHEET_RADIUS + spacing.lg },
  header: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  name: { flex: 1 },
  sheet: {
    flexGrow: 1,
    marginTop: -SHEET_RADIUS,
    paddingTop: spacing.xxl,
    paddingHorizontal: spacing.xl,
    gap: spacing.xl,
    borderTopLeftRadius: SHEET_RADIUS,
    borderTopRightRadius: SHEET_RADIUS,
    backgroundColor: colors.white,
  },
  intro: { gap: spacing.sm },
});
