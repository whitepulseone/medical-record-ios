import { onlineManager } from '@tanstack/react-query';
import { addNetworkStateListener, getNetworkStateAsync, NetworkStateType, type NetworkState } from 'expo-network';
import { useSyncExternalStore } from 'react';

// "Unknown" counts as online: it is better to try than to lock someone out of their records.
const isConnected = ({ type }: NetworkState) => type !== NetworkStateType.NONE;

/** Asks the phone again. Requests that were waiting start as soon as it is online. */
export async function checkConnection() {
  try {
    onlineManager.setOnline(isConnected(await getNetworkStateAsync()));
  } catch {
    // Keep what we knew.
  }
}

// TanStack Query pauses its requests while offline, and loads again when the connection is back.
onlineManager.setEventListener((setOnline) => {
  const subscription = addNetworkStateListener((state) => setOnline(isConnected(state)));
  return () => subscription.remove();
});
checkConnection();

const subscribe = (onChange: () => void) => onlineManager.subscribe(onChange);

export function useOnline() {
  return useSyncExternalStore(subscribe, () => onlineManager.isOnline());
}

/** Stops waiting with an error when `signal` is aborted. */
export function waitUntilOnline(signal: AbortSignal) {
  return new Promise<void>((resolve, reject) => {
    if (onlineManager.isOnline()) return resolve();
    const finish = () => {
      unsubscribe();
      signal.removeEventListener('abort', cancel);
    };
    const cancel = () => {
      finish();
      reject(new Error('Cancelled'));
    };
    const unsubscribe = onlineManager.subscribe((online) => {
      if (!online) return;
      finish();
      resolve();
    });
    signal.addEventListener('abort', cancel);
  });
}
