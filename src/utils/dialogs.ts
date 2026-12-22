import { ActionSheetIOS, Alert, Platform } from 'react-native';

interface Confirm {
  title: string;
  message: string;
  cancel: string;
  confirm: string;
  onConfirm: () => void;
  /** Slide the question up from the bottom on iPhone, instead of a box in the middle. */
  sheet?: boolean;
}

/** The phone's own "are you sure?" box, for actions that can't be undone. */
export function confirmDestructive({ title, message, cancel, confirm, onConfirm, sheet }: Confirm) {
  // React Native has no alert in the browser, which we only use for quick checks.
  if (Platform.OS === 'web') {
    if (window.confirm(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  if (sheet && Platform.OS === 'ios') {
    ActionSheetIOS.showActionSheetWithOptions(
      { title, message, options: [confirm, cancel], destructiveButtonIndex: 0, cancelButtonIndex: 1 },
      (index) => {
        if (index === 0) onConfirm();
      },
    );
    return;
  }
  Alert.alert(title, message, [
    { text: cancel, style: 'cancel' },
    { text: confirm, style: 'destructive', onPress: onConfirm },
  ]);
}

export function showError(message: string) {
  if (Platform.OS === 'web') window.alert(message);
  else Alert.alert(message);
}
