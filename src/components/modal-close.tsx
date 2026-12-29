import { router } from 'expo-router';
import { X } from 'lucide-react-native';
import { Pressable, StyleSheet } from 'react-native';

import { useT } from '@/state/settings';
import { colors } from '@/theme';

/** The X in the header of a sheet. Pass it as `headerLeft: () => <ModalClose />`, so it renders as a component. */
export function ModalClose() {
  const { t } = useT();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={t('common.cancel')} onPress={() => router.back()} style={styles.close}>
      <X size={24} color={colors.teal} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  close: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
});
