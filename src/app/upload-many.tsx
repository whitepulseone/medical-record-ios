import { useQueryClient } from '@tanstack/react-query';
import { router, Stack } from 'expo-router';
import { FileText, Image as ImageIcon, X } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppCard } from '@/components/app-card';
import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { DateField } from '@/components/date-field';
import { FilterChips } from '@/components/filter-chips';
import { SubPage } from '@/components/sub-page';
import type { DocumentKind } from '@/data/document-kinds';
import { CheckPendingError, FileRejectedError } from '@/data/errors';
import { repository } from '@/data/repository';
import type { DocumentFile } from '@/data/types';
import type { TextKey } from '@/i18n';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';
import { stackHeader } from '@/theme/stack-header';
import { toDay } from '@/utils/dates';
import { discardCopy, fileProblem, pickPdfs, pickPhotos } from '@/utils/document-files';

/** As many as the web app takes in one batch. */
const MAX_FILES = 50;
const kinds: DocumentKind[] = ['prescription', 'lab-report', 'other'];

type RowState = 'ready' | 'waiting' | 'uploading' | 'scanning' | 'checking' | 'done' | 'rejected' | 'failed';

interface Row {
  key: string;
  file: DocumentFile;
  kind: DocumentKind;
  /** Null when the patient doesn't know the date on the document. */
  date: string | null;
  state: RowState;
  /** Why the file can't be sent at all. */
  problem: TextKey | null;
}

/** Several files in one go, each with its own type and date, sent one after another. */
export default function UploadManyScreen() {
  const { t, lang } = useT();
  const queryClient = useQueryClient();
  const [rows, setRows] = useState<Row[]>([]);
  const [tooMany, setTooMany] = useState(false);
  const [sending, setSending] = useState(false);
  const controller = useRef<AbortController | null>(null);
  const latest = useRef(rows);
  useEffect(() => {
    latest.current = rows;
  }, [rows]);
  // Leaving the screen, signing out included, stops the files not sent yet and deletes the app's own copies,
  // because they are medical documents.
  useEffect(
    () => () => {
      controller.current?.abort();
      latest.current.forEach(({ file }) => discardCopy(file));
    },
    [],
  );

  const started = rows.some(({ state }) => state !== 'ready');
  const valid = rows.filter(({ problem }) => !problem);
  const finished = started && !sending;
  const failed = valid.filter(({ state }) => state === 'failed');
  const update = (key: string, patch: Partial<Row>) =>
    setRows((list) => list.map((row) => (row.key === key ? { ...row, ...patch } : row)));

  const add = async (pick: () => Promise<DocumentFile[]>) => {
    const files = await pick();
    const room = Math.max(MAX_FILES - rows.length, 0);
    setTooMany(files.length > room);
    const today = toDay(new Date());
    // Files over the limit are never listed, so their copies are deleted now.
    files.slice(room).forEach(discardCopy);
    const added: Row[] = files.slice(0, room).map((file, i) => ({
      key: `${Date.now()}-${i}-${file.name}`,
      file,
      kind: 'prescription',
      date: today,
      state: 'ready',
      problem: fileProblem(file),
    }));
    setRows((list) => [...list, ...added]);
  };

  const send = async (only: Row[]) => {
    const { signal } = (controller.current = new AbortController());
    setSending(true);
    only.forEach(({ key }) => update(key, { state: 'waiting' }));
    for (const row of only) {
      if (signal.aborted) break;
      update(row.key, { state: 'uploading' });
      try {
        await repository.uploadDocument(
          { type: row.kind, date: row.date, file: row.file },
          { signal, onStep: (step) => update(row.key, { state: step === 0 ? 'uploading' : 'scanning' }) },
        );
        update(row.key, { state: 'done' });
        discardCopy(row.file);
      } catch (error) {
        if (error instanceof CheckPendingError) {
          // On the server already: trying again would only add a second copy.
          update(row.key, { state: 'checking' });
          discardCopy(row.file);
        } else if (error instanceof FileRejectedError) {
          update(row.key, { state: 'rejected' });
          discardCopy(row.file);
        } else {
          // Kept for "Try again".
          update(row.key, { state: 'failed' });
        }
      }
    }
    setSending(false);
    ['timeline', 'shareable-records', 'notifications'].forEach((key) => queryClient.invalidateQueries({ queryKey: [key] }));
  };

  // Files still in the safety check have reached the server too.
  const doneCount = valid.filter(({ state }) => state === 'done' || state === 'checking').length;

  return (
    <>
      <Stack.Screen options={{ ...stackHeader(lang, colors.frost), title: t('bulk.pickMany'), headerLeft: () => <CloseButton /> }} />
      <SubPage>
        <AppText color={colors.slate}>{t('bulk.patientDesc')}</AppText>
        {started ? null : (
          <View style={styles.pickers}>
            <Button variant="secondary" icon={ImageIcon} label={t('bulk.addPhotos')} onPress={() => add(() => pickPhotos(MAX_FILES))} style={styles.picker} />
            <Button variant="secondary" icon={FileText} label={t('bulk.addPdfs')} onPress={() => add(pickPdfs)} style={styles.picker} />
          </View>
        )}
        {tooMany ? <AppText color={colors.dangerText}>{t('bulk.limit', { n: MAX_FILES })}</AppText> : null}
        {rows.length === 0 ? <AppText color={colors.slate}>{t('bulk.empty')}</AppText> : null}
        {rows.map((row) => (
          <FileRow
            key={row.key}
            row={row}
            editable={!started}
            onChange={(patch) => update(row.key, patch)}
            onRemove={() => {
              discardCopy(row.file);
              setRows((list) => list.filter(({ key }) => key !== row.key));
            }}
          />
        ))}
        <View style={styles.footer}>
          {sending ? <AppText variant="label" color={colors.slate}>{t('bulk.keepOpen')}</AppText> : null}
          {finished ? (
            <AppText variant="bodyStrong" accessibilityLiveRegion="polite">
              {t('bulk.summary', { n: doneCount, total: valid.length })}
            </AppText>
          ) : null}
          {!started ? (
            <Button label={t('bulk.sendAll', { n: valid.length })} onPress={() => send(valid)} disabled={valid.length === 0} />
          ) : null}
          {finished && failed.length > 0 ? (
            <Button label={t('bulk.retryFailedShort')} onPress={() => send(failed)} />
          ) : null}
          {finished ? <Button variant="secondary" label={t('bulk.done')} onPress={() => router.back()} /> : null}
        </View>
      </SubPage>
    </>
  );
}

