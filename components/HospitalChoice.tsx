import { useState } from 'react';
import { Text, View } from 'react-native';
import {
  Action,
  Field,
  Notice,
  PageButtons,
  Panel,
  Problem,
  selectFeedback,
  Skeleton,
  useRemote,
} from './HospitalUI';
export function HospitalChoice<T extends { id: string; full_name: string }>({
  label,
  action,
  selected,
  onSelect,
  filter,
}: {
  label: string;
  action: string;
  selected?: T | null;
  onSelect: (item: T | null) => void;
  filter?: (i: T) => boolean;
}) {
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const rows = useRemote<T[]>(action, { search, page }, open);
  return (
    <View className="gap-2">
      <Text className="text-foreground font-semibold">{label}</Text>
      <Action variant="secondary" onPress={() => setOpen((v) => !v)}>
        {open ? 'Close selection' : (selected?.full_name ?? `Choose ${label.toLowerCase()}`)}
      </Action>
      {open && (
        <Panel>
          <Field
            label={`Search ${label.toLowerCase()}`}
            value={search}
            onChangeText={(s) => {
              setSearch(s);
              setPage(0);
            }}
          />
          {rows.loading && <Skeleton />}
          <Problem error={rows.error} retry={rows.reload} />
          {rows.data && (
            <>
              {rows.data
                .slice(0, 20)
                .filter((i) => !filter || filter(i))
                .map((i) => (
                  <Action
                    key={i.id}
                    variant="tertiary"
                    onPress={() => {
                      selectFeedback();
                      onSelect(i);
                      setOpen(false);
                    }}
                  >
                    {i.full_name}
                  </Action>
                ))}
              {!rows.data.slice(0, 20).some((i) => !filter || filter(i)) && (
                <Notice
                  text="No matches on this page."
                  action={search ? 'Clear search' : undefined}
                  onPress={() => {
                    setSearch('');
                    setPage(0);
                  }}
                />
              )}
              <PageButtons page={page} more={rows.data.length > 20} setPage={setPage} />
            </>
          )}
          {selected && (
            <Action
              variant="tertiary"
              onPress={() => {
                selectFeedback();
                onSelect(null);
                setOpen(false);
              }}
            >
              Clear selection
            </Action>
          )}
        </Panel>
      )}
    </View>
  );
}
