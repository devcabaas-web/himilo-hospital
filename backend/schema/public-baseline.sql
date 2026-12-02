-- HIMILO HOSPITAL — public schema reconstructed from live catalogs on 2026-12-02.
-- Not original migration history; not a platform dump; not tested by restoring.
-- Never run against production. Target only an empty, isolated staging database.
-- Requires compatible managed Auth, auth.users, auth.sessions, auth.role(),
-- and the platform roles anonymous, authenticated and service_role (BYPASSRLS).
-- Run as the staging database owner with access to the managed Auth dependencies.
-- The source owner is neondb_owner. This script uses the staging owner instead.

BEGIN;
CREATE SCHEMA IF NOT EXISTS extensions;
CREATE EXTENSION IF NOT EXISTS btree_gist WITH SCHEMA extensions;
SET LOCAL search_path TO public, extensions;

CREATE TYPE public.appointment_status AS ENUM ('scheduled', 'checked_in', 'completed', 'cancelled');
CREATE TYPE public.hospital_role AS ENUM ('super_admin', 'administrator', 'doctor', 'nurse', 'receptionist', 'pharmacist', 'laboratory', 'accountant');

CREATE TABLE public.staff (
  id uuid PRIMARY KEY REFERENCES auth.users(id),
  email text NOT NULL UNIQUE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  role public.hospital_role NOT NULL,
  active boolean NOT NULL DEFAULT true,
  blocked_permissions text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now(),
  account_deletion_started_at timestamptz,
  CONSTRAINT staff_deleted_account_is_anonymous CHECK (
    account_deletion_started_at IS NULL OR (
      role <> 'super_admin' AND NOT active AND full_name = 'Deleted staff member'
      AND email = id::text || '@deleted.invalid' AND cardinality(blocked_permissions) = 0
    )
  )
);

CREATE TABLE public.hospital_setup (
  singleton boolean NOT NULL DEFAULT true PRIMARY KEY CHECK (singleton),
  claimed_at timestamptz,
  completed_at timestamptz
);

CREATE TABLE public.patients (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  mrn bigint GENERATED ALWAYS AS IDENTITY UNIQUE,
  full_name text NOT NULL CHECK (char_length(trim(full_name)) BETWEEN 2 AND 120),
  date_of_birth date NOT NULL CHECK (date_of_birth >= DATE '1900-01-01' AND date_of_birth <= CURRENT_DATE),
  phone text NOT NULL CHECK (phone ~ '^\+?[0-9]{7,15}$'),
  doctor_id uuid REFERENCES public.staff(id),
  nurse_id uuid REFERENCES public.staff(id),
  archived boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.appointments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES public.patients(id),
  doctor_id uuid NOT NULL REFERENCES public.staff(id),
  starts_at timestamptz NOT NULL,
  ends_at timestamptz NOT NULL,
  reason text NOT NULL CHECK (char_length(trim(reason)) BETWEEN 2 AND 200),
  status public.appointment_status NOT NULL DEFAULT 'scheduled',
  created_at timestamptz NOT NULL DEFAULT now(),
  CHECK (ends_at > starts_at AND ends_at <= starts_at + INTERVAL '8 hours'),
  EXCLUDE USING gist (doctor_id WITH =, tstzrange(starts_at, ends_at, '[)') WITH &&)
    WHERE (status IN ('scheduled', 'checked_in'))
);

CREATE TABLE public.patient_records (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  patient_id uuid NOT NULL REFERENCES public.patients(id),
  author_id uuid NOT NULL REFERENCES public.staff(id),
  title text NOT NULL CHECK (char_length(trim(title)) BETWEEN 2 AND 120),
  notes text NOT NULL CHECK (char_length(trim(notes)) BETWEEN 2 AND 10000),
  amended_at timestamptz,
  voided boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.record_revisions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  record_id uuid NOT NULL REFERENCES public.patient_records(id),
  actor_id uuid NOT NULL REFERENCES public.staff(id),
  previous_title text NOT NULL,
  previous_notes text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.hospital_beds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  label text NOT NULL UNIQUE,
  available boolean NOT NULL DEFAULT true
);

