import { useState } from 'react';
import { Link, router } from 'expo-router';
import { Text, View, useWindowDimensions } from 'react-native';
import { Button, PressableFeedback, useThemeColor } from 'heroui-native';
import {
  ArrowUpRight,
  BedDouble,
  Bell,
  CalendarDays,
  ClipboardList,
  HeartPulse,
  Users,
  Wallet,
} from 'lucide-react-native';
import { Action, Notice, Page, Panel, Problem, Skeleton, useRemote } from '@/components/HospitalUI';
import { clockLabel, dayLabel, type Appointment, type Patient } from '@/lib/himilo';
import { useHospital } from '@/lib/hospitalSession';

type Dashboard = {
  patients: number | null;
  doctors: number | null;
  beds: number | null;
  revenue: number | null;
  todayCount: number | null;
  analytics: { date: string; count: number }[] | null;
  recent: Patient[];
  appointments: Pick<Appointment, 'id' | 'starts_at' | 'status' | 'patients' | 'staff'>[];
  notifications: { id: string; title: string; created_at: string }[];
};
const modules = [
  { href: '/patients', label: 'Patients', icon: Users, permission: 'patients.read' },
  {
    href: '/appointments',
    label: 'Appointments',
    icon: CalendarDays,
    permission: 'appointments.read',
  },
  { href: '/records', label: 'Patient records', icon: ClipboardList, permission: 'records.read' },
] as const;
const fmt = new Intl.NumberFormat('en-US');
export default function DashboardScreen() {
  const { profile } = useHospital();
  const [date] = useState(() => new Date().toISOString());
  const [selectedDay, setSelectedDay] = useState<string>();
  const { width } = useWindowDimensions();
  const wide = width >= 1000;
  const [accent, muted] = useThemeColor(['accent', 'muted']);
  const { data, error, loading, reload } = useRemote<Dashboard>('dashboard');
  const stats = data
    ? [
        { label: 'Total patients', value: data.patients, icon: Users },
        { label: 'Active doctors', value: data.doctors, icon: HeartPulse },
        { label: "Today's appointments", value: data.todayCount, icon: CalendarDays },
        { label: 'Available beds', value: data.beds, icon: BedDouble },
        { label: 'Revenue this month', value: data.revenue, icon: Wallet },
      ].filter((s) => s.value !== null)
    : [];
  const links = modules.filter((item) => profile?.permissions.includes(item.permission));
  const max = Math.max(1, ...(data?.analytics?.map((b) => b.count) ?? []));
  return (
    <Page
      title="Dashboard"
      action={
        <View className="flex-row items-center gap-2">
          <CalendarDays color={muted} size={16} />
          <Text className="text-muted text-sm">{dayLabel(date)}</Text>
          <Action small variant="secondary" onPress={reload}>
            Refresh
          </Action>
        </View>
      }
    >
      <View className="rounded-2xl px-5 py-6 md:px-7" style={{ backgroundColor: '#101B18' }}>
        <Text className="text-2xl font-bold tracking-tight text-white md:text-3xl">
          Welcome, {profile?.full_name.split(/\s+/)[0]}
        </Text>
        <Text className="mt-2 text-sm text-[#BAE9D8]">HIMILO Hospital workspace</Text>
      </View>
      {loading && <Skeleton />}
      <Problem error={error} retry={reload} />
      {data && (
        <>
          {stats.length > 0 && (
            <View className="flex-row flex-wrap gap-3">
              {stats.map(({ label, icon: Icon, value }) => (
                <View key={label} style={{ flexGrow: 1, flexBasis: wide ? 126 : 124 }}>
                  <Panel>
                    <View className="gap-3">
                      <Icon size={20} color={accent} strokeWidth={1.8} />
                      <Text className="text-foreground text-3xl font-bold tracking-tight">
                        {fmt.format(value ?? 0)}
                      </Text>
                      <Text className="text-muted text-sm font-semibold">{label}</Text>
                    </View>
                  </Panel>
                </View>
              ))}
            </View>
          )}
          {links.length > 0 && (
            <Panel title="Quick access">
              <View className="flex-row flex-wrap gap-2">
                {links.map(({ href, label, icon: Icon }) => (
                  <Link key={href} href={href} asChild>
                    <Button variant="secondary" size="sm">
                      <Icon size={16} color={accent} />
                      <Button.Label>{label}</Button.Label>
                      <ArrowUpRight size={13} color={accent} />
                    </Button>
                  </Link>
                ))}
              </View>
            </Panel>
          )}
          <View style={{ flexDirection: wide ? 'row' : 'column' }} className="gap-4">
            <View style={{ flex: wide ? 1.45 : undefined }} className="gap-4">
              {data.analytics && (
                <Panel title="Patient registrations">
                  <Text className="text-muted text-sm">
                    {selectedDay
                      ? dayLabel(`${selectedDay}T12:00:00Z`)
                      : 'Last 7 days · Mogadishu time'}
                  </Text>
                  <View className="flex-row items-end gap-2">
                    {data.analytics.map((b) => (
                      <PressableFeedback
                        key={b.date}
                        className="flex-1 items-center gap-2 rounded-xl"
                        accessibilityRole="button"
                        accessibilityState={{ selected: selectedDay === b.date }}
                        onPress={() => setSelectedDay(b.date)}
                        accessibilityLabel={`${dayLabel(`${b.date}T12:00:00Z`)}: ${b.count} ${b.count === 1 ? 'registration' : 'registrations'}`}
                      >
                        <Text className="text-foreground text-xs font-semibold">{b.count}</Text>
                        <View
                          className="bg-default w-full justify-end rounded-lg"
                          style={{ height: 120 }}
                        >
                          <View
                            className="bg-accent rounded-lg"
                            style={{ height: b.count ? Math.max(4, (b.count / max) * 120) : 0 }}
                          />
                        </View>
                        <Text
                          className={
                            selectedDay === b.date
                              ? 'text-accent text-xs font-bold'
                              : 'text-muted text-xs'
                          }
                        >
                          {b.date.slice(-2)}
                        </Text>
                      </PressableFeedback>
                    ))}
                  </View>
                </Panel>
              )}
              {profile?.permissions.includes('patients.read') && (
                <Panel title="Recently registered">
                  <>
                    {data.recent.length ? (
                      data.recent.map((p) => (
                        <View
                          key={p.id}
                          className="border-border flex-row justify-between gap-3 border-b py-2"
                        >
                          <View className="min-w-0 flex-1">
                            <Text className="text-foreground font-semibold">{p.full_name}</Text>
                            <Text className="text-muted text-xs">MRN {p.mrn}</Text>
                          </View>
                          <Text className="text-muted text-xs">{dayLabel(p.created_at)}</Text>
                        </View>
                      ))
                    ) : (
                      <Notice
                        text="New patient registrations will appear here."
                        action="Open patients"
                        onPress={() => router.navigate('/patients')}
                      />
                    )}
                  </>
                </Panel>
              )}
            </View>
            <View className="gap-4" style={{ flex: wide ? 1 : undefined }}>
              {profile?.permissions.includes('appointments.read') && (
                <Panel title="Today's appointments">
                  {data.appointments.length ? (
                    data.appointments.map((a) => (
                      <View key={a.id} className="border-border flex-row gap-3 border-b py-2">
                        <Text className="text-accent font-semibold">{clockLabel(a.starts_at)}</Text>
                        <View className="min-w-0 flex-1">
                          <Text className="text-foreground font-semibold">
                            {a.patients?.full_name}
                          </Text>
                          <Text className="text-muted text-xs">{a.staff?.full_name}</Text>
                        </View>
                      </View>
                    ))
                  ) : (
                    <Notice
                      text="No appointments today."
                      action="Open appointments"
                      onPress={() => router.navigate('/appointments')}
                    />
                  )}
                </Panel>
              )}
              <Panel title="Important notifications" side={<Bell size={18} color={accent} />}>
                {data.notifications.length ? (
                  data.notifications.map((n) => (
                    <View key={n.id} className="border-border gap-1 border-b py-2">
                      <Text className="text-foreground font-semibold">{n.title}</Text>
                      <Text className="text-muted text-xs">{dayLabel(n.created_at)}</Text>
                    </View>
                  ))
                ) : (
                  <Notice text="No important notifications." />
                )}
              </Panel>
            </View>
          </View>
        </>
      )}
    </Page>
  );
}
