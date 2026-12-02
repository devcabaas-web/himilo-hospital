import { useState } from 'react';
import { Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
import { HospitalDate } from '@/components/HospitalDate';
import { HospitalChoice } from '@/components/HospitalChoice';
import {
  Action,
  Confirm,
  Field,
  Notice,
  Page,
  PageButtons,
  Panel,
  Problem,
  selectFeedback,
  Skeleton,
  useAction,
  useRemote,
} from '@/components/HospitalUI';
import {
  api,
  clockLabel,
  dayLabel,
  statuses,
  type Appointment,
  type Directory,
  type Patient,
  type Status,
} from '@/lib/himilo';
import { useHospital } from '@/lib/hospitalSession';

export default function AppointmentsScreen() {
  const { profile } = useHospital();
  return profile?.permissions.includes('appointments.read') ? (
    <Appointments />
  ) : (
    <Redirect href="/" />
  );
}
function Appointments() {
  const { profile, offline } = useHospital();
  const write = profile?.permissions.includes('appointments.write');
  const [today, setToday] = useState(false);
  const [filter, setFilter] = useState<Status | undefined>();
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Appointment | null | undefined>();
  const [cancel, setCancel] = useState<string | null>(null);
  const op = useAction();
  const rows = useRemote<Appointment[]>('appointments.list', { today, status: filter, page });
  const clear = () => {
    setFilter(undefined);
    setToday(false);
    setPage(0);
  };
  const statusChange = (a: Appointment, status: Status) =>
    void op.run(async () => {
      await api('appointments.save', { ...a, status });
      setCancel(null);
      rows.reload();
    });
  return (
    <Page
      title="Appointments"
      action={
        write &&
        editing === undefined && (
          <Action
            disabled={offline}
            onPress={() => {
              op.clear();
              setEditing(null);
            }}
          >
            New appointment
          </Action>
        )
      }
    >
      {editing !== undefined ? (
        <AppointmentForm
          key={editing?.id ?? 'new'}
          current={editing}
          close={() => setEditing(undefined)}
          done={() => {
            setEditing(undefined);
            clear();
            rows.reload();
          }}
        />
      ) : (
        <Panel title="Appointment schedule">
          <View className="flex-row flex-wrap gap-2">
            <Action
              small
              variant={today ? 'primary' : 'secondary'}
              onPress={() => {
                selectFeedback();
                setToday((t) => !t);
                setPage(0);
              }}
            >
              Today
            </Action>
            {(['scheduled', 'checked_in', 'completed', 'cancelled'] satisfies Status[]).map((s) => (
              <Action
                key={s}
                small
                variant={s === filter ? 'primary' : 'secondary'}
                onPress={() => {
                  selectFeedback();
                  setFilter(filter === s ? undefined : s);
                  setPage(0);
                }}
              >
                {statuses[s]}
              </Action>
            ))}
          </View>
          {rows.loading && <Skeleton />}
          <Problem error={rows.error} retry={rows.reload} />
          <Problem error={op.error} />
          {rows.data && (
            <>
              {rows.data.slice(0, 20).map((a) => (
                <Animated.View
                  key={a.id}
                  entering={FadeIn}
                  exiting={FadeOut}
                  className="border-border gap-2 border-b pb-3"
                >
                  <View className="flex-row justify-between gap-2">
                    <View className="flex-1">
                      <Text className="text-foreground text-base font-bold">
                        {a.patients?.full_name}
                      </Text>
                      <Text className="text-muted text-sm">
                        {a.staff?.full_name} · {a.reason}
                      </Text>
                      <Text className="text-muted text-sm">
                        {dayLabel(a.starts_at)} · {clockLabel(a.starts_at)}–{clockLabel(a.ends_at)}{' '}
                        EAT
                      </Text>
                    </View>
                    <Text className="text-accent text-xs font-semibold">{statuses[a.status]}</Text>
                  </View>
                  {write &&
                    ['scheduled', 'checked_in'].includes(a.status) &&
                    (cancel === a.id ? (
                      <Confirm
                        text="Cancel this appointment? The doctor’s time slot will be released."
                        action="Cancel appointment"
                        onCancel={() => setCancel(null)}
                        busy={op.busy}
                        disabled={offline}
                        onConfirm={() => statusChange(a, 'cancelled')}
                      />
                    ) : (
                      <View className="flex-row flex-wrap gap-2">
                        <Action
                          small
                          variant="secondary"
                          disabled={offline || op.busy}
                          onPress={() => {
                            op.clear();
                            setEditing(a);
                          }}
                        >
                          Edit
                        </Action>
                        <Action
                          small
                          variant="secondary"
                          disabled={offline || op.busy}
                          onPress={() =>
                            statusChange(a, a.status === 'scheduled' ? 'checked_in' : 'completed')
                          }
                        >
                          {a.status === 'scheduled' ? 'Check in' : 'Complete'}
                        </Action>
                        <Action
                          small
                          variant="tertiary"
                          disabled={offline || op.busy}
                          onPress={() => {
                            op.clear();
                            setCancel(a.id);
                          }}
                        >
                          Cancel visit
                        </Action>
                      </View>
                    ))}
                </Animated.View>
              ))}
              {!rows.data.length && (
                <Notice
                  text={
                    today || filter
                      ? 'No appointments match these filters.'
                      : 'Scheduled visits will appear here.'
                  }
                  action={
                    today || filter
                      ? 'Clear filters'
                      : write && !offline
                        ? 'New appointment'
                        : undefined
                  }
                  onPress={today || filter ? clear : () => setEditing(null)}
                />
              )}
              <PageButtons page={page} more={rows.data.length > 20} setPage={setPage} />
            </>
          )}
        </Panel>
      )}
    </Page>
  );
}
function AppointmentForm({
  current,
  close,
  done,
}: {
  current: Appointment | null;
  close: () => void;
  done: () => void;
}) {
  const { offline } = useHospital();
  const [patient, setPatient] = useState<Pick<Patient, 'id' | 'full_name'> | null>(
    current
      ? { id: current.patient_id, full_name: current.patients?.full_name ?? 'Selected patient' }
      : null,
  );
  const [doctor, setDoctor] = useState<Directory | null>(
    current
      ? {
          id: current.doctor_id,
          full_name: current.staff?.full_name ?? 'Selected doctor',
          role: 'doctor',
        }
      : null,
  );
  const [start, setStart] = useState(() =>
    current
      ? new Date(current.starts_at)
      : new Date(Math.ceil((Date.now() + 3600000) / 900000) * 900000),
  );
  const [end, setEnd] = useState(() =>
    current ? new Date(current.ends_at) : new Date(start.getTime() + 1800000),
  );
  const [reason, setReason] = useState(current?.reason ?? '');
  const op = useAction();
  const change = (d: Date) => {
    selectFeedback();
    setEnd(new Date(d.getTime() + Math.max(15 * 60000, end.getTime() - start.getTime())));
    setStart(d);
  };
  const save = () => {
    if (!patient || !doctor || reason.trim().length < 2) {
      op.reject('Select a patient and doctor, and enter a reason.');
      return;
    }
    void op.run(async () => {
      await api('appointments.save', {
        id: current?.id,
        patient_id: patient.id,
        doctor_id: doctor.id,
        reason,
        starts_at: start.toISOString(),
        ends_at: end.toISOString(),
        status: current?.status ?? 'scheduled',
      });
      done();
    });
  };
  return (
    <Panel title={current ? 'Edit appointment' : 'New appointment'}>
      <HospitalChoice<Pick<Patient, 'id' | 'full_name'>>
        label="Patient"
        action="patients.list"
        selected={patient}
        onSelect={setPatient}
      />
      <HospitalChoice<Directory>
        label="Doctor"
        action="directory"
        selected={doctor}
        filter={(s) => s.role === 'doctor'}
        onSelect={setDoctor}
      />
      <Text className="text-muted text-sm">
        Times use your device’s time zone. The schedule is displayed in Mogadishu time.
      </Text>
      <HospitalDate label="Date" value={start} onChange={change} />
      <HospitalDate label="Start time" mode="time" value={start} onChange={change} />
      <HospitalDate
        label="End time"
        mode="time"
        value={end}
        onChange={(d) => {
          selectFeedback();
          setEnd(d);
        }}
      />
      <Field label="Reason for visit" value={reason} onChangeText={setReason} maxLength={200} />
      <Problem error={op.error} />
      <View className="flex-row flex-wrap gap-2">
        <Action disabled={offline} busy={op.busy} onPress={save}>
          Save appointment
        </Action>
        <Action variant="secondary" disabled={op.busy} onPress={close}>
          Cancel
        </Action>
      </View>
    </Panel>
  );
}
