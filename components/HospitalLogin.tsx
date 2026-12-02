import { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Text,
  View,
  useWindowDimensions,
} from 'react-native';
import { Activity, ArrowRight, Cross, LockKeyhole } from 'lucide-react-native';
import { Button, useThemeColor } from 'heroui-native';
import { api } from '@/lib/himilo';
import { bilt } from '@/lib/bilt';
import { useHospital } from '@/lib/hospitalSession';
import { Action, Field, Problem, useAction, useRemote } from './HospitalUI';

const rawCampus: unknown = require('../assets/himilo-campus.png');
const campus = typeof rawCampus === 'number' ? rawCampus : undefined;
const rawCampusSource =
  rawCampus &&
  typeof rawCampus === 'object' &&
  'uri' in rawCampus &&
  typeof rawCampus.uri === 'string'
    ? { uri: rawCampus.uri }
    : undefined;
type SetupStatus = { open: boolean; completed: boolean; locked: boolean };
const validStatus = (value: SetupStatus) =>
  typeof value?.open === 'boolean' &&
  typeof value.completed === 'boolean' &&
  typeof value.locked === 'boolean';
export function HospitalLogin() {
  const { width } = useWindowDimensions();
  const desktop = width >= 820;
  const [setup, setSetup] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [created, setCreated] = useState(false);
  const { offline } = useHospital();
  const op = useAction();
  const status = useRemote<SetupStatus>('setup.status', {}, !offline, validStatus);
  const [accent, accentText, muted] = useThemeColor(['accent', 'accent-foreground', 'muted']);
  const submit = () =>
    void op.run(async () => {
      if (setup) {
        await api('setup.create', { code, email, password, full_name: name });
        setCode('');
        setPassword('');
        setSetup(false);
        setCreated(true);
        status.reload();
        return;
      }
      const { error } = await bilt.auth.signInWithPassword({ email: email.trim(), password });
      if (error)
        throw Error(error.status === 400 ? 'Check your staff email and password.' : error.message);
      setPassword('');
    }, setup);
  return (
    <KeyboardAvoidingView
      className="bg-background flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1 }}>
        <View className="flex-1" style={{ flexDirection: desktop ? 'row' : 'column' }}>
          <View
            style={{
              backgroundColor: '#101B18',
              flex: desktop ? 0.98 : undefined,
              minHeight: desktop ? 580 : 232,
            }}
            className="relative justify-between overflow-hidden px-7 py-7 md:px-12 md:py-10"
          >
            <Image
              source={campus ?? rawCampusSource}
              resizeMode="cover"
              accessibilityIgnoresInvertColors
              style={{
                position: 'absolute',
                width: '100%',
                height: '100%',
                resizeMode: 'cover',
                opacity: 0.62,
                top: 0,
                left: 0,
              }}
            />
            <View className="flex-row items-center gap-3">
              <View
                style={{ backgroundColor: '#19C995' }}
                className="size-11 items-center justify-center rounded-xl"
              >
                <Cross color="#101B18" size={24} strokeWidth={2.4} />
              </View>
              <View>
                <Text className="text-[17px] font-bold tracking-wider text-white">
                  HIMILO HOSPITAL
                </Text>
                <Text className="text-xs font-semibold text-[#BAE9D8]">HIMILO GLOBAL TECH</Text>
              </View>
            </View>
            <View className="gap-3 py-6">
              <Text
                accessibilityRole="header"
                className="max-w-[500px] text-[37px] leading-tight font-bold tracking-tight text-white md:text-[56px]"
              >
                Hospital management system
              </Text>
              {desktop && (
                <View className="flex-row items-center gap-2">
                  <Activity color="#19C995" size={19} />
                  <Text className="text-base text-[#CFF2E6]">
                    Clinical and administrative workspace
                  </Text>
                </View>
              )}
            </View>
            {desktop && (
              <Text className="text-sm font-semibold text-[#BAE9D8]">
                Powered by HIMILO GLOBAL TECH
              </Text>
            )}
          </View>
          <View className="bg-surface flex-1 items-center justify-center px-6 py-9 md:px-12">
            <View className="w-full max-w-[412px] gap-5">
              <View className="gap-3">
                <View className="flex-row items-center gap-2">
                  <LockKeyhole size={16} color={accent} />
                  <Text className="text-accent text-sm font-semibold">Staff access</Text>
                </View>
                <Text
                  accessibilityRole="header"
                  className="text-foreground text-[34px] leading-tight font-bold tracking-tight"
                >
                  {setup ? 'Set up Super Admin' : 'Sign in'}
                </Text>
              </View>
              {offline && (
                <Problem error="You're offline. Check your connection before signing in." />
              )}
              <Problem error={op.error} />
              {created && (
                <Text className="text-accent text-sm font-semibold">
                  Super Admin created. Sign in with your new account.
                </Text>
              )}
              {setup && (
                <Field
                  label="Full name"
                  value={name}
                  onChangeText={setName}
                  autoComplete="name"
                  maxLength={120}
                />
              )}
              <Field
                label="Staff email"
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                maxLength={254}
              />
              <Field
                label="Password"
                value={password}
                onChangeText={setPassword}
                secureTextEntry
                autoComplete={setup ? 'new-password' : 'current-password'}
                autoCapitalize="none"
                onSubmitEditing={!setup ? submit : undefined}
              />
              {setup && (
                <Field
                  label="One-time setup code"
                  value={code}
                  onChangeText={setCode}
                  secureTextEntry
                  autoCapitalize="none"
                  autoCorrect={false}
                  autoComplete="off"
                  importantForAutofill="no"
                  maxLength={256}
                />
              )}
              <Button
                onPress={submit}
                isDisabled={
                  op.busy ||
                  offline ||
                  !email.trim() ||
                  !password ||
                  (setup && (!name.trim() || !code))
                }
              >
                <Button.Label>
                  {op.busy ? 'Please wait…' : setup ? 'Create Super Admin' : 'Sign in'}
                </Button.Label>
                {!op.busy && <ArrowRight size={17} color={accentText} />}
              </Button>
              {setup ? (
                <Action
                  variant="tertiary"
                  disabled={op.busy}
                  onPress={() => {
                    setSetup(false);
                    setCode('');
                    setPassword('');
                    op.clear();
                  }}
                >
                  Back to sign in
                </Action>
              ) : (
                status.data?.open && (
                  <Action
                    variant="secondary"
                    onPress={() => {
                      setSetup(true);
                      setPassword('');
                      op.clear();
                    }}
                  >
                    First-time setup
                  </Action>
                )
              )}
              {status.data?.locked && (
                <Problem error="Initial setup is locked. Contact your deployment administrator." />
              )}
              {!offline && <Problem error={status.error} retry={status.reload} />}
              <View className="border-border flex-row items-center gap-2 border-t pt-4">
                <LockKeyhole color={muted} size={15} />
                <Text className="text-muted flex-1 text-sm">Authorized hospital staff only</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
