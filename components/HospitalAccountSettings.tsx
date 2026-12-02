import { useState } from 'react';
import { View } from 'react-native';
import { Button, Dialog, useThemeColor } from 'heroui-native';
import { Settings } from 'lucide-react-native';
import { Action, Problem, useAction } from '@/components/HospitalUI';
import { deleteHospitalAccount, type Role } from '@/lib/himilo';

export function HospitalAccountSettings({ role, offline }: { role?: Role; offline: boolean }) {
  const [open, setOpen] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const deletion = useAction();
  const foreground = useThemeColor('foreground');
  const protectedAccount = role === 'super_admin';

  const changeOpen = (next: boolean) => {
    if (deletion.busy) return;
    setOpen(next);
    setConfirming(false);
    deletion.clear();
  };

  return (
    <Dialog isOpen={open} onOpenChange={changeOpen}>
      <Dialog.Trigger asChild>
        <Button variant="ghost" size="sm" isIconOnly accessibilityLabel="Account settings">
          <Settings size={19} strokeWidth={1.8} color={foreground} />
        </Button>
      </Dialog.Trigger>
      <Dialog.Portal>
        <Dialog.Overlay isCloseOnPress={!deletion.busy} />
        <Dialog.Content className="gap-4">
          <Dialog.Title>{confirming ? 'Delete account?' : 'Account settings'}</Dialog.Title>
          {protectedAccount ? (
            <Dialog.Description>
              The Super Admin account cannot be deleted here. Contact your hospital administrator
              for help.
            </Dialog.Description>
          ) : confirming ? (
            <Dialog.Description>
              Your sign-in and staff profile details will be removed permanently. Patient records
              and hospital audit history will be kept.
            </Dialog.Description>
          ) : null}
          <Problem
            error={
              deletion.error ||
              (offline && !protectedAccount ? 'Reconnect to delete your account.' : '')
            }
          />
          <View className="flex-row flex-wrap gap-2">
            {!protectedAccount && (
              <Action
                variant="danger"
                busy={deletion.busy}
                disabled={offline}
                onPress={() => {
                  if (!confirming) return setConfirming(true);
                  void deletion.run(deleteHospitalAccount);
                }}
              >
                {confirming ? 'Delete permanently' : 'Delete account'}
              </Action>
            )}
            <Action variant="secondary" disabled={deletion.busy} onPress={() => changeOpen(false)}>
              {confirming ? 'Cancel' : 'Done'}
            </Action>
          </View>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog>
  );
}
