import { Check, Clock, X } from 'lucide-react-native';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { colors, radius, spacing, statusColors } from '@/theme';

export interface UploadStep {
  label: string;
  /** `waiting` is for a step that someone else has to do. */
  state: 'done' | 'active' | 'waiting' | 'todo' | 'failed';
}

const stateText: Partial<Record<UploadStep['state'], TextKey>> = {
  done: 'upload.stepDone',
  active: 'upload.stepNow',
  failed: 'upload.stepStopped',
};

interface Props {
  title?: string;
  steps: UploadStep[];
  /** From 0 to 1. Shows a bar under the steps. */
  progress?: number;
}

export function UploadSteps({ title, steps, progress }: Props) {
  const { t } = useT();
  return (
    <AppCard style={styles.card}>
      {title ? (
        <AppText variant="label" color={colors.slate} accessibilityRole="header">
          {title}
        </AppText>
      ) : null}
      {steps.map(({ label, state }, i) => {
        // A titled list explains what comes later, so it doesn't report progress.
        const text = title ? undefined : stateText[state];
        return (
          <View key={label} accessible style={styles.row}>
            <View style={[styles.dot, styles[state]]}>
              {state === 'done' && <Check size={16} color={colors.white} strokeWidth={2.5} />}
              {state === 'failed' && <X size={16} color={colors.white} strokeWidth={2.5} />}
              {state === 'waiting' && <Clock size={16} color={statusColors.pendingReview.text} />}
              {state === 'active' && <ActivityIndicator size="small" color={colors.tealDark} />}
              {state === 'todo' && (
                <AppText variant="caption" allowFontScaling={false} color={colors.slate}>
                  {i + 1}
                </AppText>
              )}
            </View>
            <AppText
              variant={state === 'done' || state === 'todo' ? 'body' : 'bodyStrong'}
              color={state === 'todo' ? colors.slate : colors.ink}
              style={styles.label}>
              {label}
            </AppText>
            {text ? (
              <AppText variant="label" color={state === 'failed' ? colors.dangerText : colors.tealDark}>
                {t(text)}
              </AppText>
            ) : null}
          </View>
        );
      })}
      {progress === undefined ? null : (
        <View style={styles.track}>
          <View style={[styles.bar, { width: `${progress * 100}%` }]} />
        </View>
      )}
    </AppCard>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.lg },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  label: { flex: 1 },
  dot: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  done: { backgroundColor: colors.teal },
  active: { backgroundColor: colors.tealSoft },
  waiting: { backgroundColor: statusColors.pendingReview.background },
  todo: { borderWidth: 2, borderColor: '#94a3b8' },
  failed: { backgroundColor: colors.danger },
  track: { height: 6, borderRadius: radius.full, overflow: 'hidden', backgroundColor: 'rgba(15,118,110,0.12)' },
  bar: { height: 6, borderRadius: radius.full, backgroundColor: colors.teal },
});
