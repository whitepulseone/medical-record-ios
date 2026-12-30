import { Image } from 'expo-image';
import { Stack, useLocalSearchParams } from 'expo-router';
import { FileText } from 'lucide-react-native';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { ErrorState, LoadingState, MessageState } from '@/components/message-state';
import { ModalClose } from '@/components/modal-close';
import { useDocumentFile, useOpenDocument } from '@/components/record/record-file';
import { useT } from '@/state/settings';
import { colors, spacing } from '@/theme';

/** A record's photo, as big as the screen allows, with pinch to zoom on iPhone. A PDF opens in the phone's viewer. */
export default function FileScreen() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const { id, name = 'document' } = useLocalSearchParams<{ id: string; name?: string }>();
  const view = useDocumentFile(id);
  const open = useOpenDocument(name);

  const content = () => {
    if (view.isError) return <ErrorState error={view.error} onRetry={() => view.refetch()} />;
    if (!view.data) return <LoadingState rows={1} />;
    if (view.data.contentType.startsWith('image/')) {
      return (
        <ScrollView
          style={styles.zoom}
          contentContainerStyle={styles.zoomContent}
          maximumZoomScale={4}
          minimumZoomScale={1}
          centerContent>
          <Image
            source={view.data.source}
            cachePolicy="none"
            contentFit="contain"
            accessibilityLabel={t('file.title')}
            style={styles.image}
          />
        </ScrollView>
      );
    }
    const data = view.data;
    return (
      <View style={styles.message}>
        <MessageState
          icon={FileText}
          title={t('file.pdf')}
          message={t('file.pdfDesc')}
          action={{ label: t('file.openPdf'), onPress: () => open.mutate(data), loading: open.isPending }}
        />
      </View>
    );
  };

  return (
    <View style={[styles.page, { paddingBottom: insets.bottom }]}>
      <Stack.Screen options={{ title: t('file.title'), headerLeft: () => <ModalClose /> }} />
      {content()}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.background },
  zoom: { flex: 1 },
  zoomContent: { flexGrow: 1, padding: spacing.lg },
  image: { flex: 1, minHeight: 400 },
  message: { flex: 1, justifyContent: 'center', padding: spacing.lg },
});
