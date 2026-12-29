import { CameraView, useCameraPermissions } from 'expo-camera';
import { router } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { CameraOff, Image as ImageIcon, X, Zap, ZapOff, type LucideIcon } from 'lucide-react-native';
import { useEffect, useRef, useState } from 'react';
import { Linking, Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/app-text';
import { MessageState } from '@/components/message-state';
import { useAddDocument } from '@/components/upload/use-add-document';
import type { DocumentFile } from '@/data/types';
import { useT } from '@/state/settings';
import { useUpload } from '@/state/upload';
import { colors, radius, spacing } from '@/theme';
import { showError } from '@/utils/dialogs';
import { cameraPhoto, pickPhoto } from '@/utils/document-files';

export default function ScanScreen() {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const type = useUpload((s) => s.type);
  const addDocument = useAddDocument();
  const camera = useRef<CameraView>(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [asked, setAsked] = useState(false);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [light, setLight] = useState(false);

  const refused = permission !== null && !permission.granted;
  const mustAsk = refused && permission.canAskAgain && !asked;
  useEffect(() => {
    if (mustAsk) requestPermission().finally(() => setAsked(true));
  }, [mustAsk, requestPermission]);

  // Aborted when the scanner closes, by X or otherwise, so a photo still being got ready is dropped.
  const open = useRef<AbortController | null>(null);
  useEffect(() => {
    const controller = new AbortController();
    open.current = controller;
    return () => controller.abort();
  }, []);

  const add = async (getFile: () => Promise<DocumentFile | null>) => {
    const signal = open.current?.signal;
    setBusy(true);
    const added = await addDocument(getFile, signal);
    // Already closed: going back again would leave the Upload tab.
    if (signal?.aborted) return;
    setBusy(false);
    if (added) router.back();
  };

  const takePhoto = async () => {
    const photo = await camera.current?.takePictureAsync({ quality: 0.8 });
    return photo ? cameraPhoto(photo.uri) : null;
  };

  const blocked = refused && !mustAsk;
  const text = blocked ? colors.ink : colors.white;

  return (
    <View
      style={[
        styles.page,
        { paddingTop: insets.top, paddingBottom: insets.bottom + spacing.lg },
        blocked && styles.blocked,
      ]}>
      <StatusBar style={blocked ? 'dark' : 'light'} />
      <View style={styles.header}>
        <RoundButton icon={X} label={t('common.cancel')} color={text} onPress={() => router.back()} />
        <AppText variant="headline" accessibilityRole="header" color={text} style={styles.title}>
          {t(type === 'prescription' ? 'upload.scanPrescription' : type === 'lab-report' ? 'upload.scanLab' : 'upload.scanDocument')}
        </AppText>
        {permission?.granted ? (
          <RoundButton
            icon={light ? Zap : ZapOff}
            label={t('upload.light')}
            color={text}
            selected={light}
            onPress={() => setLight(!light)}
          />
        ) : (
          <View style={styles.round} />
        )}
      </View>

      {blocked ? (
        <View style={styles.message}>
          <MessageState
            icon={CameraOff}
            tone="neutral"
            title={t('upload.cameraOff')}
            message={t('upload.cameraOffDesc')}
            action={{ label: t('upload.openSettings'), onPress: () => Linking.openSettings() }}
          />
        </View>
      ) : null}

      {permission?.granted ? (
        <>
          <View style={styles.preview}>
            <CameraView
              ref={camera}
              style={StyleSheet.absoluteFill}
              facing="back"
              enableTorch={light}
              onCameraReady={() => setReady(true)}
              onMountError={() => showError(t('common.error'))}
            />
            <View pointerEvents="none" style={styles.frame}>
              <View style={[styles.corner, styles.topLeft]} />
              <View style={[styles.corner, styles.topRight]} />
              <View style={[styles.corner, styles.bottomLeft]} />
              <View style={[styles.corner, styles.bottomRight]} />
            </View>
          </View>
          <AppText color={colors.white} style={styles.hint}>
            {t('upload.cameraHint')}
          </AppText>
          <View style={styles.controls}>
            <View style={styles.side}>
              <RoundButton
                icon={ImageIcon}
                label={t('upload.photos')}
                color={colors.white}
                disabled={busy}
                onPress={() => add(pickPhoto)}
              />
            </View>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t('upload.takePhoto')}
              accessibilityState={{ disabled: !ready || busy, busy }}
              disabled={!ready || busy}
              onPress={() => add(takePhoto)}
              style={({ pressed }) => [styles.shutter, (pressed || !ready || busy) && styles.dim]}>
              <View style={styles.shutterCentre} />
            </Pressable>
            <View style={styles.side} />
          </View>
        </>
      ) : null}
    </View>
  );
}

interface RoundButtonProps {
  icon: LucideIcon;
  label: string;
  color: string;
  onPress: () => void;
  selected?: boolean;
  disabled?: boolean;
}

function RoundButton({ icon: Icon, label, color, onPress, selected, disabled }: RoundButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ selected, disabled }}
      disabled={disabled}
      onPress={onPress}
      style={[styles.round, styles.roundFill]}>
      <Icon size={22} color={color} />
    </Pressable>
  );
}

const CORNER = 4;

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.camera },
  blocked: { backgroundColor: colors.background },
  header: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingHorizontal: spacing.md },
  title: { flex: 1, textAlign: 'center' },
  round: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: radius.full },
  roundFill: { backgroundColor: colors.cameraButton },
  message: { flex: 1, justifyContent: 'center' },
  preview: { flex: 1, marginTop: spacing.sm, overflow: 'hidden' },
  frame: { flex: 1, marginHorizontal: 40, marginVertical: spacing.xl },
  corner: { position: 'absolute', width: 30, height: 30, borderColor: colors.cameraFrame },
  topLeft: { top: 0, left: 0, borderTopWidth: CORNER, borderLeftWidth: CORNER, borderTopLeftRadius: 10 },
  topRight: { top: 0, right: 0, borderTopWidth: CORNER, borderRightWidth: CORNER, borderTopRightRadius: 10 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: CORNER, borderLeftWidth: CORNER, borderBottomLeftRadius: 10 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: CORNER, borderRightWidth: CORNER, borderBottomRightRadius: 10 },
  hint: { paddingHorizontal: spacing.xl, paddingVertical: spacing.lg, textAlign: 'center' },
  controls: { flexDirection: 'row', alignItems: 'center' },
  side: { flex: 1, alignItems: 'center' },
  shutter: {
    width: 78,
    height: 78,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.full,
    borderWidth: 4,
    borderColor: colors.white,
  },
  shutterCentre: { width: 62, height: 62, borderRadius: radius.full, backgroundColor: colors.white },
  dim: { opacity: 0.5 },
});
