# Welcome to your Bilt project

[![Built with Bilt](https://img.shields.io/endpoint?url=https%3A%2F%2Fapp.bilt.me%2Fapi%2Fbadge)](https://bilt.me)

## Project info

**Project URL**: https://app.bilt.me/agent/9ed9531c-6c77-4d61-a697-e01437a40dda

**Project ID**: `9ed9531c-6c77-4d61-a697-e01437a40dda`

## How can I edit this app?

There are several ways of editing your application.

**Use Bilt**

Simply visit your [Bilt Project](https://app.bilt.me/agent/9ed9531c-6c77-4d61-a697-e01437a40dda) and start sending messages. Describe what you want to change, add, or fix in natural language.

Changes made via Bilt are instant - just send a message and your app updates.

**Use your preferred IDE**

If you want to work locally using your own IDE, you can export the source code from Bilt and make changes directly.

The only requirement is having Node.js & npm installed - [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating)

Follow these steps:

```sh
# Step 1: Export and clone your Bilt project.
# (Download source from Bilt or connect to your git repo)
git clone <YOUR_GIT_URL>

# Step 2: Navigate to the project directory.
cd <YOUR_PROJECT_NAME>

# Step 3: Install the necessary dependencies.
npm install

# Step 4: Start the Expo development server.
npx expo start
```

Scan the QR code with Expo Go on your phone to see your app running locally.

**Edit a file directly in GitHub**

- Navigate to the desired file(s).
- Click the "Edit" button (pencil icon) at the top right of the file view.
- Make your changes and commit the changes.

**Use GitHub Codespaces**

- Navigate to the main page of your repository.
- Click on the "Code" button (green button) near the top right.
- Select the "Codespaces" tab.
- Click on "New codespace" to launch a new Codespace environment.
- Edit files directly within the Codespace and commit and push your changes once you're done.

## What technologies are used for this project?

This project is built with:

- React Native
- Expo
- TypeScript
- AsyncStorage (local data persistence)
- Expo Router (navigation)

All generated automatically by Bilt from your natural language instructions.

## How can I test this project?

**Option 1: Preview in Bilt (Recommended)**

Open your [Bilt Project](https://app.bilt.me/agent/9ed9531c-6c77-4d61-a697-e01437a40dda) and use the built-in preview.

Open **Deploy & Share** to create a revocable preview link or build the app on your iPhone.

**Option 2: Run Locally**

```sh
npm install
npx expo start
```

Then scan the QR code with Expo Go.

## How can I deploy this project?

Open your [Bilt Project](https://app.bilt.me/agent/9ed9531c-6c77-4d61-a697-e01437a40dda), select **Deploy & Share**, then choose **Publish to web**, **Release on App Store**, or **Release on Play Store**.

### Deploy with Bilt

Publishing to web creates a public, installable web app at its own URL. Bilt also guides you through preparing native releases for the App Store and Play Store.

## How can I make changes to my app?

**Via Bilt (Easiest)**

Visit your [Bilt Project](https://app.bilt.me/agent/9ed9531c-6c77-4d61-a697-e01437a40dda) and send a message describing what you want:

- "Add a dark mode toggle"
- "Change the button color to blue"
- "Add a new screen for user settings"
- "Fix the navigation bar spacing"

Bilt understands natural language and updates your app automatically.

**Via Code**

Export the source, make changes in your IDE, and test locally with `npx expo start`.

## Can I use this with the MCP protocol?

Yes! Bilt is available as a remote MCP server at `https://mcp.bilt.me/mcp`.

Connect any MCP-compatible AI agent (Claude Desktop, OpenClaw, etc.) to programmatically build and modify mobile apps.

**Example MCP integration:**

```json
{
  "mcpServers": {
    "bilt": {
      "transport": {
        "type": "sse",
        "url": "https://mcp.bilt.me/mcp/sse",
        "headers": {
          "Authorization": "Bearer YOUR_API_KEY"
        }
      }
    }
  }
}
```

Read more:

- [Bilt MCP Documentation](https://bilt.me/docs)
- [MCP Registry](https://registry.modelcontextprotocol.io/v0.1/servers/io.github.buildingapplications%2Fmcp/versions/latest)

## Need help?

- 📚 [Bilt Documentation](https://bilt.me/docs)
- 💬 [Discord Community](https://discord.gg/3FqNgmSYdZ)
- 🐦 [Twitter Updates](https://twitter.com/biltmeanapp)
- 📧 Email: support@bilt.me

---

<div align="center">

**Built by AI. No code required.** ✨

[Try Bilt](https://bilt.me) • [View Docs](https://bilt.me/docs) • [Docs MCP Server](https://bilt.me/docs/mcp)

</div>

## HIMILO HOSPITAL: Android release handoff

The installable Android deliverable is a signed `.apk`, not a `.aab`, web preview, or Expo Go session. This repository does not contain a verified APK.

1. In Bilt, open **Settings → Publish → Play Store**. Keep the existing package name and signing identity for updates. For a first release, save a package name and configure an Android upload key you can back up securely.
2. Open **Build → Android**, turn off **Publish to Google Play when the build finishes**, and select **Build Android AAB**. After it succeeds, download the **Play Store package** from **Recent builds**. See [Bilt's Android build guide](https://bilt.me/docs/guides/publish-to-google-play#build-an-aab-without-google-play).
3. On a trusted workstation with Java, Android SDK Platform Tools and Build Tools, use [Android's bundletool](https://developer.android.com/tools/bundletool) and a release keystore you control. Match the signer of the previous APK for sideloaded updates; if Google Play signs the installed version with a different key, use a Play testing track to update that installation. Enter signing passwords at the prompt (or use securely stored password files as described in the bundletool guide). Never commit the keystore or passwords.

   ```sh
   java -jar /path/to/bundletool.jar build-apks \
     --bundle=himilo-hospital.aab \
     --output=himilo-hospital.apks \
     --mode=universal \
     --ks=/path/to/himilo-release.jks \
     --ks-key-alias=himilo-release &&
   unzip -p himilo-hospital.apks universal.apk > himilo-hospital.apk &&
   apksigner verify --verbose --print-certs himilo-hospital.apk &&
   adb install himilo-hospital.apk
   ```

4. On an Android 14 device, test a fresh install, launch without Expo Go or a development server, staff sign-in and role access, session behavior after closing and reopening the app, and logout. On this backend, first-time setup should no longer be offered because the Super Admin already exists. Test first-time setup separately on a fresh test backend; do not reset the live one. Use authorized test accounts and no real patient data in smoke tests.
5. Record the tested Android version, device, build version, and signing certificate fingerprint before distributing the APK. Export the app source via [Settings → GitHub → Repository](https://bilt.me/docs/features/code-export#how-to-export); the app export alone is not a backup of the live backend or its data.

The Android client uses only `EXPO_PUBLIC_BILT_URL` and `EXPO_PUBLIC_BILT_ANON_KEY` to reach the backend. Keep `HIMILO_SETUP_CODE` and service credentials on the server; never pass them to the APK build.

## Dependency patches

HeroUI Native is pinned because its web dialog defaults and Switch thumb positioning are
patched in `patches/`. Installation fails if a patch no longer applies. When upgrading HeroUI,
update the patch as needed. `patch-package` is a runtime dependency so production-only installs
apply the same fixes.

## HIMILO HOSPITAL: source and deployment export

**Status: source handoff prepared; export not yet complete.** This workspace contains the Expo client, Android configuration, assets, locked dependencies, all three currently deployed server function sources, and a reconstructed public SQL schema. GitHub sync and staging restore have not been verified. The original migration history, an authoritative platform schema dump, and the full managed Auth configuration are still missing. Keep the GitHub repository private and credentials and Android signing keys outside Git. No patient data or production accounts are part of this source handoff.

### 1. Export and pin the GitHub repository

Open [the Bilt project](https://app.bilt.me/agent/9ed9531c-6c77-4d61-a697-e01437a40dda), then **Settings → GitHub → Accounts** to connect the owning account if needed. Under **Repository**, select **Sync to GitHub** for a new mirror; if already connected, check the configured branch and use **Resync to GitHub** if needed. Confirm the repository is private and the latest project changes are present. Follow the [GitHub sync guide](https://bilt.me/docs/guides/connect-github#step-3-sync-your-project-to-a-repository).

Clone the URL shown there rather than downloading a ZIP if you need Git history:

```sh
GIT_URL='REPLACE_WITH_THE_PRIVATE_REPOSITORY_URL'
SYNC_BRANCH='main' # Replace if Bilt shows a different branch.
git clone --branch "$SYNC_BRANCH" "$GIT_URL" himilo-hospital
cd himilo-hospital
git rev-parse HEAD
git ls-remote origin "refs/heads/$SYNC_BRANCH"
git ls-files
npm ci
```

The local commit hash must match the hash printed for the synced remote branch. Retain the hash, branch, and file list. Check for `app/`, `components/`, `lib/`, `app.config.ts`, `package.json`, `package-lock.json`, `patches/`, `assets/himilo-campus.png`, and `public/icons/`. Use the repository's Node requirement (`>=20.19.4`) and npm version (`10.9.0`). `npm ci` installs the locked dependencies and applies the checked-in patch; do not archive `node_modules` as source. Verify a fresh clone, not just the existing workspace. For a separate Git backup of all cloned refs, use `git clone --mirror "$GIT_URL" himilo-hospital.git` and verify that mirror with `git -C himilo-hospital.git fsck --full`.

### 2. Retrieve deployed server source

The copies in `backend/functions/<name>/index.ts.txt` are Deno TypeScript, kept as text so the Expo compiler and formatter leave them alone. To deploy one to staging, copy its contents as `index.ts` and use the JWT setting below. In Bilt open **Database → Automations → Source** to compare the copies with the deployed originals. Do not change any production toggle or redeploy to export. See [Automations](https://bilt.me/docs/features/backend/functions#what-you-see).

Verified inventory on 2026-12-02 (timestamps UTC):

| Automation                | Deployed version | Deployed at                   | Platform JWT check | Purpose                                                                                                 |
| ------------------------- | ---------------- | ----------------------------- | ------------------ | ------------------------------------------------------------------------------------------------------- |
| `himilo`                  | 2                | `2026-12-02T12:51:31.336319Z` | Off                | First-time setup and audited hospital API. Authenticates protected requests and enforces roles in code. |
| `himilo-setup-readiness`  | 2                | `2026-12-02T12:58:05.434580Z` | On                 | Current deployed source returns HTTP 404; preserve it as deployed, not an older version.                |
| `hospital-delete-account` | 1                | `2026-12-02T13:34:01.594065Z` | Off                | Validates identity and session in code, preserves hospital references, and protects the Super Admin.    |

The two working API functions pin `npm:@supabase/supabase-js@2.110.0`. Compare the saved files against the three **Source** views and record file hashes. Platform JWT settings are separate from TypeScript; both must be captured. Save only the names of required platform or project variables. The client reads `EXPO_PUBLIC_BILT_URL` and `EXPO_PUBLIC_BILT_ANON_KEY`; functions use `EXPO_PUBLIC_BILT_URL`, the injected `BILT_SERVICE_KEY`, and, for gateway setup, `HIMILO_SETUP_CODE`. Never copy production service credentials or the setup code into the repository, client build, or chat.

### 3. Retrieve migration history and the current PostgreSQL schema separately

[`backend/schema/public-baseline.sql`](backend/schema/public-baseline.sql) reconstructs the public schema from read-only PostgreSQL catalog queries, including the 11 tables, foreign keys, identity sequences, indexes, constraints, RLS settings, and three SQL routines. The source was PostgreSQL 18.7 with `btree_gist` 1.8 in `extensions`. The baseline contains no data, does not provision the managed Auth service or its schemas, and has not been restored. `lib/database.types.ts` is a generated type reference, not SQL or migration history. The standard `supabase_migrations.schema_migrations` relation is absent. The [Bilt database guide](https://bilt.me/docs/features/backend/database#run-sql-directly) documents a SQL editor, but not a self-service download of the historical migration ledger or a PostgreSQL connection string for a Bilt-managed project.

Use the message bubble in the bottom right of the Bilt project to request a **read-only, project-specific export**. Ask for:

- **Original applied migrations:** ordered IDs, timestamps, and exact SQL, including committed bootstrap/reference-data migrations, plus the applied migration ledger. Ask Bilt to identify any unavailable migration explicitly. Do not request live row contents as part of this source package.
- **Schema-only SQL:** a current PostgreSQL DDL export for project-owned objects, including routines and their owner/security/execute privileges, extensions and their schemas, sequences and ownership, constraints, indexes, relationships, RLS flags and policies, and any project-owned objects in managed schemas. Ask for the PostgreSQL version, managed Auth prerequisites, database role mapping, and documented restore order. If Bilt provides an authorized PostgreSQL connection, `pg_dump --schema-only --schema=public` is an alternative for `public` only; it will not supply objects outside `public` or historical migrations. Keep any connection credentials private.

If the original migrations cannot be recovered, mark that requirement **unavailable**. A verified schema baseline plus new migrations can support future deployments, but is not the original history. Do not run a restore, migration, setup command, or test against production to verify this export.

Use **Database → Advanced** for read-only spot checks. Run each query separately and do not enable writes:

```sql
SELECT c.relname, c.relrowsecurity, c.relforcerowsecurity
FROM pg_catalog.pg_class c
JOIN pg_catalog.pg_namespace n ON n.oid = c.relnamespace
WHERE n.nspname = 'public' AND c.relkind IN ('r', 'p')
ORDER BY c.relname;

SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual, with_check
FROM pg_catalog.pg_policies
WHERE schemaname IN ('public', 'storage')
ORDER BY schemaname, tablename, policyname;

SELECT p.proname, p.proacl, pg_catalog.pg_get_functiondef(p.oid) AS definition
FROM pg_catalog.pg_proc p
JOIN pg_catalog.pg_namespace n ON n.oid = p.pronamespace
WHERE n.nspname = 'public' AND p.prokind = 'f'
ORDER BY p.proname;
```

Verified comparison points:

- **11 public tables**, all RLS enabled and none forced: `appointments`, `hospital_audit`, `hospital_beds`, `hospital_notifications`, `hospital_setup`, `patient_records`, `patients`, `record_revisions`, `revenue_entries`, `revoked_hospital_sessions`, `staff`. The policy query returned **zero** rows. This is deliberate: normal clients use the server functions, not direct table reads. Preserve the flags even though there are no `CREATE POLICY` statements to copy. File storage is off and there is no `storage.buckets` catalog to export for this project.
- **Relationships:** `staff.id → auth.users.id`; `patients → staff` (doctor and nurse); `appointments → patients, staff`; `patient_records → patients, staff`; `record_revisions → patient_records, staff`; `hospital_audit → staff`. Preserve the appointment overlap exclusion constraint and `extensions.btree_gist`, both enums (`hospital_role`, `appointment_status`), and the `hospital_audit_id_seq` and `patients_mrn_seq` sequences. Check all remaining columns, defaults, constraints and indexes against the official dump, not only this list.
- **Three database routines:** `hospital_finish_setup`, `hospital_record_change`, `hospital_session_valid`. All are `SECURITY DEFINER`; capture their definitions, execution grants, owner, and search path. Managed Auth dependencies include `auth.users`, `auth.sessions`, Auth role helpers, and the platform-owned email-verification trigger. Do not copy platform trigger internals into the application migration chain.

### 4. Capture Auth and Android deployment settings

- **App authentication** is in `components/HospitalLogin.tsx`, `components/HospitalAccountSettings.tsx`, `lib/bilt.ts`, `lib/hospitalSession.tsx`, and the workspace route layout. Server authorization is in the two hospital API functions and the three SQL routines above. Password sign-in uses the managed Auth service. Verified project settings: email OTP delivery mode, shared sender, anonymous sign-ins off, and no custom auth templates listed. Under [Database → Users](https://bilt.me/docs/features/backend/auth), capture enabled providers, redirect allowlists, signup rules, and any other exposed project settings. Request missing settings or a compatible restore path from Bilt. The managed Auth service itself and existing accounts are not repository source. If migrating existing accounts (including Super Admin), request a separate authorized encrypted backup and identity-preserving restore procedure; preserving user IDs matters because `staff.id` references Auth. Do not reset or recreate production users for verification.
- **Android**: `app.config.ts` and the npm lockfile carry the Expo config, plugins, and SDK dependencies. The checked-in package fallback is `me.bilt.himilohospital`, overridden by `BILT_ANDROID_PACKAGE`; compare against the real release identity in **Settings → Publish → Play Store**. The fallback app version is `1.0.0`, overridden by `BILT_APP_VERSION`. No generated `android/` directory or signing material is checked in. For a local native configuration, start from a disposable clone, set the intended package/version, and generate it with `npx expo prebuild --platform android`. Record the generated Gradle wrapper, toolchain/SDK versions, release version code, signing certificate fingerprint, and build log. For the supported cloud release path, follow the [Bilt AAB guide](https://bilt.me/docs/guides/publish-to-google-play#build-an-aab-without-google-play) and the Android handoff above. Retrieve the upload-key backup from Play Store settings if authorized and available, and keep it in a separate secure vault. A Play upload key may differ from the signer of the installed app. Prebuild is not proof of a signed release.

### 5. Verify before declaring the handoff complete

1. Pin the Git commit and all function revisions; save the schema and migration export timestamps and record hashes for the artifacts. Ensure the exported bundle has no credentials, tokens, keystores, Auth records, or patient data.
2. In a separate staging environment, provision compatible Auth and database roles before restoring project SQL. Apply the original migrations in order, if recovered, and compare a fresh schema-only export with the production schema snapshot. If using the baseline instead, confirm the staging database is empty of hospital objects and run `psql "$STAGING_DATABASE_URL" -v ON_ERROR_STOP=1 -f backend/schema/public-baseline.sql` from a trusted workstation. For fresh setup only, add the required empty setup row in that same staging database with `INSERT INTO public.hospital_setup (singleton) VALUES (true);`. It is a staging bootstrap step, not recovered migration history. Deploy the three function versions with the captured access settings and configure staging-only secrets. Point the staging app at staging, not production.
3. Test signed and signed-out access, role restrictions and RLS, sign-in, session persistence and logout, Super Admin protection, dashboard, patients, appointments, patient records, and staff access with synthetic staging accounts and records. Include disposable-account deletion and confirm audit behavior. For Android, verify the signed APK certificate, install it on Android 14, and repeat smoke tests outside Expo Go. Record the outcome; none of these staging checks were performed by the export inventory.
4. Keep migration recovery, the verified schema dump, complete Auth/deployment settings, and staging restore/release results marked pending until the artifacts and evidence exist. Rebuilding an Android client against the current Bilt backend is not the same as being able to redeploy the backend from scratch.
