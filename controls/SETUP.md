# Kitchen Controls — one-time setup

Kitchen Controls is a private phone app that edits the order page's `settings.json`
(open days, time windows, menu, bulletin, page text). It runs as a Google Apps Script
web app in your Google account and saves to GitHub with a key that can only touch this one repository.

Testing: Adam's Google + GitHub accounts. Later: repeat these steps in Niki's accounts (see "Moving it to Niki").

## 1. Make the GitHub key (computer, ~3 min)

1. Go to https://github.com/settings/personal-access-tokens/new (Fine-grained token).
2. **Token name:** `Watanabe Kitchen Controls`. **Expiration:** the longest option offered (set a calendar reminder to renew).
3. **Repository access:** Only select repositories → `watanabe-kitchen`.
4. **Permissions → Repository permissions → Contents:** Read and write. (Leave everything else as is.)
5. **Generate token** and copy it (starts with `github_pat_`). Keep it somewhere safe until step 2.6.

## 2. Create the app in Google (computer, ~8 min)

1. Go to https://script.google.com → **New project**. Click "Untitled project" and rename it `Kitchen Controls`.
2. Open https://github.com/watanabekitchen/watanabe-kitchen/blob/main/controls/Code.gs, press the **Copy raw file** button, and paste it over everything in the editor's `Code.gs`.
3. Click **+** next to Files → **HTML** → name it `Controls` (exactly) → paste the contents of
   https://github.com/watanabekitchen/watanabe-kitchen/blob/main/controls/Controls.html
4. *(Optional, for emailing the menu)* **+** → **Script** → name it `EmailMenu` → paste
   https://github.com/watanabekitchen/watanabe-kitchen/blob/main/controls/EmailMenu.gs
5. Press **Save** (disk icon). Then **Deploy → New deployment** → gear icon → **Web app**:
   - Description: `v1`
   - Execute as: **Me**
   - Who has access: **Only myself**
   - **Deploy** → **Authorize access** → pick your account → "Google hasn't verified this app" → **Advanced** → **Go to Kitchen Controls (unsafe)** → **Allow**.
     (This warning appears for every personal script; it's your own code in your own account.)
6. Copy the **Web app URL**, open it, paste the GitHub key from step 1 and tap **Connect**.

## 3. Put it on the iPhone

1. Text/email yourself the Web app URL and open it in **Safari** (signed in to the same Google account).
2. Share button → **Add to Home Screen** → name it `Kitchen`.

If it says "Sorry, unable to open the file", Safari is signed in to a different Google account:
sign out of the other accounts at accounts.google.com, or open the link in a private tab and sign in with the right one.

## 4. Optional: post the menu by email

In the Apps Script editor pick `turnOnEmailMenu` in the function dropdown → **Run** → allow Gmail access.
From then on, emailing yourself a photo with the subject **menu** posts it within ~10 minutes
(first line of the email = week label). Run `turnOffEmailMenu` to stop.

## Updating the app code later

Paste the new code, Save, then **Deploy → Manage deployments → ✏️ → Version: New version → Deploy**.
The URL and the home-screen icon stay the same.

## Moving it to Niki

1. Niki makes a GitHub account (or the site moves to a repo she owns) and a key like step 1 for that repo.
2. In `Code.gs`, update the `SITE` block (owner, repo, path, url).
3. Repeat step 2 and 3 in her Google account. Delete the test project and the test GitHub key afterwards.
