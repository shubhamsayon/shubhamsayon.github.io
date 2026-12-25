# Connecting call requests to Google Calendar and Meet

Visitors suggest a time on the Contact page and Shubham decides. Until this is set up, the page prepares an email with the suggested time. After it:

1. The request arrives in your inbox with an **Accept or decline** link.
2. The link opens a small page with the details and whether your calendar is free then.
3. **Accept** puts the call in your calendar with a Google Meet link and invites the visitor. **Decline** sends them a short, polite email with your message, if you wrote one.

## Setup, once

1. Signed in to your own Google account, open <https://script.google.com> and create a **New project**. Name it "Website call requests".
2. Replace everything in `Code.gs` with the `Code.gs` in this folder.
3. In **Project Settings**, turn on "Show appsscript.json manifest file in editor". Replace that file with the `appsscript.json` in this folder.
4. Back in the editor, choose the function `setup` and press **Run**. Google asks you to allow the script. Because it's your own unreviewed script, Google shows a warning first: check that the project is yours, then continue.
5. **Deploy → New deployment → Web app**, execute as **Me**, access **Anyone**. Copy the address that ends in `/exec`.
6. Paste that address between the quotes of `ENDPOINT` in `assets/js/booking.js`, then update the "Requesting a call" section in `privacy.html`: the site now sends the details to a script in your Google account, which deletes a request when you answer it or, at the latest, after its time has passed and another request comes in.
7. Send yourself a test request with another email address of yours. Accept one and decline one.

## Good to know

- There are no fixed hours. The page offers every day for the next 30 days, 9 AM to 8 PM in the visitor's time zone, at least 12 hours ahead. Change that in `CALL` at the top of `assets/js/booking.js`.
- After a change in `Code.gs`, use **Deploy → Manage deployments → Edit → New version**, which keeps the same address.
- The `/exec` address is public by design. All it can do is send you a request. It never shows your calendar.
- Whoever has the link from a request email can answer that request, so don't forward it. It stops working once used.
- The script checks every field again, keeps the visitor's note out of the invite, and takes at most 12 requests a day and 2 per email address.
- To stop requests at once, archive the deployment.
