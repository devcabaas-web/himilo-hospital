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