CREATE TABLE public.revenue_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  amount numeric(12,2) NOT NULL CHECK (amount > 0),
  received_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.hospital_notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  target_role public.hospital_role,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.hospital_audit (
  id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  actor_id uuid REFERENCES public.staff(id),
  event text NOT NULL,
  resource text NOT NULL,
  resource_ids uuid[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE public.revoked_hospital_sessions (
  id uuid PRIMARY KEY,
  revoked_at timestamptz NOT NULL DEFAULT now()
);

CREATE UNIQUE INDEX staff_single_super_admin ON public.staff (role) WHERE role = 'super_admin';
CREATE INDEX patients_created_idx ON public.patients (created_at DESC, id);
CREATE INDEX patients_doctor_idx ON public.patients (doctor_id);
CREATE INDEX patients_nurse_idx ON public.patients (nurse_id);
CREATE UNIQUE INDEX patients_no_duplicate ON public.patients (
  lower(regexp_replace(trim(full_name), '\s+', ' ', 'g')), date_of_birth, regexp_replace(phone, '^\+', '')
);
CREATE INDEX appointments_day_idx ON public.appointments (starts_at, id);
CREATE INDEX appointments_patient_idx ON public.appointments (patient_id);
CREATE INDEX record_patient_idx ON public.patient_records (patient_id, created_at DESC);

-- All public hospital tables enable, but do not force, RLS. The live policy set is empty.
ALTER TABLE public.appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_audit ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_beds ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.hospital_setup ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patient_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.patients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.record_revisions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revenue_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.revoked_hospital_sessions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.staff ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.hospital_session_valid(sid uuid, uid uuid)
 RETURNS boolean
 LANGUAGE sql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ SELECT CASE WHEN auth.role() = 'service_role' THEN EXISTS (SELECT 1 FROM auth.sessions WHERE id=sid AND user_id=uid AND created_at>now()-interval '8 hours') AND NOT EXISTS (SELECT 1 FROM revoked_hospital_sessions WHERE id=sid) ELSE false END $function$;

CREATE OR REPLACE FUNCTION public.hospital_finish_setup(uid uuid, addr text, display_name text)
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ WITH claimed AS (UPDATE hospital_setup SET completed_at=now() WHERE singleton AND claimed_at IS NOT NULL AND completed_at IS NULL AND auth.role()='service_role' RETURNING singleton), profile AS (INSERT INTO staff(id,email,full_name,role) SELECT uid,addr,display_name,'super_admin' FROM claimed RETURNING id), audit AS (INSERT INTO hospital_audit(actor_id,event,resource,resource_ids) SELECT id,'initialize','staff',ARRAY[id] FROM profile RETURNING id) SELECT EXISTS(SELECT 1 FROM audit) $function$;

CREATE OR REPLACE FUNCTION public.hospital_record_change(rid uuid, actor uuid, new_title text, new_notes text, do_void boolean)
 RETURNS boolean
 LANGUAGE sql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$ WITH old AS (SELECT r.* FROM patient_records r JOIN patients p ON p.id=r.patient_id JOIN staff s ON s.id=actor WHERE auth.role()='service_role' AND r.id=rid AND r.author_id=actor AND s.active AND NOT p.archived AND NOT r.voided AND ((s.role='doctor' AND p.doctor_id=actor) OR (s.role='nurse' AND p.nurse_id=actor)) AND NOT ('records.write'=ANY(s.blocked_permissions)) FOR UPDATE OF r), history AS (INSERT INTO record_revisions(record_id,actor_id,previous_title,previous_notes) SELECT id,actor,title,notes FROM old RETURNING record_id), updated AS (UPDATE patient_records r SET title=CASE WHEN do_void THEN r.title ELSE new_title END, notes=CASE WHEN do_void THEN r.notes ELSE new_notes END, voided=do_void, amended_at=now() FROM history h WHERE r.id=h.record_id RETURNING r.id), audit AS (INSERT INTO hospital_audit(actor_id,event,resource,resource_ids) SELECT actor,CASE WHEN do_void THEN 'void' ELSE 'amend' END,'patient_records',ARRAY[id] FROM updated RETURNING id) SELECT EXISTS (SELECT 1 FROM audit) $function$;

-- Restore grants on project objects only; managed schemas and default grants are outside this baseline.
GRANT SELECT, INSERT, UPDATE, DELETE ON public.appointments, public.hospital_audit,
  public.hospital_beds, public.hospital_notifications, public.hospital_setup, public.patient_records,
  public.patients, public.record_revisions, public.revenue_entries, public.revoked_hospital_sessions,
  public.staff TO anonymous, authenticated;
GRANT ALL PRIVILEGES ON public.appointments, public.hospital_audit, public.hospital_beds,
  public.hospital_notifications, public.hospital_setup, public.patient_records, public.patients,
  public.record_revisions, public.revenue_entries, public.revoked_hospital_sessions, public.staff TO service_role;
GRANT SELECT, USAGE ON SEQUENCE public.hospital_audit_id_seq, public.patients_mrn_seq TO anonymous;
GRANT USAGE ON SEQUENCE public.hospital_audit_id_seq, public.patients_mrn_seq TO authenticated;
GRANT ALL PRIVILEGES ON SEQUENCE public.hospital_audit_id_seq, public.patients_mrn_seq TO service_role;
GRANT EXECUTE ON FUNCTION public.hospital_session_valid(uuid, uuid),
  public.hospital_finish_setup(uuid, text, text), public.hospital_record_change(uuid, uuid, text, text, boolean)
  TO PUBLIC, anonymous, authenticated, service_role;

COMMIT;
