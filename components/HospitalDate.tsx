import { useState } from 'react';
import { View, Text } from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Button } from 'heroui-native';

export type DateProps = {
  label: string;
  mode?: 'date' | 'time';
  value: Date;
  onChange: (d: Date) => void;
  maximumDate?: Date;
};
export function HospitalDate({ label, mode = 'date', value, onChange, maximumDate }: DateProps) {
  const [open, setOpen] = useState(false);
  return (
    <View className="gap-2">
      <Text className="text-foreground font-semibold">{label}</Text>
      <Button variant="secondary" onPress={() => setOpen(true)}>
        <Button.Label>
          {mode === 'date'
            ? value.toLocaleDateString()
            : value.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </Button.Label>
      </Button>
      {open && (
        <DateTimePicker
          value={value}
          mode={mode}
          maximumDate={maximumDate}
          onValueChange={(_, d) => {
            setOpen(false);
            if (d) onChange(d);
          }}
          onDismiss={() => setOpen(false)}
        />
      )}
    </View>
  );
}
