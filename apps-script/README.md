# Emailed reports, lead notifications and the lead list (Google Sheet + email)

The site posts each lead (and a few anonymous events) to a small Google Apps Script that lives **in the owner's own Google account**.

1. Create a new Google Sheet, e.g. "Axiom level check leads". Open **Extensions → Apps Script**.
2. Delete the sample code, paste in `Code.gs`, set `OWNER_EMAIL` at the top, and save.
3. Run `selfTest` once (Run button) and approve the permissions. A "Leads" sheet appears with one test row, and you get two emails: a sample of the parent's report and the lead alert. Delete the test row afterwards.
4. **Deploy → New deployment → type: Web app.** Execute as: *Me*. Who has access: *Anyone*. Copy the web-app URL.
5. Paste that URL into `LEAD_ENDPOINT` in `assets/js/config.js`, commit and push.

What you get
- **Leads** sheet: parent email, optional names, school year, level band, points, weak topics, minutes taken, campaign tag, per-question result and time (for the teacher only), and whether the report was emailed. Add your own follow-up columns on the right.
- **Events** sheet: page_view, start, track_chosen, q_answered, completed, email_left, messenger_tap, call_tap, each with the post's campaign tag. Pivot on it for the weekly funnel (start rate, completion rate, lead rate, contact rate).
- The topic report, emailed to the parent from your Google account.
- An email to the owner on every lead. (Messenger notification is not built in. Email is the supported instant channel.)

Spam protection: a hidden honeypot field on the form, a global per-minute limit, a duplicate-address check, and formula-neutralised cells. **Daily limit:** a free Gmail account can send to about 100 recipients a day from a script. Each lead uses two (report + alert), so about 50 leads a day. If the report cannot be sent, the sheet shows "No" under "Report emailed".

If fees, dates, topics or band cut-offs change on the site, change them in `Code.gs` too.

Deleting a parent's data on request = delete their row.

If you change the script later, **Deploy → Manage deployments → Edit → New version**. The URL stays the same.
