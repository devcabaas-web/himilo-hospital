import { useState } from 'react';
import { Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import { Switch } from 'heroui-native';
import type { Tables } from '@biltme/backend';
import {
  Action,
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
  dayLabel,
  permissionLabels,
  rolePermissions,
  roles,
  type Role,
  type Staff,
} from '@/lib/himilo';
import { useHospital } from '@/lib/hospitalSession';
export default function StaffScreen() {
  const { profile } = useHospital();
  return profile?.permissions.includes('staff') ? <StaffWorkspace /> : <Redirect href="/" />;
}
function StaffWorkspace() {
  const { offline } = useHospital();
  const [audit, setAudit] = useState(false);
  const [page, setPage] = useState(0);
  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState<Staff | null | undefined>();
  const users = useRemote<Staff[]>('staff.list', { page, search }, !audit);
  const events = useRemote<Tables<'hospital_audit'>[]>('staff.audit', { page }, audit);
  return (
    <Page
      title="Staff access"
      action={
        editing === undefined &&
        !audit && (
          <Action disabled={offline} onPress={() => setEditing(null)}>
            Create staff account
          </Action>
        )
      }
    >
      {editing !== undefined ? (
        <StaffForm
          current={editing}
          close={() => setEditing(undefined)}
          done={() => {
            setEditing(undefined);
            setPage(0);
            users.reload();
          }}
        />
      ) : (
        <>
          <View className="flex-row gap-2">
            <Action
              small
              variant={audit ? 'secondary' : 'primary'}
              onPress={() => {
                selectFeedback();
                setPage(0);
                setAudit(false);
              }}
            >
              Staff directory
            </Action>
            <Action
              small
              variant={audit ? 'primary' : 'secondary'}
              onPress={() => {
                selectFeedback();
                setPage(0);
                setAudit(true);
              }}
            >
              Audit log
            </Action>
          </View>
          {audit ? (
            <Panel title="Audit log">
              {events.loading && <Skeleton />}
              <Problem error={events.error} retry={events.reload} />
              {events.data && (
                <>
                  {events.data.slice(0, 20).map((e) => (
                    <View key={e.id} className="border-border gap-1 border-b pb-3">
                      <Text className="text-foreground font-bold">
                        {e.resource.replaceAll('_', ' ')} · {e.event.replaceAll('_', ' ')}
                      </Text>
                      <Text className="text-muted text-xs">
                        {dayLabel(e.created_at)} · {e.actor_id ?? 'System'}
                      </Text>
                      <Text className="text-muted text-xs">
                        {e.resource_ids.length} {e.resource_ids.length === 1 ? 'entry' : 'entries'}{' '}
                        referenced
                      </Text>
                    </View>
                  ))}
                  {!events.data.length && (
                    <Notice text="Access and change events will appear here." />
                  )}
                  <PageButtons page={page} more={events.data.length > 20} setPage={setPage} />
                </>
              )}
            </Panel>
          ) : (
            <Panel title="Staff directory">
              <Field
                label="Search by name"
                value={search}
                onChangeText={(q) => {
                  setSearch(q);
                  setPage(0);
                }}
              />
              {users.loading && <Skeleton />}
              <Problem error={users.error} retry={users.reload} />
              {users.data && (
                <>
                  {users.data.slice(0, 20).map((u) => (
                    <View
                      key={u.id}
                      className="border-border flex-row flex-wrap items-center justify-between gap-2 border-b pb-3"
                    >
                      <View className="flex-1">
                        <Text className="text-foreground font-bold">{u.full_name}</Text>
                        <Text className="text-muted text-sm">
                          {roles[u.role]} · {u.active ? 'Active' : 'Suspended'}
                        </Text>
                        <Text className="text-muted text-xs">{u.email}</Text>
                      </View>
                      {u.role !== 'super_admin' && (
                        <Action
                          small
                          variant="secondary"
                          disabled={offline}
                          onPress={() => setEditing(u)}
                        >
                          Manage
                        </Action>
                      )}
                    </View>
                  ))}
                  {!users.data.length && (
                    <Notice
                      text={
                        search ? 'No staff match this search.' : 'Staff accounts will appear here.'
                      }
                      action={
                        search ? 'Clear search' : !offline ? 'Create staff account' : undefined
                      }
                      onPress={() => {
                        if (search) {
                          setSearch('');
                          setPage(0);
                        } else setEditing(null);
                      }}
                    />
                  )}
                  <PageButtons page={page} more={users.data.length > 20} setPage={setPage} />
                </>
              )}
            </Panel>
          )}
        </>
      )}
    </Page>
  );
}
function StaffForm({
  current,
  close,
  done,
}: {
  current: Staff | null;
  close: () => void;
  done: () => void;
}) {
  const { offline } = useHospital();
  const [name, setName] = useState(current?.full_name ?? '');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<Role>(current?.role ?? 'receptionist');
  const [active, setActive] = useState(current?.active ?? true);
  const [blocked, setBlocked] = useState(current?.blocked_permissions ?? []);
  const op = useAction();
  return (
    <Panel title={current ? 'Manage staff account' : 'Create staff account'}>
      <Field label="Full name" value={name} onChangeText={setName} maxLength={120} />
      {!current && (
        <>
          <Field
            label="Staff email"
            value={email}
            onChangeText={setEmail}
            autoCapitalize="none"
            keyboardType="email-address"
            maxLength={254}
          />
          <Field
            label="Initial password (at least 12 characters)"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="new-password"
          />
        </>
      )}
      <Text className="text-foreground font-semibold">Role</Text>
      <View className="flex-row flex-wrap gap-2">
        {(
          [
            'administrator',
            'doctor',
            'nurse',
            'receptionist',
            'pharmacist',
            'laboratory',
            'accountant',
          ] satisfies Role[]
        ).map((r) => (
          <Action
            key={r}
            small
            variant={r === role ? 'primary' : 'secondary'}
            onPress={() => {
              selectFeedback();
              if (r !== role) {
                setRole(r);
                setBlocked([]);
              }
            }}
          >
            {roles[r]}
          </Action>
        ))}
      </View>
      {current && (
        <View className="flex-row items-center justify-between gap-2">
          <Text className="text-foreground flex-1 font-semibold">Account active</Text>
          <Switch
            isSelected={active}
            accessibilityLabel="Account active"
            onSelectedChange={(v) => {
              selectFeedback();
              setActive(v);
            }}
          />
        </View>
      )}
      <Text className="text-foreground font-semibold">Role permissions</Text>
      {(rolePermissions[role] ?? []).map((p) => (
        <View key={p} className="flex-row items-center justify-between gap-2">
          <Text className="text-foreground flex-1 text-sm">{permissionLabels[p]}</Text>
          <Switch
            isSelected={!blocked.includes(p)}
            accessibilityLabel={permissionLabels[p]}
            onSelectedChange={(v) => {
              selectFeedback();
              setBlocked((old) => (v ? old.filter((x) => x !== p) : [...old, p]));
            }}
          />
        </View>
      ))}
      {!rolePermissions[role] && (
        <Text className="text-muted text-sm">
          This role has no clinical or administrative permissions in this release.
        </Text>
      )}
      <Problem error={op.error} />
      <View className="flex-row flex-wrap gap-2">
        <Action
          busy={op.busy}
          disabled={offline}
          onPress={() =>
            void op.run(async () => {
              await api('staff.save', {
                id: current?.id,
                full_name: name,
                email,
                password,
                role,
                active,
                blocked_permissions: blocked,
              });
              setPassword('');
              done();
            })
          }
        >
          Save account
        </Action>
        <Action variant="secondary" disabled={op.busy} onPress={close}>
          Cancel
        </Action>
      </View>
    </Panel>
  );
}
