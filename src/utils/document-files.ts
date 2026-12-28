import { getDocumentAsync } from 'expo-document-picker';
import { File, Paths } from 'expo-file-system';
import {
  launchImageLibraryAsync,
  UIImagePickerPreferredAssetRepresentationMode as Representation,
} from 'expo-image-picker';
import { Platform } from 'react-native';

import type { DocumentFile } from '@/data/types';
import type { TextKey } from '@/i18n';

const MAX_BYTES = 10 * 1024 * 1024;
const ALLOWED = ['image/jpeg', 'image/png', 'application/pdf'];

/** Opens the phone's photo picker. Null when the person closes it. */
export async function pickPhoto(): Promise<DocumentFile | null> {
  const result = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    // iPhone photos are often HEIC, which the server doesn't take. This gives a JPG instead.
    preferredAssetRepresentationMode: Representation.Compatible,
    quality: 0.8,
  });
  if (result.canceled) return null;
  const { uri, fileName, mimeType, fileSize } = result.assets[0];
  return { uri, name: fileName ?? 'photo.jpg', mimeType: mimeType ?? 'image/jpeg', size: fileSize };
}

/** Opens the Files app. Null when the person closes it. */
export async function pickPdf(): Promise<DocumentFile | null> {
  const result = await getDocumentAsync({ type: 'application/pdf', base64: false });
  if (result.canceled) return null;
  const { uri, name, mimeType, size } = result.assets[0];
  return { uri, name, mimeType: mimeType ?? 'application/pdf', size };
}

/** Several photos at once, for uploading many. An empty list when the person closes the picker. */
export async function pickPhotos(limit: number): Promise<DocumentFile[]> {
  const result = await launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsMultipleSelection: true,
    selectionLimit: limit,
    preferredAssetRepresentationMode: Representation.Compatible,
    quality: 0.8,
  });
  if (result.canceled) return [];
  return result.assets.map(({ uri, fileName, mimeType, fileSize }, i) => ({
    uri,
    name: fileName ?? `photo-${i + 1}.jpg`,
    mimeType: mimeType ?? 'image/jpeg',
    size: fileSize,
  }));
}

/** Several PDF files at once. An empty list when the person closes the picker. */
export async function pickPdfs(): Promise<DocumentFile[]> {
  const result = await getDocumentAsync({ type: 'application/pdf', base64: false, multiple: true });
  if (result.canceled) return [];
  return result.assets.map(({ uri, name, mimeType, size }) => ({ uri, name, mimeType: mimeType ?? 'application/pdf', size }));
}

export function cameraPhoto(uri: string): DocumentFile {
  return {
    uri,
    name: 'scan.jpg',
    mimeType: 'image/jpeg',
    size: Platform.OS === 'web' ? undefined : new File(uri).size,
  };
}

/** Why a file can't be uploaded, or null if it is fine. */
export function fileProblem({ mimeType, size }: DocumentFile): TextKey | null {
  if (!ALLOWED.includes(mimeType)) return 'upload.wrongType';
  if (size && size > MAX_BYTES) return 'upload.tooBig';
  return null;
}

/** Deletes the app's own temporary copy. The original in Photos or Files is never touched. */
export function discardCopy({ uri }: DocumentFile) {
  if (Platform.OS === 'web' || !uri.startsWith(Paths.cache.uri)) return;
  const copy = new File(uri);
  if (copy.exists) copy.delete();
}
