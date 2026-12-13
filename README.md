# XpressFleet Logistics

The website runs on GitHub Pages with local images, fonts, and scripts. Copy the contents to the folder containing the published `index.html`. Keep `.nojekyll`.

## Preview

- Tracking example `XL 2026 4827163057`. Spaces and letter case are optional.
- Customer sign-in `preview` / `XpressPreview26`. The dashboard has one New shipment and a filterable Previous view.
- Preview mode is active while `webAppUrl` is empty. Inquiries become available once the endpoint is configured.

## Connect the private Google Sheet

1. Open `XpressFleet-Tracking.xlsx` in Google Sheets and save it as a native Google Sheet. Use **Extensions → Apps Script**, replace the starter script with `XpressFleet-Code.gs`, and run `setupXpressFleet`. Approve the requested access. The script creates any missing tabs and adds dropdowns and derived shipment views. Existing rows are preserved.
2. In Firebase Authentication, enable **Email/Password** and add users with their initial passwords. Add each user's email and Firebase UID to the corresponding **Live** row in **Customers**. Assign the username the customer will enter. In Apps Script **Project Settings → Script properties**, set `FIREBASE_WEB_API_KEY` to the project's Web API key. Keep passwords in Firebase and use a unique customer ID and username for each account.
3. In Apps Script choose **Deploy → New deployment → Web app**. Choose **Execute as me**, and allow **Anyone** so visitors can submit enquiries and look up a tracking number. The Sheet itself remains private. Copy the deployment's HTTPS URL ending in `/exec` to `webAppUrl` in `api-config.js`, then publish that changed file with the site patch. Use a new deployment version after editing Apps Script.
4. Add a row in **Shipments** with the customer ID, origin, and destination. The script fills the shipment ID, creation time, and tracking number where blank. You can enter a unique number manually. Keep the shipment ID the same when correcting the display number. Add one row per scan in **Tracking Events** using that shipment ID, the local date and time, and an offset such as `+11:00`. **Facility** and **Note** appear on the public tracking timeline, so enter customer-facing text there.
5. The latest assigned booking appears under **New** unless you enter a different shipment ID in **Featured shipment ID**. Choose **Mix**, **In transit**, **Awaiting pickup**, or **Delivered** in **Previous view**. Adjust records in **Customers**, **Shipments**, and **Tracking Events**. The **New** and **Previous** tabs show the resulting views, and the website reads the source rows on request. The **Sample** rows remain available for editing and are excluded from live website results.

Live account sessions expire with the Firebase token. Sign out clears the session from the current browser tab. Google Apps Script and Firebase must be configured and deployed in the operator's Google account before the site receives live data.
