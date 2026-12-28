import { View } from 'react-native';

import { colors, radius } from '@/theme';

import { AppText } from './app-text';
import type { DateFieldProps } from './date-field';

/** Browser stand-in, only for quick checks. The phone calendar doesn't exist there. */
export function DateField({ label, value, onChange, max, min }: DateFieldProps) {
  return (
    <View style={{ gap: 6 }}>
      <AppText variant="label">{label}</AppText>
      <input
        type="date"
        aria-label={label}
        value={value ?? ''}
        max={max}
        min={min}
        onChange={(e) => e.target.value && onChange(e.target.value)}
        style={{
          boxSizing: 'border-box',
          height: 48,
          padding: '0 14px',
          borderRadius: radius.control,
          border: `1.5px solid ${colors.border}`,
          font: 'inherit',
        }}
      />
    </View>
  );
}
