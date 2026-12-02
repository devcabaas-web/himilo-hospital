# HIMILO HOSPITAL

HIMILO GLOBAL TECH · Private source and deployment handoff.

**GitHub sync is not verified.** The [source and deployment runbook](#himilo-hospital-source-and-deployment-export) covers the export, staging restore, authentication, Android signing, and testing. The current workspace does not establish what is on the private GitHub branch.

## Architecture and local setup

The Expo Router client contains the Dashboard, Patients, Appointments, Patient Records, and Staff Access screens. Staff sign in through managed Auth. Android stores the session using SecureStore; web uses in-memory storage. The `himilo` gateway validates inputs and sessions, enforces staff roles, and performs authorized PostgreSQL operations. `hospital-delete-account` handles account deletion separately. Normal clients do not access hospital tables directly. The retained `himilo-setup-readiness` endpoint returns HTTP 404 after the platform JWT check.

Use a private clone, Node 22.13 or newer on the Node 22 line, and npm 10.9.0. Provision and verify an isolated backend as described in section 6 before starting the app. Never point development or tests at production.

```sh
npm ci
cp .env.example .env.local
# Enter only the public backend URL and anonymous client key from verified staging.
npm run lint
npx expo start --web
```

With the Android SDK and Java configured, `npm run android` installs an Android development build from a disposable clone. This is not a release artifact. The signed staging release uses Expo prebuild and Gradle in GitHub Actions (section 8); it does not require EAS.

| Path                                                                                                                                                          | Workspace contents                                                                                   |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------- |
| `app/`, `components/`, `lib/`, `hooks/`                                                                                                                       | Screens, navigation, UI, Auth/session, API calls, generated database types, and native/web utilities |
| `assets/`, `public/`, `global.css`                                                                                                                            | Campus image, icons, PWA assets, typography, and styles                                              |
| `backend/functions/`                                                                                                                                          | Three Deno function source snapshots                                                                 |
| `backend/migrations/`, `backend/schema/`                                                                                                                      | Recovered SQL chain and reconstructed schema reference                                               |
| `.github/workflows/android-staging-apk.yml`                                                                                                                   | Manual staging APK build, signing, verification, and artifact upload                                 |
| `.env.example`, `.gitignore`                                                                                                                                  | Blank client configuration template and exclusions for local credentials and generated files         |
| `app.config.ts`, `package.json`, `package-lock.json`, `patches/`                                                                                              | Expo and Android configuration, locked dependencies, and dependency patch                            |
| `metro.config.cjs`, `tsconfig.json`, `workbox-config.js`, `global.d.ts`, `uniwind-types.d.ts`, `.oxlintrc.json`, `.oxfmtrc.json`, `scripts/`, `eslint-rules/` | Bundling, PWA, TypeScript, styling types, and code checks                                            |

Use section 1 to record the complete tracked file inventory from the confirmed remote commit. The table above is not proof of synchronization.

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

**Status: export not complete.** The workspace contains the Expo client, Android configuration, assets, locked dependencies, all three deployed function snapshots, all three original application migrations visible in the applied project ledger, and a reconstructed public schema. GitHub sync, file-by-file GitHub parity, and staging restoration have not been verified. An authoritative schema-only dump and the complete managed Auth configuration are still missing. Keep repositories private and credentials and Android signing keys outside Git. No patient data or production accounts are part of this handoff.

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
git ls-tree -r --full-tree HEAD > ../himilo-file-tree.txt
npm ci
```

The local commit hash must match the hash printed for the synced remote branch. Retain the hash, branch, and file list. Check for `app/`, `components/`, `lib/`, `app.config.ts`, `package.json`, `package-lock.json`, `patches/`, `assets/himilo-campus.png`, and `public/icons/`. Use Node 22.13 or newer on the Node 22 line (as in CI) and npm `10.9.0`. `npm ci` installs the locked dependencies and applies the checked-in patch; do not archive `node_modules` as source. Verify a fresh clone, not just the existing workspace. For a separate Git backup of all cloned refs, use `git clone --mirror "$GIT_URL" himilo-hospital.git` and verify that mirror with `git -C himilo-hospital.git fsck --full`.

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

The reconstructed [`public-baseline.sql`](backend/schema/public-baseline.sql) is a separate schema reference, not the migration chain. It contains no data. The source was PostgreSQL 18.7 with `btree_gist` 1.8 in `extensions`. `lib/database.types.ts` is a generated type reference, not SQL. Neither the baseline nor the original chain has been restored. Do not apply both to the same database.

All three entries visible in the applied project migration ledger were recovered in ID order on 2026-12-02. The checksums below are the database's MD5 of the stored UTF-8 SQL; they are for detecting copy differences, not signatures. Managed Auth has its own platform ledger, which is not part of the application migration chain.

| ID  | Applied at (UTC)           | Recovered file                                                                          | Ledger MD5                         |
| --- | -------------------------- | --------------------------------------------------------------------------------------- | ---------------------------------- |
| 1   | 2026-12-02 12:28:25.310756 | [`0001-hospital-schema.sql`](backend/migrations/0001-hospital-schema.sql)               | `22cc116385b77c757fdcdd43f3b94fd1` |
| 2   | 2026-12-02 12:28:35.966813 | [`0002-hospital-routines.sql`](backend/migrations/0002-hospital-routines.sql)           | `14abf1ebd1a6e6a47e881d63000b186d` |
| 3   | 2026-12-02 13:33:48.754482 | [`0003-staff-account-deletion.sql`](backend/migrations/0003-staff-account-deletion.sql) | `0bc1d78f7234dfcf7c8c6561c7a1d1e6` |

Compare the files against the ledger with `md5sum backend/migrations/*.sql` (`md5` on macOS), using LF line endings. File checksum comparison in a synced clone is pending. Migration 1 inserts a single empty setup row; migration 2 defines runtime routines but does not call them; migration 3 adds the deletion marker and its check constraint. None of the recovered files contains live patient or staff rows, passwords, or secret values. This records all entries visible in the project ledger, not proof that the ledger captures out-of-band changes or managed platform history.

Still request an authoritative schema-only export through the message bubble in the bottom right of the Bilt project. Ask for project-owned objects, ownership and grants, RLS, extensions, sequence ownership, platform role and Auth prerequisites, and confirmation of any out-of-band changes. Do not request production rows, auth records, or secret values. A catalog comparison is useful, but it does not replace a clean staging restore.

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

### 5. Export acceptance checklist

- [ ] In the private GitHub clone, compare the synced commit and `git ls-tree -r --full-tree HEAD` against the **independently recorded** source commit/tree before handoff. A matching tree compares every tracked path, mode, and Git blob, including images, patches, functions and SQL. Verify the working clone is clean (`git status --porcelain`), review `git ls-files` for expected and unexpectedly omitted files, run `git fsck --full`, and run `npm ci` and `npm run lint` in the fresh clone. Do not use a listing from the clone as its own reference. Record the results without including credential values.
- [x] Compared all three deployed function source texts to the workspace snapshots and checked their deployment versions and JWT settings (section 2). This was a text review; automated byte/hash comparison and staged execution are pending. To verify bytes, save each deployed `index.ts` from **Automations → Source** outside the repo and use `cmp` against the corresponding snapshot. Investigate any difference; record separately if it is only a final newline. The readiness source intentionally returns 404 if invoked after gateway authentication.
- [x] Recovered all three rows visible in the deployed project migration ledger and recorded IDs, timestamps and source checksums (section 3).
- [x] Verified the live public inventory is 11 RLS-enabled, non-forced tables, zero public policies, 10 foreign keys including `staff → auth.users`, the appointment overlap constraint, `extensions.btree_gist` 1.8, and three project SQL routines with matching definitions. Verified shared OTP email, anonymous sign-ins off, and no custom Auth templates listed. These are read-only checks, not restore or role-behavior tests.
- [ ] Obtain an authoritative schema-only export and the remaining managed Auth and deployment settings. Compare schema, owners, grants, sequences, constraints, and indexes against staging, and explain differences. Do not transfer live data, production accounts, or secrets.
- [ ] Complete the isolated restore, access tests, and Android checks below. Record the date, commit, staging project ID, database version, automation revisions and JWT settings, test results and errors, and Android build/signature evidence. Mark each unrun check as unverified.

### 6. Isolated staging restore

**Status: not provisioned or tested.** This project session has access only to the existing backend; a distinct project must be created before any restore or smoke test. Never add staging tables or users to the existing backend.

1. In GitHub, create a **separate private staging repository** from the verified export commit. [Import that repository into a new Bilt project](https://bilt.me/docs/guides/import-from-github#step-4-import) named `HIMILO HOSPITAL Staging`. Do not import the production sync repository directly: Bilt can write back to the imported repository. In the new project, [enable a new Bilt-managed backend](https://bilt.me/docs/guides/connect-backend#step-2-enable-the-bilt-managed-backend). Do not link, migrate, or clone the production backend.
2. Before any write, verify the staging project ID and backend origin are distinct from production, and verify the stage project has no hospital tables, functions, or users. Check the app and edge function URLs both resolve to the staging project, the client uses staging's public key, and the functions use staging's injected service key. Generate a new staging-only setup code and enter it only in the staging project's server secrets. Use a separate Android package/signing identity and an independent browser profile or clean install. Do not bring over production credentials, accounts, database dumps with data, or external integrations. If you cannot establish isolation, stop.
3. In the **staging** database, verify PostgreSQL compatibility, the `extensions` schema, `btree_gist`, the Auth tables and `auth.role()`, and the platform roles and default grants. Migration 1 installs `btree_gist` explicitly and will fail if it is already installed; don't drop or move any extension to make it work. If a platform prerequisite conflicts, stop and document a staging-only compatibility change separately without modifying the originals. In the new project's [SQL editor](https://bilt.me/docs/features/backend/database#run-sql-directly), apply the three recovered files in ID order, one reviewed batch at a time; stop at the first error. Migration 1 already creates the empty setup row. Do not seed it twice or apply the reconstructed baseline after the migrations. Compare the resulting schema and grants against the live catalog evidence before deploying functions.
4. In the **staging** project, deploy the three saved sources as `index.ts` with the JWT checks in section 2. Compare each staged source with its snapshot. Confirm Auth settings match the required staging policy, the app uses only the staging API for hospital traffic, and the gateway reports a new hospital setup. Create a synthetic staging Super Admin through setup, then separate synthetic staff accounts. Verify setup closes after the initial claim. Never attempt to sign in with a production account or send a real patient's details.
5. Run the following acceptance tests and record pass/fail with redacted evidence:
   - **Auth and RLS:** sign-in, session persistence on Android, logout, and rejection of the logged-out session. Check direct table reads and writes as anonymous and as staged staff against a populated synthetic fixture: no rows exposed and no changes persisted. Check that the service path can access the same fixture. Confirm unauthenticated requests are denied for protected actions and that the readiness function returns 404 when called with a valid staging session.
   - **Hospital workflows:** dashboard, patient create/edit/archive with an appointment, appointment create/status transitions and overlap rejection, and record create/amend/void. Use synthetic roles to verify allowed and denied actions, assignment scoping, staff permissions and audit/revision entries. Verify an unauthorized staff change is denied and the synthetic Super Admin cannot self-delete.
   - **Account deletion:** only for disposable staging staff. Verify sign-in fails after deletion, the staff reference is retained without personal details, and hospital records remain intact.
   - **Android:** verify the staging APK signature, install it on Android 14, and repeat the smoke tests outside Expo Go. Record the staging origin used by the installed app and confirm no requests went to production.

### 7. Download the verified source snapshot

After the private clone passes section 5, archive the verified commit rather than zipping a working directory. This includes only tracked source, not local files, Git history, or any of the missing managed platform artifacts. Review the tree and scan the commit and history for secrets before sharing access; a private repository is not a secret vault.

```sh
commit=$(git rev-parse HEAD)
archive="himilo-hospital-source-${commit}.zip"
git archive --format=zip --prefix=himilo-hospital/ --output="../$archive" "$commit"
(cd .. && sha256sum "$archive" > "$archive.sha256" && sha256sum -c "$archive.sha256")
```

Record the commit and checksum with the download. Share the archive through an access-controlled channel, or download the verified commit's source ZIP while signed in to the private GitHub repository. No verified ZIP has been produced in this workspace.

### 8. Build and download the signed staging APK

[Build APK](.github/workflows/build.yml) runs manually from the default branch of a public or private repository. It calls the [Android staging workflow](.github/workflows/android-staging-apk.yml) from the same commit. The APK always uses an isolated staging backend and the staging Android package. Before enabling Actions in a **public** repository, protect the default branch, restrict the `android-staging` environment to that branch, and require approval where available. Treat workflow logs and downloadable artifacts as public: use synthetic staging data only. Keep the separate staging Bilt project from section 6; do not point the build at production. Use a new staging-only signing key, not the Bilt upload key or any production signing key. Keep a secure backup of the staging key for updates. On a trusted workstation, generate the key outside the clone. Enter passwords only at the prompts, then record the SHA-256 fingerprint from `keytool -list` without copying the keystore or passwords into Git:

```sh
keytool -genkeypair -storetype JKS -keystore /secure/path/himilo-staging.jks \
  -alias himilo-staging -keyalg RSA -keysize 3072 -validity 10000
keytool -list -v -keystore /secure/path/himilo-staging.jks -alias himilo-staging
```

Base64-encode the keystore locally and put the encoded value directly into the GitHub environment secret below. Do not put it in a tracked file, workflow log, or chat.

| Environment variables                                  | Value                                                                                                                          |
| ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------ |
| `STAGING_BILT_URL`                                     | Verified staging Bilt Cloud HTTPS origin.                                                                                      |
| `PRODUCTION_BILT_ORIGIN`, `PRODUCTION_ANDROID_PACKAGE` | Actual, non-secret production identifiers for the inequality checks. The workflow makes no requests to this production origin. |
| `STAGING_APP_VERSION`                                  | Staging version, such as `1.0.0`. The build uses the workflow run number as version code.                                      |
| `STAGING_ANDROID_CERT_SHA256`                          | SHA-256 fingerprint independently read from your staging signing certificate.                                                  |

| Environment secrets                                                                              | Value                                                                                                                                                                      |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `STAGING_BILT_ANON_KEY`                                                                          | Staging public anonymous JWT only. Verify it came from the staging project; the role check cannot establish which project issued it. The public key is bundled in the APK. |
| `STAGING_ANDROID_KEYSTORE_BASE64`                                                                | Base64-encoded staging keystore. Base64 is not encryption; enter it only in GitHub's secret field.                                                                         |
| `STAGING_ANDROID_KEYSTORE_PASSWORD`, `STAGING_ANDROID_KEY_ALIAS`, `STAGING_ANDROID_KEY_PASSWORD` | Staging signing credentials.                                                                                                                                               |

After verifying the isolated staging backend and configuring the GitHub environment, select **Actions → HIMILO signed staging APK → Run workflow** on the repository’s default branch. The workflow generates a native Android release, signs it, checks its certificate, package, version, SDK levels and alignment, and installs and launches it on an Android 14 emulator. Only after those checks pass does it upload `himilo-hospital-staging-<run-id>-<attempt>` for 14 days. The artifact contains `himilo-hospital-staging.apk`, `SHA256SUMS`, `signature.txt`, `build.txt`, and `launch.txt`. The workflow does not sign in, exercise hospital features, or publish to Google Play.

On a trusted device or emulator, confirm Android 14 (`adb shell getprop ro.build.version.sdk` must return `34`), verify the checksum and signature, and run the acceptance tests in section 6:

```sh
sha256sum -c SHA256SUMS
apksigner verify --min-sdk-version 34 --max-sdk-version 34 --verbose --print-certs himilo-hospital-staging.apk
adb install himilo-hospital-staging.apk
```

Compare the certificate fingerprint with the one you configured. Record the workflow run, commit, APK checksum, signer, installation result, and synthetic smoke-test results before marking the APK verified. The workflow has not run, and no APK has been generated or installed.

### 9. Current handoff status

| Area                                       | Status                                                                                                                                                                                                                           |
| ------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Workspace source and Android configuration | Present: Expo source, configuration, assets, dependency lockfile and patch, and manual staging CI. Private GitHub tree parity, clean-clone build and source ZIP are unverified.                                                  |
| Functions                                  | All three deployed sources and JWT settings inventoried; snapshots text-reviewed. Byte comparison and staged execution pending.                                                                                                  |
| PostgreSQL and RLS                         | All three visible application migrations recovered. Live catalog audited read-only; reconstructed baseline is not an authoritative dump. Byte checks, any history outside the visible ledger, and restoration remain unverified. |
| Authentication                             | App and gateway source present; visible platform settings recorded. Complete managed Auth settings and portability prerequisites are outstanding. Production users and secrets are intentionally excluded.                       |
| Isolated staging                           | Blocked until a separate private clone is imported and a fresh backend is enabled. No restore, synthetic users, or workflow tests have run.                                                                                      |
| Signed Android APK                         | Workflow prepared, not executed. No downloadable APK or Android 14 device verification yet.                                                                                                                                      |

The export remains open until the GitHub tree, remaining platform artifacts, and isolated staging restore are all verified. A working production client or a local lint run is not evidence of a successful restore.
