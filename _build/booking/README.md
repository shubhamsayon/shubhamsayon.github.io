# Connecting the scheduler to Google Calendar and Meet

Until this is done, the scheduler on the Contact page prepares an email with the chosen time. After it, a booking goes straight into your calendar with a Google Meet link, the visitor gets an invite and you get an email.

1. Signed in to your own Google account, open <https://script.google.com> and create a **New project**. Name it "Website bookings".
2. Replace everything in `Code.gs` with the `Code.gs` in this folder.
3. In **Project Settings**, turn on "Show appsscript.json manifest file in editor". Replace that file with the `appsscript.json` in this folder.
4. Back in the editor, choose the function `setup` and press **Run**. Google asks you to allow the script. Because it's your own unreviewed script, Google shows a warning first: check that the project is yours, then continue.
5. **Deploy → New deployment → Web app**, execute as **Me**, access **Anyone**. Copy the address that ends in `/exec`.
6. Paste that address between the quotes of `ENDPOINT` in `assets/js/booking.js`, then update the wording of the scheduler section in `privacy.html`.
7. Book a test meeting with another email address of yours.

## Good to know

- Weekly hours are at the top of both `Code.gs` and `assets/js/booking.js`. Change both. After a change in `Code.gs`, use **Deploy → Manage deployments → Edit → New version**, which keeps the same address.
- The `/exec` address is public by design. It can only list open start times and make a booking. It never shows what is in the calendar.
- The script checks every field again, keeps the visitor's note out of the invite, and accepts at most 12 bookings a day and 2 per email address.
- To stop bookings at once, archive the deployment.
