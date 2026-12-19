# Name That Plane support form backend

The form at https://rosiefaulkner.github.io/name-that-plane/#contact posts to a Google Apps Script
web app (`Code.gs`), which emails each message to `rosie.faulkner.eng@gmail.com` from your own
Gmail account. Replies go straight to the player who wrote in (`Reply-To` is set to their address).

This folder starts with `_`, so GitHub Pages (Jekyll) does not publish it.

## One-time setup

1. Open https://script.google.com signed in with the Gmail account that should send emails.
2. Click **New project** and name it `Name That Plane support form`.
3. Replace `Code.gs` with the contents of `Code.gs` from this folder and press **⌘S**.
4. Select **sendTestEmail** in the toolbar and click **Run** → grant permissions → verify the test email arrives at `rosie.faulkner.eng@gmail.com`.
5. Click **Deploy → New deployment** → type **Web app**:
   - Execute as: **Me**
   - Who has access: **Anyone**
6. Copy the resulting `https://script.google.com/macros/s/.../exec` URL and replace `PASTE_APPS_SCRIPT_URL_HERE` in `name-that-plane/index.html`, then commit and push.

Until step 6 is done, the form automatically offers the visitor's email app (`mailto:`) as a fallback.
