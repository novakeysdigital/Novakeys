# NovaKeys Receipt Email — Google Apps Script Setup

This replaces the old `submitPaymentReceipt` / `resendReceiptEmail` Cloud
Functions. It is free, requires no Blaze plan, and never stores the receipt
file anywhere — it goes straight into an email to the owner.

## 1. Create the script

1. Go to https://script.google.com → **New project**.
2. Rename the project (e.g. `NovaKeys Receipts`).
3. Delete the default `Code.gs` contents and paste in this repo's
   `apps-script/Code.gs`.

## 2. Configure Script Properties

In the Apps Script editor: **Project Settings → Script Properties → Add
script property**. Add all three:

| Property | Value |
|---|---|
| `ADMIN_EMAIL` | the inbox that should receive receipts (e.g. `owner@example.com`) |
| `FIREBASE_API_KEY` | your Firebase project's **Web API key** (the same value as `apiKey` in `js/firebase-config.js` — this is public, not a secret) |
| `FIREBASE_PROJECT_ID` | your Firebase project ID |

Never put real values for these into `Code.gs` itself or into this
repository — Script Properties live only inside your Apps Script project.

## 3. Deploy as a Web App

1. **Deploy → New deployment**.
2. Type: **Web app**.
3. Execute as: **Me**.
4. Who has access: **Anyone**.
5. Click **Deploy**, authorize the requested Gmail/UrlFetch scopes (this is
   your own script asking to send email on your behalf — approve it).
6. Copy the **Web app URL** (ends in `/exec`).

## 4. Wire it into the frontend

Open `js/firebase-config.js` and set:

```js
const APP_CONFIG = {
  receiptEmailEndpoint: "PASTE_YOUR_WEB_APP_URL_HERE"
};
```

This URL is not a secret — it only accepts requests carrying a valid,
current Firebase ID token for your project (see `Code.gs` for how it's
verified). Do not put any other credential here.

## 5. Redeploying after edits

Every time you change `Code.gs`, use **Deploy → Manage deployments → Edit →
New version** (a plain save does not update the live `/exec` URL's code).

## 6. Test it

1. Log into the site as a customer, place an order, and submit a payment
   receipt at checkout.
2. Confirm the email with the attachment arrives at `ADMIN_EMAIL`.
3. Try submitting with an unsupported file type or a >5MB file and confirm
   it's rejected client-side and server-side.
4. Log out (or edit the browser's stored token to be garbage) and confirm a
   direct POST to the Web App URL without a valid token is rejected.

## Known limits (be honest about these — don't oversell "free")

- Consumer Gmail accounts have a daily sending quota (Google's published
  quotas apply; Workspace accounts have higher quotas). A busy store may
  need to plan around this.
- Apps Script Web Apps do not support custom HTTP response codes — the
  script always returns HTTP 200 with a JSON `{ success, error }` body, so
  the frontend must check the JSON payload rather than the HTTP status.
- `UrlFetchApp` calls from Apps Script (to Identity Toolkit and Firestore)
  count against Apps Script's own daily URL Fetch quota, which is generous
  for a small store but is a quota nonetheless.