const stateText: Record<Exclude<RowState, 'ready'>, TextKey> = {
  waiting: 'bulk.state.waiting',
  uploading: 'bulk.state.uploading',
  scanning: 'bulk.state.scanning',
  checking: 'bulk.state.checking',
  done: 'bulk.state.done',
  rejected: 'bulk.state.rejected',
  failed: 'bulk.state.failed',
};

function FileRow({
  row,
  editable,
  onChange,
  onRemove,
}: {
  row: Row;
  editable: boolean;
  onChange: (patch: Partial<Row>) => void;
  onRemove: () => void;
}) {
  const { t } = useT();
  const today = toDay(new Date());
  const bad = row.state === 'rejected' || row.state === 'failed';
  return (
    <AppCard style={styles.row}>
      <View style={styles.top}>
        <AppText variant="bodyStrong" lang="en" numberOfLines={1} style={styles.name}>
          {row.file.name}
        </AppText>
        {editable ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t('bulk.removeFile', { name: row.file.name })}
            onPress={onRemove}
            style={styles.remove}>
            <X size={20} color={colors.slate} />
          </Pressable>
        ) : row.state !== 'ready' && !row.problem ? (
          <AppText variant="label" color={bad ? colors.dangerText : colors.tealDark} accessibilityLiveRegion="polite">
            {t(stateText[row.state])}
          </AppText>
        ) : null}
      </View>
      {row.problem ? <AppText variant="label" color={colors.dangerText}>{t(row.problem)}</AppText> : null}
      {editable && !row.problem ? (
        <>
          <FilterChips value={row.kind} onChange={(kind) => onChange({ kind })} options={kinds.map((kind) => ({ value: kind, label: t(`doc.${kind}`) }))} />
          {row.date ? (
            <DateField label={t('pt.docDate')} value={row.date} max={today} onChange={(date) => onChange({ date })} />
          ) : null}
          <Pressable
            accessibilityRole="checkbox"
            accessibilityState={{ checked: row.date === null }}
            onPress={() => onChange({ date: row.date === null ? today : null })}
            style={styles.unknown}>
            <AppText variant="label" color={colors.tealDark}>
              {row.date === null ? `✓ ${t('bulk.noDate')}` : t('bulk.noDate')}
            </AppText>
          </Pressable>
        </>
      ) : null}
    </AppCard>
  );
}

// Rendered as its own component: set from this screen, the header only gets it after the first render.
function CloseButton() {
  const { t } = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('common.cancel')} onPress={() => router.back()} style={styles.close}>
      <X size={24} color={colors.teal} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pickers: { flexDirection: 'row', gap: spacing.sm },
  picker: { flex: 1 },
  row: { gap: spacing.sm },
  top: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, minHeight: 44 },
  name: { flex: 1 },
  remove: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  unknown: { minHeight: 44, justifyContent: 'center' },
  footer: { marginTop: 'auto', gap: spacing.md },
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
