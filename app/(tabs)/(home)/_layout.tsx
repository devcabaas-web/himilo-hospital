import { Link, Tabs, usePathname } from 'expo-router';
import { Text, View, useWindowDimensions } from 'react-native';
import { Avatar, Button, useThemeColor } from 'heroui-native';
import {
  Activity,
  CalendarDays,
  ClipboardList,
  Cross,
  LayoutDashboard,
  LogOut,
  Moon,
  Sun,
  Users,
  ShieldCheck,
} from 'lucide-react-native';
import { Uniwind, useUniwind } from 'uniwind';
import { Screen } from '@/components/ui/Screen';
import { HospitalLogin } from '@/components/HospitalLogin';
import { HospitalAccountSettings } from '@/components/HospitalAccountSettings';
import { Action, Problem, selectFeedback, Skeleton, useAction } from '@/components/HospitalUI';
import { HospitalSession, useHospital } from '@/lib/hospitalSession';
import { roles } from '@/lib/himilo';

const destinations = [
  { name: 'index', href: '/', label: 'Dashboard', tab: 'Home', icon: LayoutDashboard },
  {
    name: 'patients',
    href: '/patients',
    label: 'Patients',
    tab: 'Patients',
    icon: Users,
    permission: 'patients.read',
  },
  {
    name: 'appointments',
    href: '/appointments',
    label: 'Appointments',
    tab: 'Visits',
    icon: CalendarDays,
    permission: 'appointments.read',
  },
  {
    name: 'records',
    href: '/records',
    label: 'Patient records',
    tab: 'Records',
    icon: ClipboardList,
    permission: 'records.read',
  },
  {
    name: 'staff',
    href: '/staff',
    label: 'Staff access',
    tab: 'Staff',
    icon: ShieldCheck,
    permission: 'staff',
  },
] as const;

function Workspace() {
  const { profile, session, loading, error, refresh, logout, offline } = useHospital();
  const { width } = useWindowDimensions();
  const desktop = width >= 940;
  const { theme } = useUniwind();
  const path = usePathname();
  const op = useAction();
  const [background, surface, foreground, border, accent, muted] = useThemeColor([
    'background',
    'surface',
    'foreground',
    'border',
    'accent',
    'muted',
  ]);
  const ThemeIcon = theme === 'dark' ? Sun : Moon;
  const toggle = () => {
    selectFeedback();
    Uniwind.setTheme(theme === 'dark' ? 'light' : 'dark');
  };
  const exit = () => void op.run(logout, false);
  if (loading)
    return (
      <Screen>
        <View className="mx-auto w-full max-w-[480px] p-6">
          <Skeleton />
        </View>
      </Screen>
    );
  if (!session)
    return (
      <Screen>
        <HospitalLogin />
      </Screen>
    );
  if (!profile)
    return (
      <Screen>
        <View className="mx-auto w-full max-w-[480px] gap-4 p-6">
          <View className="flex-row items-center justify-between gap-2">
            <Text className="text-foreground text-2xl font-bold">Staff access</Text>
            <HospitalAccountSettings key={session.user.id} offline={offline} />
          </View>
          <Problem error={error} retry={refresh} />
          <Problem error={op.error} />
          <Action disabled={offline} busy={op.busy} onPress={exit}>
            Sign out
          </Action>
        </View>
      </Screen>
    );
  return (
    <Screen>
      <View className="flex-1 flex-row">
        {desktop && (
          <View style={{ backgroundColor: '#101B18', width: 236 }} className="gap-7 px-4 py-6">
            <View className="flex-row items-center gap-2">
              <View
                style={{ backgroundColor: '#19C995' }}
                className="size-9 items-center justify-center rounded-lg"
              >
                <Cross size={21} color="#101B18" />
              </View>
              <View>
                <Text className="text-sm font-bold tracking-wide text-white">HIMILO HOSPITAL</Text>
                <Text className="text-xs font-semibold text-[#BAE9D8]">HIMILO GLOBAL TECH</Text>
              </View>
            </View>
            <View className="flex-1 gap-1">
              {destinations
                .filter(
                  (item) =>
                    !('permission' in item) || profile.permissions.includes(item.permission),
                )
                .map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} asChild>
                    <Button
                      variant="ghost"
                      className="justify-start rounded-xl"
                      style={{ backgroundColor: href === path ? '#214137' : 'transparent' }}
                    >
                      <Icon
                        size={19}
                        color={href === path ? '#19C995' : '#C9DFD8'}
                        strokeWidth={1.8}
                      />
                      <Button.Label className="text-white">{label}</Button.Label>
                    </Button>
                  </Link>
                ))}
            </View>
            <View className="flex-row items-center gap-2">
              <Activity size={16} color="#19C995" />
              <Text className="text-xs font-semibold text-[#BAE9D8]">Hospital workspace</Text>
            </View>
          </View>
        )}
        <View className="flex-1">
          <View className="border-border bg-surface flex-row items-center justify-between gap-2 border-b px-3 py-2 md:px-6">
            <View className="flex-1 flex-row items-center gap-2">
              <Avatar size="sm" alt={profile.full_name}>
                <Avatar.Fallback>
                  {profile.full_name
                    .trim()
                    .split(/\s+/)
                    .slice(0, 2)
                    .map((x) => x[0])
                    .join('')
                    .toUpperCase()}
                </Avatar.Fallback>
              </Avatar>
              <View className="flex-1">
                <Text numberOfLines={1} className="text-foreground font-bold">
                  {profile.full_name}
                </Text>
                <Text numberOfLines={1} className="text-muted text-xs">
                  {roles[profile.role]}
                </Text>
              </View>
            </View>
            <Button
              variant="ghost"
              size="sm"
              isIconOnly
              accessibilityLabel="Switch appearance"
              onPress={toggle}
            >
              <ThemeIcon size={19} color={foreground} />
            </Button>
            <HospitalAccountSettings key={session.user.id} role={profile.role} offline={offline} />
            <Button
              variant="ghost"
              size="sm"
              isIconOnly
              accessibilityLabel="Sign out"
              isDisabled={op.busy || offline}
              onPress={exit}
            >
              <LogOut size={19} color={foreground} />
            </Button>
          </View>
          <Problem error={op.error} />
          <Tabs
            backBehavior="history"
            screenOptions={{
              headerShown: false,
              sceneStyle: { backgroundColor: background },
              tabBarStyle: {
                display: desktop ? 'none' : 'flex',
                backgroundColor: surface,
                borderTopColor: border,
                elevation: 0,
                shadowOpacity: 0,
                shadowRadius: 0,
                shadowColor: surface,
              },
              tabBarActiveTintColor: accent,
              tabBarInactiveTintColor: muted,
              tabBarLabelStyle: { fontSize: 11 },
            }}
          >
            {destinations.map((item) => {
              const Icon = item.icon;
              return (
                <Tabs.Screen
                  key={item.name}
                  name={item.name}
                  listeners={({ navigation }) => ({
                    tabPress: () => {
                      if (!navigation.isFocused()) selectFeedback();
                    },
                  })}
                  options={{
                    title: item.tab,
                    href:
                      !('permission' in item) || profile.permissions.includes(item.permission)
                        ? item.href
                        : null,
                    tabBarIcon: ({ color, size }) => (
                      <Icon color={color} size={size} strokeWidth={1.8} />
                    ),
                  }}
                />
              );
            })}
          </Tabs>
        </View>
      </View>
    </Screen>
  );
}
export default function HomeLayout() {
  return (
    <HospitalSession>
      <Workspace />
    </HospitalSession>
  );
}
