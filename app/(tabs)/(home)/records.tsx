import { useState } from 'react';
import { Text, View } from 'react-native';
import { Redirect } from 'expo-router';
import Animated, { FadeIn, FadeOut } from 'react-native-reanimated';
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
  Skeleton,
  useAction,
  useRemote,
} from '@/components/HospitalUI';
import { api, dayLabel, type Patient, type RecordNote } from '@/lib/himilo';
import { useHospital } from '@/lib/hospitalSession';
export default function RecordsScreen() {
  const { profile } = useHospital();
  return profile?.permissions.includes('records.read') ? <Records /> : <Redirect href="/" />;
}
function Records() {
  const { profile, offline } = useHospital();
  const write = profile?.permissions.includes('records.write');
  const [selected, setSelected] = useState<Patient | null>(null);
  const id = selected?.id;
  const [page, setPage] = useState(0);
  const [editing, setEditing] = useState<RecordNote | null | undefined>();
  const [voiding, setVoiding] = useState<string | null>(null);
  const op = useAction();
  const rows = useRemote<RecordNote[]>('records.list', { patient_id: id, page }, !!id);
  return (
    <Page
      title="Patient records"
      action={
        id && write && rows.data && editing === undefined ? (
          <Action disabled={offline} onPress={() => setEditing(null)}>
            Add clinical note
          </Action>
        ) : null
      }
    >
      <Panel title="Patient selection">
        <HospitalChoice<Patient>
          label="Patient"
          action="patients.list"
          selected={selected}
          onSelect={(p) => {
            setSelected(p);
            setPage(0);
            setEditing(undefined);
            setVoiding(null);
            op.clear();
          }}
        />
      </Panel>
      {editing !== undefined && id ? (
        <NoteForm
          key={editing?.id ?? id}
          note={editing}
          id={id}
          cancel={() => setEditing(undefined)}
          done={() => {
            setEditing(undefined);
            setPage(0);
            rows.reload();
          }}
        />
      ) : (
        <Panel title="Clinical notes">
          {!id && <Notice text="Choose a patient to view their clinical notes." />}
          {rows.loading && <Skeleton />}
          <Problem error={rows.error} retry={rows.reload} />
          <Problem error={op.error} />
          {rows.data && (
            <>
              {rows.data.slice(0, 20).map((r) => (
                <Animated.View
                  key={r.id}
                  entering={FadeIn}
                  exiting={FadeOut}
                  className="border-border gap-2 border-b pb-3"
                >
                  <Text className="text-foreground text-base font-bold">{r.title}</Text>
                  <Text className="text-muted text-xs">
                    {dayLabel(r.created_at)}
                    {r.amended_at ? ` · Amended ${dayLabel(r.amended_at)}` : ''}
                  </Text>
                  <Text className="text-foreground text-[15px] leading-relaxed">{r.notes}</Text>
                  {write &&
                    r.author_id === profile?.id &&
                    (voiding === r.id ? (
                      <Confirm
                        text="Void this note? The original will be retained in the audit history."
                        action="Void note"
                        onCancel={() => setVoiding(null)}
                        busy={op.busy}
                        disabled={offline}
                        onConfirm={() =>
                          void op.run(async () => {
                            await api('records.void', { id: r.id, patient_id: id });
                            setVoiding(null);
                            rows.reload();
                          })
                        }
                      />
                    ) : (
                      <View className="flex-row gap-2">
                        <Action
                          small
                          variant="secondary"
                          disabled={offline}
                          onPress={() => setEditing(r)}
                        >
                          Amend
                        </Action>
                        <Action
                          small
                          variant="tertiary"
                          disabled={offline}
                          onPress={() => {
                            op.clear();
                            setVoiding(r.id);
                          }}
                        >
                          Void
                        </Action>
                      </View>
                    ))}
                </Animated.View>
              ))}
              {!rows.data.length && (
                <Notice
                  text="No clinical notes for this patient."
                  action={write && !offline ? 'Add clinical note' : undefined}
                  onPress={() => setEditing(null)}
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
function NoteForm({
  id,
  note,
  cancel,
  done,
}: {
  id: string;
  note: RecordNote | null;
  cancel: () => void;
  done: () => void;
}) {
  const { offline } = useHospital();
  const [title, setTitle] = useState(note?.title ?? '');
  const [notes, setNotes] = useState(note?.notes ?? '');
  const op = useAction();
  return (
    <Panel title={note ? 'Amend clinical note' : 'New clinical note'}>
      <Field label="Title" value={title} onChangeText={setTitle} maxLength={120} />
      <Field
        label="Clinical note"
        value={notes}
        onChangeText={setNotes}
        multiline
        maxLength={10000}
        textAlignVertical="top"
      />
      <Problem error={op.error} />
      <View className="flex-row flex-wrap gap-2">
        <Action
          disabled={offline}
          busy={op.busy}
          onPress={() =>
            void op.run(async () => {
              await api('records.save', { patient_id: id, id: note?.id, title, notes });
              done();
            })
          }
        >
          Save note
        </Action>
        <Action variant="secondary" disabled={op.busy} onPress={cancel}>
          Cancel
        </Action>
      </View>
    </Panel>
  );
}
