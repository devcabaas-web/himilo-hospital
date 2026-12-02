import { View, Text } from 'react-native';
import { useThemeColor } from 'heroui-native';
import { localDate } from '@/lib/himilo';
import type { DateProps } from './HospitalDate';
export function HospitalDate({ label, mode = 'date', value, onChange, maximumDate }: DateProps) {
  const [surface, foreground, border] = useThemeColor(['surface', 'foreground', 'border']);
  const val =
    mode === 'date'
      ? localDate(value)
      : `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
  return (
    <View className="gap-2">
      <Text className="text-foreground font-semibold">{label}</Text>
      <input
        aria-label={label}
        value={val}
        type={mode}
        max={mode === 'date' && maximumDate ? localDate(maximumDate) : undefined}
        style={{
          boxSizing: 'border-box',
          minHeight: 44,
          borderRadius: 10,
          padding: '8px 12px',
          background: surface,
          color: foreground,
          border: `1px solid ${border}`,
          font: 'inherit',
        }}
        onChange={(e) => {
          if (!e.target.value) return;
          const d = new Date(value);
          if (mode === 'date') {
            const [y, m, day] = e.target.value.split('-').map(Number);
            d.setFullYear(y, m - 1, day);
          } else {
            const [h, m] = e.target.value.split(':').map(Number);
            d.setHours(h, m, 0, 0);
          }
          onChange(d);
        }}
      />
    </View>
  );
}
