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
import { api, dayLabel, localDate, type Directory, type Patient } from '@/lib/himilo';
import { useHospital } from '@/lib/hospitalSession';

export default function PatientsScreen() {
  const { profile } = useHospital();
  return profile?.permissions.includes('patients.read') ? <Patients /> : <Redirect href="/" />;
}
function Patients() {
  const { profile, offline } = useHospital();
  const can = (p: string) => profile?.permissions.includes(p);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<Patient | null | undefined>();
  const [archiving, setArchiving] = useState<Patient | null>(null);
  const op = useAction();
  const rows = useRemote<Patient[]>('patients.list', { search, page });
  const close = () => {
    setEditing(undefined);
    op.clear();
  };
  return (
    <Page
      title="Patients"
      action={
        can('patients.write') &&
        editing === undefined && (
          <Action
            disabled={offline}
            onPress={() => {
              op.clear();
              setEditing(null);
            }}
          >
            Register patient
          </Action>
        )
      }
    >
      {editing !== undefined ? (
        <PatientForm
          key={editing?.id ?? 'new'}
          current={editing}
          close={close}
          done={() => {
            close();
            setPage(0);
            rows.reload();
          }}
        />
      ) : (
        <Panel title="Patient directory">
          <Field
            label="Search by name or MRN"
            value={search}
            onChangeText={(q) => {
              setSearch(q);
              setPage(0);
            }}
          />
          {rows.loading && <Skeleton />}
          <Problem error={rows.error} retry={rows.reload} />
          <Problem error={op.error} />
          {rows.data && (
            <>
              {rows.data.slice(0, 20).map((p) => (
                <Animated.View
                  key={p.id}
                  entering={FadeIn}
                  exiting={FadeOut}
                  className="border-border gap-2 border-b pb-3"
                >
                  <View className="flex-row justify-between gap-3">
                    <View className="flex-1">
                      <Text className="text-foreground text-base font-bold">{p.full_name}</Text>
                      <Text className="text-muted text-sm">
                        MRN {p.mrn} · {dayLabel(`${p.date_of_birth}T00:00:00Z`)}
                      </Text>
                    </View>
                    <Text className="text-muted text-sm">{p.phone}</Text>
                  </View>
                  {archiving?.id === p.id ? (
                    <Confirm
                      text="Archive this patient? Their medical history will be retained."
                      action="Archive patient"
                      onCancel={() => {
                        setArchiving(null);
                        op.clear();
                      }}
                      busy={op.busy}
                      disabled={offline}
                      onConfirm={() =>
                        void op.run(async () => {
                          await api('patients.archive', { id: p.id });
                          setArchiving(null);
                          rows.reload();
                        })
                      }
                    />
                  ) : (
                    <View className="flex-row flex-wrap gap-2">
                      {can('patients.write') && (
                        <Action
                          small
                          variant="secondary"
                          disabled={offline}
                          onPress={() => {
                            op.clear();
                            setEditing(p);
                          }}
                        >
                          Edit
                        </Action>
                      )}
                      {can('patients.assign') && can('patients.write') && (
                        <Action
                          small
                          variant="tertiary"
                          disabled={offline}
                          onPress={() => {
                            op.clear();
                            setArchiving(p);
                          }}
                        >
                          Archive
                        </Action>
                      )}
                    </View>
                  )}
                </Animated.View>
              ))}
              {!rows.data.length && (
                <Notice
                  text={
                    search
                      ? 'No patients match this search.'
                      : 'Registered patients will appear here.'
                  }
                  action={
                    search
                      ? 'Clear search'
                      : can('patients.write') && !offline
                        ? 'Register patient'
                        : undefined
                  }
                  onPress={() => {
                    if (search) {
                      setSearch('');
                      setPage(0);
                    } else setEditing(null);
                  }}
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
function PatientForm({
  current,
  close,
  done,
}: {
  current: Patient | null;
  close: () => void;
  done: () => void;
}) {
  const { profile, offline } = useHospital();
  const assign = profile?.permissions.includes('patients.assign');
  const [name, setName] = useState(current?.full_name ?? '');
  const [phone, setPhone] = useState(current?.phone ?? '');
  const [birth, setBirth] = useState<Date | undefined>(
    current ? new Date(`${current.date_of_birth}T12:00:00`) : undefined,
  );
  const [doctor, setDoctor] = useState<Directory | null | undefined>();
  const [nurse, setNurse] = useState<Directory | null | undefined>();
  const op = useAction();
  const [today] = useState(() => new Date());
  const save = () => {
    if (!birth || name.trim().length < 2) {
      op.reject('Enter a full name and select the date of birth.');
      return;
    }
    void op.run(async () => {
      await api('patients.save', {
        id: current?.id,
        full_name: name,
        phone,
        date_of_birth: localDate(birth),
        doctor_id: doctor === undefined ? current?.doctor_id : doctor?.id,
        nurse_id: nurse === undefined ? current?.nurse_id : nurse?.id,
      });
      done();
    });
  };
  return (
    <Panel title={current ? 'Edit patient' : 'Register patient'}>
      <Field label="Full name" value={name} onChangeText={setName} maxLength={120} />
      <Field
        label="Phone number"
        value={phone}
        onChangeText={setPhone}
        keyboardType="phone-pad"
        maxLength={24}
      />
      <HospitalDate
        label={birth ? 'Date of birth' : 'Date of birth (select and confirm)'}
        value={birth ?? new Date(2000, 0, 1)}
        maximumDate={today}
        onChange={(d) => {
          selectFeedback();
          setBirth(d);
        }}
      />
      {assign && (
        <>
          <HospitalChoice<Directory>
            label="Doctor"
            action="directory"
            filter={(r) => r.role === 'doctor'}
            selected={
              doctor === undefined && current?.doctor_id
                ? { id: current.doctor_id, full_name: 'Current doctor', role: 'doctor' }
                : doctor
            }
            onSelect={setDoctor}
          />
          <HospitalChoice<Directory>
            label="Nurse"
            action="directory"
            filter={(r) => r.role === 'nurse'}
            selected={
              nurse === undefined && current?.nurse_id
                ? { id: current.nurse_id, full_name: 'Current nurse', role: 'nurse' }
                : nurse
            }
            onSelect={setNurse}
          />
        </>
      )}
      <Problem error={op.error} />
      <View className="flex-row flex-wrap gap-2">
        <Action busy={op.busy} disabled={offline} onPress={save}>
          Save patient
        </Action>
        <Action variant="secondary" disabled={op.busy} onPress={close}>
          Cancel
        </Action>
      </View>
    </Panel>
  );
}
