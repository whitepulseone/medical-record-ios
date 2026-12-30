import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Image } from 'expo-image';
import { router } from 'expo-router';
import { ArrowRightLeft, Clock, FileText, ShieldAlert } from 'lucide-react-native';
import { Pressable, StyleSheet, View } from 'react-native';

import { AppText } from '@/components/app-text';
import { Button } from '@/components/button';
import { Notice } from '@/components/notice';
import { repository } from '@/data/repository';
import type { EntryFile, FileGroup } from '@/data/types';
import { useT } from '@/state/settings';
import { showToast } from '@/state/toast';
import { colors, radius, spacing } from '@/theme';
import { confirmAction } from '@/utils/dialogs';
import { openDocument } from '@/utils/open-document';

import { RecordSection } from './record-section';

/** The photo or PDF behind a record, and a way to move the patient's own upload to the right group. */
export function RecordFile({ file, name }: { file: EntryFile; name: string }) {
  const { t } = useT();
  return (
    <RecordSection title={t('file.title')}>
      {file.state === 'checking' ? (
        <Notice icon={Clock} status="pendingReview">
          {t('file.checking')}
        </Notice>
      ) : null}
      {file.state === 'rejected' ? (
        <Notice icon={ShieldAlert} status="revoked">
          {t('file.rejected')}
        </Notice>
      ) : null}
      {file.state === 'available' ? <Preview documentId={file.documentId} name={name} /> : null}
      {file.movableFrom ? <MoveButton documentId={file.documentId} from={file.movableFrom} /> : null}
    </RecordSection>
  );
}

/** Loads how to show a file. Fetched again each time, because the address carries a short-lived token. */
export function useDocumentFile(documentId: string) {
  return useQuery({
    queryKey: ['document-file', documentId],
    queryFn: () => repository.getDocumentFile(documentId),
    staleTime: 0,
    gcTime: 60_000,
  });
}

/** Opens a PDF in the phone's viewer, with a message if that fails. */
export function useOpenDocument(name: string) {
  const { t } = useT();
  return useMutation({
    mutationFn: (view: Parameters<typeof openDocument>[0]) => openDocument(view, name),
    onError: () => showToast(t('file.failed')),
  });
}

function Preview({ documentId, name }: { documentId: string; name: string }) {
  const { t } = useT();
  const view = useDocumentFile(documentId);
  const open = useOpenDocument(name);
  const openViewer = () => router.push({ pathname: '/file/[id]', params: { id: documentId, name } });

  if (view.isError) {
    return <Button variant="secondary" label={t('common.retry')} onPress={() => view.refetch()} />;
  }
  if (!view.data) return <View style={[styles.image, styles.loading]} />;
  if (view.data.contentType.startsWith('image/')) {
    return (
      <Pressable accessibilityRole="button" accessibilityLabel={t('file.open')} onPress={openViewer}>
        <Image source={view.data.source} cachePolicy="none" contentFit="contain" style={styles.image} />
      </Pressable>
    );
  }
  return (
    <Button
      variant="secondary"
      icon={FileText}
      label={t('file.openPdf')}
      loading={open.isPending}
      onPress={() => view.data && open.mutate(view.data)}
    />
  );
}

function MoveButton({ documentId, from }: { documentId: string; from: FileGroup }) {
  const { t } = useT();
  const queryClient = useQueryClient();
  const to: FileGroup = from === 'prescription' ? 'lab-report' : 'prescription';
  const move = useMutation({
    mutationFn: () => repository.moveDocument(documentId, to),
    onSuccess: async () => {
      await Promise.all(
        [['timeline'], ['record'], ['shareable-records']].map((queryKey) => queryClient.invalidateQueries({ queryKey })),
      );
      showToast(t('move.done'));
    },
    onError: () => showToast(t('move.refused')),
  });
  const ask = () =>
    confirmAction({
      title: t(to === 'prescription' ? 'move.askRx' : 'move.askLab'),
      message: t(to === 'prescription' ? 'move.descRx' : 'move.descLab'),
      cancel: t('common.cancel'),
      confirm: t('move.yes'),
      onConfirm: () => move.mutate(),
    });
  return (
    <View style={styles.move}>
      <Button
        variant="secondary"
        icon={ArrowRightLeft}
        label={t(to === 'prescription' ? 'move.toRx' : 'move.toLab')}
        loading={move.isPending}
        onPress={ask}
      />
      <AppText variant="caption" color={colors.slate}>
        {t('move.hint')}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  image: { width: '100%', height: 320, borderRadius: radius.control, backgroundColor: colors.frost },
  loading: { opacity: 0.6 },
  move: { gap: spacing.xs },
});
