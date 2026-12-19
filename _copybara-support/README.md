# Copybara support form backend

The form at https://rosiefaulkner.github.io/copybara/#contact posts to a Google Apps Script
web app (`Code.gs`), which emails each message to rosie.faulkner.eng@gmail.com from your own
Gmail account. Replies go straight to the person who wrote in (the email's Reply-To is set to
their address). There's no third-party form service and nothing is stored.

This folder starts with `_`, so GitHub Pages doesn't publish it.

## One-time setup (about 10 minutes)

1. Sign in to Google with the account that should send the emails, and open https://script.google.com.
2. Click **New project**. Rename it (top left) to `Copybara support form`.
3. Delete everything in `Code.gs` and paste in the whole contents of `Code.gs` from this folder. Press **⌘S** to save.
4. Grant the email permission and send a test:
   - In the toolbar's function menu, choose **sendTestEmail**, then click **Run**.
   - Click **Review permissions**, choose your account, then **Advanced → Go to Copybara support form (unsafe) → Allow**.
     ("Unsafe" only means Google hasn't reviewed your own script.)
   - Check that "Copybara support: Question from Apps Script test" reaches rosie.faulkner.eng@gmail.com.
5. Click **Deploy → New deployment**. Click the gear next to "Select type" and choose **Web app**, then set:
   - Description: `Copybara support form`
   - Execute as: **Me**
   - Who has access: **Anyone** (needed so visitors can submit without signing in)
6. Click **Deploy** and copy the **Web app URL**. It looks like
   `https://script.google.com/macros/s/AKfy…/exec`.
7. In `copybara/index.html`, replace `PASTE_APPS_SCRIPT_URL_HERE` in the form's `action` with that URL, then commit and push.

Until step 7 is done, the form offers to open the visitor's email app instead of sending.

## Changing the script later

Edit the code in the Apps Script editor, then **Deploy → Manage deployments → ✏️ Edit →
Version: New version → Deploy**. Doing it this way keeps the same URL, so the page doesn't need
to change. Keep `Code.gs` here in sync with what you deploy.

## Limits

- Gmail lets a personal account send about 100 emails a day from Apps Script.
- The script also stops at 30 messages an hour, so spam can't use up the daily allowance.
  Visitors over the limit are offered their email app instead.
- A hidden "honeypot" field quietly drops most spam bots.
