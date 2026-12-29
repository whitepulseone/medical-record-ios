import { CloudOff, Info, RotateCcw, ShieldCheck } from 'lucide-react-native';
import type { ReactNode } from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { Backdrop } from '@/components/backdrop';
import { Button } from '@/components/button';
import { MessageState } from '@/components/message-state';
import { OfflineBanner } from '@/components/offline-banner';
import { categoryOf } from '@/data/document-kinds';
import { FileRejectedError } from '@/data/errors';
import { useOnline } from '@/data/online';
import { useT } from '@/state/settings';
import { openWholeTimeline } from '@/state/timeline-filter';
import { dropFile, resetUpload, retryUpload, useUpload } from '@/state/upload';
import { colors, spacing } from '@/theme';

import { DocumentCard } from './document-card';
import { UploadSteps, type UploadStep } from './upload-steps';

/** What the Upload tab shows once a file is chosen: working, added or failed. */
export function UploadStatus() {
  const { t } = useT();
  const status = useUpload((s) => s.status);
  return (
    <Page title={t(status === 'working' ? 'upload.adding' : 'nav.upload')}>
      {status === 'working' ? <Working /> : null}
      {status === 'done' ? <Done /> : null}
      {status === 'failed' ? <Failed /> : null}
    </Page>
  );
}

function useSteps() {
  const { t } = useT();
  const { type, status, step } = useUpload();
  const category = categoryOf(type);
  const labels = [
    t('pt.step1'),
    t('pt.step2'),
    t(category === 'prescription' ? 'pt.step3' : category === 'lab-report' ? 'pt.step3lab' : 'dt.step3'),
  ];
  const current = status === 'failed' ? 'failed' : 'active';
  return labels.map((label, i): UploadStep => ({
    label,
    state: i < step ? 'done' : i === step ? current : 'todo',
  }));
}

function Working() {
  const { t } = useT();
  const { type, step } = useUpload();
  const online = useOnline();
  const steps = useSteps();
  // Only prescriptions are checked by a doctor.
  const notes = online
    ? [categoryOf(type) === 'prescription' ? t('pt.reviewNote') : null, t('upload.leaveNote')]
    : [t('offline.uploadWaits')];
  return (
    <>
      <DocumentCard />
      <UploadSteps steps={steps} progress={(step + 0.5) / steps.length} />
      <View style={styles.note}>
        <Info size={18} color={colors.teal} />
        <AppText variant="label" color={colors.slate} style={styles.noteText}>
          {notes.filter(Boolean).join(' ')}
        </AppText>
      </View>
      {/* Once the file is on the server, cancelling here wouldn't stop it from reaching the records. */}
      {step === 0 ? <Button variant="quietRed" label={t('upload.cancel')} onPress={dropFile} /> : null}
    </>
  );
}

function Done() {
  const { t } = useT();
  const { type, stillChecking } = useUpload();
  const category = categoryOf(type);
  const needsReview = category === 'prescription' && !stillChecking;
  return (
    <>
      <View accessibilityLiveRegion="polite">
        <MessageState
          large
          icon={ShieldCheck}
          tone="solid"
          title={t(stillChecking ? 'upload.received' : 'pt.done')}
          message={
            stillChecking
              ? t('upload.receivedDesc')
              : needsReview
                ? t('pt.reviewNote')
                : category === 'other'
                  ? t('dt.stored')
                  : undefined
          }
        />
      </View>
      <DocumentCard status={stillChecking ? undefined : needsReview ? 'pendingReview' : 'patientUpload'} />
      {needsReview ? (
        <UploadSteps
          title={t('upload.next')}
          steps={[
            { label: t('pt.done'), state: 'done' },
            { label: t('upload.doctorChecks'), state: 'waiting' },
            { label: t('upload.marked'), state: 'todo' },
          ]}
        />
      ) : null}
      <View style={styles.actions}>
        <Button
          label={t('pt.viewTimeline')}
          onPress={() => {
            openWholeTimeline();
            resetUpload();
          }}
        />
        <Button variant="secondary" label={t('pt.addAnother')} onPress={resetUpload} />
      </View>
    </>
  );
}

function Failed() {
  const { t } = useT();
  const { step, error } = useUpload();
  const refused = error instanceof FileRejectedError;
  return (
    <>
      <View accessibilityRole="alert">
        <MessageState
          large
          icon={CloudOff}
          tone="danger"
          title={t('upload.failed')}
          message={t(refused ? 'upload.refused' : step === 0 ? 'upload.failedDesc' : 'common.error')}
        />
      </View>
      <DocumentCard status="notUploaded" />
      <UploadSteps steps={useSteps()} />
      <View style={styles.actions}>
        {refused ? null : <Button icon={RotateCcw} label={t('common.retry')} onPress={retryUpload} />}
        <Button variant="secondary" label={t('upload.different')} onPress={dropFile} />
      </View>
    </>
  );
}

function Page({ title, children }: { title: string; children: ReactNode }) {
  const insets = useSafeAreaInsets();
  return (
    <View style={styles.page}>
      <Backdrop />
      <ScrollView contentContainerStyle={[styles.content, { paddingTop: insets.top }]}>
        <View style={styles.header}>
          <AppText variant="headline" accessibilityRole="header">
            {title}
          </AppText>
        </View>
        <OfflineBanner />
        {children}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  content: { gap: spacing.lg, paddingHorizontal: spacing.lg, paddingBottom: spacing.xl },
  header: { minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  note: { flexDirection: 'row', gap: 10, paddingHorizontal: spacing.xs },
  noteText: { flex: 1 },
  actions: { gap: spacing.md, marginTop: spacing.sm },
});
