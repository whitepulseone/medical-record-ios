import type { LucideIcon } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

const tones = {
  solid: { background: '#0f766e', icon: '#ffffff' },
  teal: { background: '#ccfbf1', icon: '#115e59' },
  amber: { background: '#fef3c7', icon: '#92400e' },
  sky: { background: '#e0f2fe', icon: '#075985' },
  violet: { background: '#ede9fe', icon: '#5b21b6' },
  neutral: { background: '#e2e8f0', icon: '#334155' },
  danger: { background: '#ffe4e6', icon: '#9f1239' },
} as const;

export type Tone = keyof typeof tones;

/** A decorative icon on a tinted square. The text beside it carries the meaning. */
export function IconTile({ icon: Icon, tone = 'teal', size = 40 }: { icon: LucideIcon; tone?: Tone; size?: number }) {
  const { background, icon } = tones[tone];
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={[styles.tile, { width: size, height: size, borderRadius: size * 0.3, backgroundColor: background }]}>
      <Icon size={size * 0.46} color={icon} />
    </View>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center', justifyContent: 'center' },
});
