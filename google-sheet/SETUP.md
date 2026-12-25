# Save replies to a Google Sheet (free, about 10 minutes)

Do this on a computer.

1. Go to https://sheets.new and name the sheet, e.g. "Wedding replies".
2. In that sheet: **Extensions > Apps Script**.
3. Delete what is there, paste all of `Code.gs`, and click **Save**.
   (Optional: put your email in `NOTIFY_EMAIL` to get a mail per reply.)
4. In the toolbar choose the function **setup** and click **Run**. Allow access.
   Google may warn that the app is unverified. It is your own script:
   **Advanced > Go to (project name) > Allow**.
   Your sheet now has two tabs, **RSVP** and **Blessings**.
5. **Deploy > New deployment**. Click the gear, choose **Web app**, then set
   - Execute as: **Me**
   - Who has access: **Anyone** (not "Anyone with Google account")
6. Click **Deploy** and copy the **Web app URL**. It ends in `/exec`.
7. Open that URL in a private browser window. You should see
   `{"ok":true,"message":"RSVP endpoint is working"}`.
8. In `config.js`:

       rsvpWebhookUrl: "https://script.google.com/macros/s/XXXX/exec",

9. Upload the site, send yourself a test RSVP and check the sheet.

## If you change the script later

**Deploy > Manage deployments > pencil icon > Version: New version > Deploy.**
This keeps the same URL. "New deployment" would give you a different one.

## Good to know

- Do not share the sheet itself; guests only need the website.
- The URL is visible in your site's code, so someone determined could send fake
  rows. Delete any you don't recognise.
- If a guest edits and resends, you get a second row. Use the latest one.
