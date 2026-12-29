import { deleteItemAsync, getItemAsync, setItemAsync, WHEN_UNLOCKED_THIS_DEVICE_ONLY } from 'expo-secure-store';

const KEY = 'refresh-token';

/** The phone's encrypted storage: Keychain on iPhone, Keystore on Android. */
export const tokenStore = {
  load: () => getItemAsync(KEY),
  save: (token: string) => setItemAsync(KEY, token, { keychainAccessible: WHEN_UNLOCKED_THIS_DEVICE_ONLY }),
  clear: () => deleteItemAsync(KEY),
};
