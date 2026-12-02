import { useCallback, useRef, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
  type TextInputProps,
} from 'react-native';
import { Button, Card, Input, Label, TextField, useThemeColor } from 'heroui-native';
import { useFocusEffect } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { ClipboardList, WifiOff } from 'lucide-react-native';
import { api, message } from '@/lib/himilo';
import { useHospital } from '@/lib/hospitalSession';

export const signalError = () => {
  void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
};
export const selectFeedback = () => {
  void Haptics.selectionAsync().catch(() => {});
};
export function useAction() {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const lock = useRef(false);
  const run = async (fn: () => Promise<void>, feedback = true) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError('');
    try {
      await fn();
      if (feedback)
        void Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
    } catch (e) {
      setError(message(e));
      signalError();
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const reject = (value: string) => {
    setError(value);
    signalError();
  };
  return { busy, error, run, reject, clear: () => setError('') };
}
export function useRemote<T>(
  action: string,
  args: Record<string, unknown> = {},
  enabled = true,
  validate?: (data: T) => boolean,
): { data: T | null; error: string; loading: boolean; reload: () => void } {
  const [state, setState] = useState<{ key: string; data: T | null; error: string }>({
    key: '',
    data: null,
    error: '',
  });
  const [revision, setRevision] = useState(0);
  const key = JSON.stringify(args);
  useFocusEffect(
    useCallback(() => {
      if (!enabled) return undefined;
      let live = true;
      const requestKey = `${action}:${key}:${revision}`;
      const parsed: unknown = JSON.parse(key);
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return undefined;
      void api<T>(action, { ...parsed })
        .then((data) => {
          if (validate && !validate(data))
            throw Error('Could not read the hospital service response. Try again.');
          if (live) setState({ key: requestKey, data, error: '' });
        })
        .catch((e: unknown) => {
          if (live) {
            setState({ key: requestKey, data: null, error: message(e) });
            signalError();
          }
        });
      return () => {
        live = false;
      };
    }, [action, key, enabled, revision, validate]),
  );
  const active = state.key === `${action}:${key}:${revision}`;
  return {
    data: active && enabled ? state.data : null,
    error: active && enabled ? state.error : '',
    loading: enabled && !active,
    reload: () => setRevision((n) => n + 1),
  };
}
export function Action({
  children,
  onPress,
  variant = 'primary',
  disabled = false,
  busy = false,
  small = false,
}: {
  children: ReactNode;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'tertiary' | 'danger';
  disabled?: boolean;
  busy?: boolean;
  small?: boolean;
}) {
  return (
    <Button
      size={small ? 'sm' : 'md'}
      variant={variant}
      isDisabled={disabled || busy}
      onPress={onPress}
    >
      {busy ? <ActivityIndicator /> : <Button.Label>{children}</Button.Label>}
    </Button>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <TextField>
      <Label>{label}</Label>
      <Input
        {...props}
        className={
          props.multiline
            ? 'border-border bg-background min-h-28 rounded-xl border px-3'
            : 'border-border bg-background min-h-11 rounded-xl border px-3'
        }
      />
    </TextField>
  );
}
export function Problem({ error, retry }: { error: string; retry?: () => void }) {
  return error ? (
    <View
      className="border-danger bg-surface gap-2 rounded-xl border p-3"
      accessibilityLiveRegion="polite"
    >
      <Text className="text-danger text-sm font-semibold">{error}</Text>
      {retry && (
        <Action variant="secondary" onPress={retry}>
          Try again
        </Action>
      )}
    </View>
  ) : null;
}
export function Notice({
  text,
  action,
  onPress,
}: {
  text: string;
  action?: string;
  onPress?: () => void;
}) {
  const muted = useThemeColor('muted');
  return (
    <View className="items-center gap-3 px-4 py-8">
      <ClipboardList size={26} strokeWidth={1.8} color={muted} />
      <Text className="text-muted text-center text-sm">{text}</Text>
      {action && onPress && (
        <Action variant="secondary" small onPress={onPress}>
          {action}
        </Action>
      )}
    </View>
  );
}
export function Skeleton() {
  return (
    <View accessibilityLabel="Loading" className="gap-3">
      <View className="bg-default h-8 w-1/2 rounded-lg" />
      <View className="bg-default h-20 rounded-xl" />
      <View className="bg-default h-16 rounded-xl" />
    </View>
  );
}
export function Panel({
  title,
  children,
  side,
}: {
  title?: string;
  children: ReactNode;
  side?: ReactNode;
}) {
  return (
    <Card className="border-border bg-surface gap-4 rounded-2xl border p-4 md:p-5">
      {title && (
        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-foreground flex-1 text-lg font-bold">{title}</Text>
          {side}
        </View>
      )}
      {children}
    </Card>
  );
}
export function Page({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  const { offline } = useHospital();
  const { width } = useWindowDimensions();
  const fg = useThemeColor('foreground');
  return (
    <KeyboardAvoidingView
      className="bg-background flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ alignItems: 'center' }}
      >
        <View
          style={{ maxWidth: 1280, width: '100%', paddingHorizontal: width >= 768 ? 28 : 16 }}
          className="gap-5 pt-6 pb-10"
        >
          <View className="flex-row flex-wrap items-center justify-between gap-3">
            <Text
              accessibilityRole="header"
              className="text-foreground text-[30px] font-bold tracking-tight"
            >
              {title}
            </Text>
            {action}
          </View>
          {offline && (
            <View className="border-border bg-surface flex-row items-center gap-2 rounded-xl border p-3">
              <WifiOff size={18} color={fg} />
              <Text className="text-foreground flex-1">Offline. Changes cannot be saved.</Text>
            </View>
          )}
          {children}
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export function PageButtons({
  page,
  more,
  setPage,
}: {
  page: number;
  more: boolean;
  setPage: (p: number) => void;
}) {
  if (!page && !more) return null;
  return (
    <View className="flex-row items-center justify-between gap-2">
      <Action small variant="secondary" disabled={!page} onPress={() => setPage(page - 1)}>
        Previous
      </Action>
      <Text className="text-muted text-sm">Page {page + 1}</Text>
      <Action small variant="secondary" disabled={!more} onPress={() => setPage(page + 1)}>
        Next
      </Action>
    </View>
  );
}
export function Confirm({
  text,
  action,
  onConfirm,
  onCancel,
  busy,
  disabled,
}: {
  text: string;
  action: string;
  onConfirm: () => void;
  onCancel: () => void;
  busy: boolean;
  disabled: boolean;
}) {
  return (
    <View className="border-danger gap-3 rounded-xl border p-3">
      <Text className="text-foreground">{text}</Text>
      <View className="flex-row flex-wrap gap-2">
        <Action variant="danger" busy={busy} disabled={disabled} onPress={onConfirm}>
          {action}
        </Action>
        <Action variant="secondary" disabled={busy} onPress={onCancel}>
          Keep
        </Action>
      </View>
    </View>
  );
}
