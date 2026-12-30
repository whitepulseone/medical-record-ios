import { CircleAlert, RotateCw, WifiOff, type LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import { ApiError } from '@/data/errors';
import { checkConnection, useOnline } from '@/data/online';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

import { AppText } from './app-text';
import { Button, type ButtonProps } from './button';
import { IconTile, type Tone } from './icon-tile';
import { RecordListSkeleton } from './record-list-skeleton';

interface Props {
  icon: LucideIcon;
  tone?: Tone;
  title: string;
  message?: string;
  /** For a result that fills the page. */
  large?: boolean;
  action?: Pick<ButtonProps, 'label' | 'onPress' | 'icon' | 'variant' | 'loading'>;
  /** Small print under the button. */
  note?: string;
}

/** Centred icon, title, text and one button: for empty lists, offline and error screens. */
export function MessageState({ icon, tone = 'teal', title, message, large, action, note }: Props) {
  return (
    <View style={styles.box}>
      <IconTile icon={icon} tone={tone} size={64} />
      <AppText variant={large ? 'title' : 'headline'} accessibilityRole="header" style={styles.title}>
        {title}
      </AppText>
      {message ? (
        <AppText color={colors.slate} style={styles.message}>
          {message}
        </AppText>
      ) : null}
      {action ? <Button {...action} style={styles.action} /> : null}
      {note ? (
        <AppText variant="caption" color={colors.slate} selectable style={styles.note}>
          {note}
        </AppText>
      ) : null}
    </View>
  );
}

/** Show while data loads for the first time. Without a connection there is nothing to wait for, so it says so. */
export function LoadingState({ rows }: { rows?: number }) {
  return useOnline() ? <RecordListSkeleton rows={rows} /> : <OfflineState />;
}

/** The data loads by itself once the phone is back online. */
export function OfflineState() {
  const { t } = useT();
  return (
    <MessageState
      icon={WifiOff}
      tone="neutral"
      title={t('offline.title')}
      message={t('offline.desc')}
      action={{ variant: 'secondary', icon: RotateCw, label: t('common.retry'), onPress: checkConnection }}
    />
  );
}

export function ErrorState({ error, onRetry }: { error?: Error | null; onRetry: () => void }) {
  const { t } = useT();
  const online = useOnline();
  if (!online) return <OfflineState />;
  const code = error instanceof ApiError ? error.requestId : undefined;
  return (
    <MessageState
      icon={CircleAlert}
      tone="danger"
      title={t('error.title')}
      message={t('error.desc')}
      action={{ icon: RotateCw, label: t('common.retry'), onPress: onRetry }}
      note={code ? t('error.code', { code }) : undefined}
    />
  );
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.xl },
  title: { marginTop: spacing.lg, textAlign: 'center' },
  message: { marginTop: spacing.sm, textAlign: 'center' },
  action: { marginTop: spacing.xl },
  note: { marginTop: 20, textAlign: 'center' },
});
