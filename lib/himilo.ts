import { FunctionsHttpError, type Enums, type Tables } from '@biltme/backend';
import { bilt } from '@/lib/bilt';

export type Role = Enums<'hospital_role'>;
export type Patient = Tables<'patients'>;
export type Status = Enums<'appointment_status'>;
export type Appointment = Pick<
  Tables<'appointments'>,
  'id' | 'patient_id' | 'doctor_id' | 'starts_at' | 'ends_at' | 'status' | 'reason'
> & { patients: { full_name: string; mrn: number } | null; staff: { full_name: string } | null };
export type RecordNote = Pick<
  Tables<'patient_records'>,
  'id' | 'patient_id' | 'author_id' | 'title' | 'notes' | 'amended_at' | 'created_at'
>;
export type Staff = Omit<Tables<'staff'>, 'created_at'>;
export type Directory = Pick<Staff, 'id' | 'full_name' | 'role'>;
export type Profile = Pick<Staff, 'id' | 'full_name' | 'role'> & { permissions: string[] };
export const roles: Record<Role, string> = {
  super_admin: 'Super Admin',
  administrator: 'Hospital Administrator',
  doctor: 'Doctor',
  nurse: 'Nurse',
  receptionist: 'Receptionist',
  pharmacist: 'Pharmacist',
  laboratory: 'Laboratory Technician',
  accountant: 'Accountant',
};
export const permissionLabels: Record<string, string> = {
  'patients.read': 'View patients',
  'patients.write': 'Manage patients',
  'patients.assign': 'Assign care team, archive patients',
  'appointments.read': 'View appointments',
  'appointments.write': 'Manage appointments',
  'records.read': 'Read clinical notes',
  'records.write': 'Write clinical notes',
  operations: 'Operational statistics',
  finance: 'Revenue statistics',
};
export const rolePermissions: Partial<Record<Role, string[]>> = {
  administrator: [
    'patients.read',
    'patients.write',
    'patients.assign',
    'appointments.read',
    'appointments.write',
    'operations',
    'finance',
  ],
  doctor: ['patients.read', 'appointments.read', 'records.read', 'records.write'],
  nurse: ['patients.read', 'appointments.read', 'records.read', 'records.write'],
  receptionist: ['patients.read', 'patients.write', 'appointments.read', 'appointments.write'],
  accountant: ['finance'],
};
export const statuses: Record<Status, string> = {
  scheduled: 'Scheduled',
  checked_in: 'Checked in',
  completed: 'Completed',
  cancelled: 'Cancelled',
};
const messages: Record<string, string> = {
  invalid: 'Check the fields and try again.',
  password: 'Use a password with at least 12 characters and no more than 72 bytes.',
  duplicate: 'A matching entry already exists.',
  conflict: 'This doctor already has an appointment at that time.',
  forbidden: 'Your role does not allow this action.',
  staff_only: 'This account does not have active staff access.',
  delete_protected: 'The Super Admin account cannot be deleted here.',
  delete_retry:
    'Your staff access was removed, but sign-in deletion could not be confirmed. Try again.',
  session: 'Your session has expired. Sign in again.',
  missing: 'This item is not available.',
  phone: 'Enter a phone number with 7 to 15 digits.',
  assignee: 'Select an active member of staff.',
  time: 'Choose a future start time and an end time within eight hours.',
  setup_closed: 'Initial setup is no longer open.',
  setup_code: 'The setup code is incorrect.',
  setup_disabled: 'Initial setup has not been enabled.',
  setup_locked: 'Setup is locked. Contact your deployment administrator.',
  cancel_first: 'Cancel or complete active appointments before archiving.',
  appointment_closed: 'This appointment can no longer be changed.',
  unavailable: 'Could not reach the hospital service. Try again.',
};
export class HospitalError extends Error {
  constructor(public key: string) {
    super(messages[key] ?? messages.unavailable);
  }
}
export async function api<T>(action: string, body: Record<string, unknown> = {}) {
  return invokeHospital<T>('himilo', { ...body, action });
}

export async function deleteHospitalAccount() {
  const result = await invokeHospital<{ ok: boolean }>('hospital-delete-account', {
    confirm: true,
  });
  if (!result.ok) throw new HospitalError('unavailable');
  const { error } = await bilt.auth.signOut({ scope: 'local' });
  if (error)
    throw new Error('Your account was deleted. Close and reopen the app to finish signing out.');
}

async function invokeHospital<T>(
  name: 'himilo' | 'hospital-delete-account',
  body: Record<string, unknown>,
) {
  const { data, error } = await bilt.functions.invoke<T>(name, { body });
  if (error) {
    let code = 'unavailable';
    if (error instanceof FunctionsHttpError) {
      try {
        const result: unknown = await error.context.json();
        if (
          result &&
          typeof result === 'object' &&
          'error' in result &&
          typeof result.error === 'string'
        )
          code = result.error;
      } catch {
        /* Keep the user-safe network message. */
      }
    }
    throw new HospitalError(code);
  }
  if (data === null) throw new HospitalError('unavailable');
  return data;
}
export const dayLabel = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'Africa/Mogadishu',
  }).format(new Date(date));
export const clockLabel = (date: string) =>
  new Intl.DateTimeFormat('en-GB', {
    hour: '2-digit',
    minute: '2-digit',
    timeZone: 'Africa/Mogadishu',
  }).format(new Date(date));
export const localDate = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
export const message = (e: unknown) =>
  e instanceof Error ? e.message : 'Something went wrong. Try again.';
