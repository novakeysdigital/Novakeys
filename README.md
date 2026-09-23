# NovaKeys — Digital Marketplace

A digital-keys marketplace (games, software, subscriptions, gift cards) built with HTML5, CSS3,
Vanilla JavaScript, Firebase (Authentication, Cloud Firestore, Hosting — **Spark plan**, no
billing required), and a free Google Apps Script Web App for receipt emails.

## Tech Stack

- HTML5, CSS3, Vanilla JavaScript (no framework)
- Firebase Authentication (Email/Password)
- Cloud Firestore
- Firebase Hosting
- Google Apps Script Web App (`apps-script/Code.gs`) — sends payment-receipt emails via GmailApp
- **No Firebase Cloud Functions.** **No Firebase Storage.** **No Blaze plan required.**

## Architecture

```
NovaKeys UI (HTML/CSS/JS)
        |
        |-- Firebase Auth (Email/Password, admin custom claim)
        |-- Cloud Firestore (products, orders, productKeys, settings, customers, ...)
        |        ^
        |        | Firestore Security Rules are the ONLY write enforcement --
        |        | there is no server between the browser and Firestore.
        |
        +-- Firebase ID Token --> Google Apps Script Web App --> GmailApp --> Owner's inbox
                                                                 (receipt attached, never stored)
```

## Security Model — read this before deploying

This project was migrated off a Cloud-Functions-based backend to a pure
Spark + Firestore Rules + Apps Script architecture. That trade-off is
documented honestly below rather than glossed over.

- **Order creation** is written directly by the browser, but every
  security-sensitive field (`price`, `name`, `image`, `currency`, initial
  `orderStatus`/`paymentStatus`) is independently re-validated by
  `firestore.rules` against the live `/products` documents via `get()`.
  The client's own numbers are never trusted — see `validNewOrder()` and
  `validItem()` in `firestore.rules`.
- **Known limitation:** Firestore Rules cannot run aggregate/count queries,
  so stock is **not** checked at order-creation time. This is safe because
  a new order only reaches `pending_payment` — no product key is reserved
  yet. Real stock enforcement happens when an admin marks an order
  `completed`: `admin.js` (`Admin.completeOrderWithKeys`) runs a
  client-side Firestore **transaction**, under the admin's own
  authenticated session, that atomically claims exactly the right number
  of `available` keys. Two orders can never be assigned the same key, and
  an order can never be completed without enough real stock.
- Orders are capped at **6 line items** per checkout. This is a real
  constraint imposed by the `get()` call budget inside a single Firestore
  Rules evaluation, not an arbitrary UX choice — documented in
  `firestore.rules`.
- Checkout requires a signed-in account. There is no guest checkout —
  `orders.create` requires `request.auth`, and ownership is
  `order.customerId == request.auth.uid`, never a client-supplied email.
- After creation, a customer can only move their own order from
  `pending_payment` to `payment_submitted` (to record a payment reference
  and receipt-email outcome) — every other field, and every other status
  transition (`processing`, `completed`, `rejected`, `cancelled`), is
  admin-only. See `validCustomerReceiptUpdate()` in `firestore.rules`.
- Admin access requires Firebase Authentication **and** the `admin: true`
  custom claim, enforced in `firestore.rules` (`isAdmin()`) — not just a
  UI gate. `admin/index.html` hides the dashboard from non-admins for UX,
  but that is not the security boundary.
- **Receipts are never stored** by NovaKeys — not in Firestore, not in
  Storage, not on disk. The file goes straight from the browser to Gmail
  via `apps-script/Code.gs`, which verifies the caller's Firebase ID token
  and re-reads the order from Firestore using that same token (so
  Firestore Rules — not the Apps Script code — are what actually enforce
  "you can only submit a receipt for your own order"). See
  `apps-script/Code.gs` and `apps-script/README.md`.

## Setup Instructions

### 1. Firebase Project (Spark plan — free)

1. Create a project at https://console.firebase.google.com
2. Enable **Authentication** (Email/Password) and **Cloud Firestore**.
   Do **not** enable Firebase Storage — it is not used anywhere.
3. Copy your web app config into `js/firebase-config.js`, replacing the
   `YOUR_*` placeholders.
4. Deploy Firestore rules and indexes:
   ```
   firebase deploy --only firestore:rules,firestore:indexes
   ```
5. Deploy Hosting (optional, if you use Firebase Hosting):
   ```
   firebase deploy --only hosting
   ```

### 2. Google Apps Script (receipt emails)

Full walkthrough in **`apps-script/README.md`**. Short version:
1. Create an Apps Script project, paste in `apps-script/Code.gs`.
2. Set Script Properties: `ADMIN_EMAIL`, `FIREBASE_API_KEY`, `FIREBASE_PROJECT_ID`.
3. Deploy as a **Web App** (Execute as: Me, Who has access: Anyone).
4. Paste the resulting `/exec` URL into `APP_CONFIG.receiptEmailEndpoint`
   in `js/firebase-config.js`.

### 3. Admin Access

There is no default admin account and no username/password bypass. To
grant the first admin, run the **local** bootstrap script (never deploy
this to the browser or a server that faces the internet):

```
export GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json
ADMIN_UID=<firebase-auth-uid> node scripts/set-admin.js
```

`scripts/set-admin.js` requires `firebase-admin` and a service-account
key — keep both strictly local/off the web server. Never commit the
service-account JSON (it's already in `.gitignore`).

The admin panel (`/admin`) checks Firebase Auth + the `admin` custom claim
on the client for UX, but the real enforcement is `firestore.rules`.

### 4. Payment Methods & Currency

Three manual, off-site payment methods are supported. The currency for
each is fixed in `firestore.rules` (`paymentCurrency()`) — the client only
mirrors it for display, and Firestore Rules reject any order whose
`currency` doesn't match:

| Method | Currency | Customer provides |
|---|---|---|
| PayPal | USD | PayPal transaction ID |
| RedotPay | USD | RedotPay transaction/reference ID |
| BaridiMob | DZD | RIP transfer reference |

Enable/disable each method, and configure the receiving account/ID and
instructions shown to customers, from the admin Settings panel. Never put
real account secrets (API keys, private keys) here — these are public
payment identifiers (an email, an ID, a bank reference), not credentials.

### 5. Receipt Email System

Flow: customer selects a receipt file, the browser Base64-encodes it,
POSTs it with a fresh Firebase ID token to the Apps Script Web App.
Apps Script verifies the token, re-reads the order via the Firestore REST
API using that same token (Firestore Rules enforce ownership), validates
the file (JPG/PNG/PDF, up to 5MB), and emails it as an attachment to
`ADMIN_EMAIL`. The browser then updates its own order's status
(`pending_payment` -> `payment_submitted`), a transition Firestore Rules
allow only for that order's owner. **The receipt file itself is never
stored.** "Resend" in the admin panel resends the order summary only, not
the original file (it was never kept).

### 6. External Product Images

Product images are external HTTPS URLs entered by the admin (no file
upload, no Storage). Only `https://` URLs are accepted; `javascript:`,
`data:`, `vbscript:`, `file:`, and `blob:` are rejected client-side and
fall back to a placeholder image.

### 7. Deployment

```
firebase deploy --only firestore,hosting
```
No Cloud Functions target exists anymore — `firebase deploy` (with no
`--only`) now only touches Firestore and Hosting.

## Project Structure

```
novakeys/
├── index.html              # Homepage
├── product.html            # Product details
├── search.html              # Search & filters
├── checkout.html            # Checkout (login required)
├── login.html / register.html / account.html
├── css/style.css
├── js/
│   ├── firebase-config.js  # Firebase config + APP_CONFIG.receiptEmailEndpoint
│   └── app.js               # Orders.create / Orders.submitReceipt (no Cloud Functions)
├── admin/
│   ├── index.html
│   ├── login.html
│   └── admin.js              # includes Admin.completeOrderWithKeys (client-side transaction)
├── apps-script/
│   ├── Code.gs               # Receipt-email Web App (Firebase token + Firestore REST verification)
│   └── README.md             # Apps Script deployment walkthrough
├── scripts/set-admin.js      # Local one-time admin bootstrap (Admin SDK)
├── firestore.rules           # The actual security enforcement layer
├── firestore.indexes.json
├── firebase.json             # firestore + hosting only, no functions target
└── pages/                    # about, contact, faq, gaming, software, subscriptions, gift-cards, terms, privacy, refund
```

## Security Audit Summary (this migration)

**Removed:**
- `functions/` (Cloud Functions: `createOrder`, `submitPaymentReceipt`,
  `assignKeyOnComplete`, `resendReceiptEmail`, `setAdminClaim`) — deleted.
- `firebase-functions` / `firebase-admin` / `nodemailer` dependencies from
  the deployed app (a local-only `firebase-admin` script remains for
  admin bootstrap — never bundled into the frontend).
- `firebase-functions-compat.js` `<script>` tags from `checkout.html` and
  `admin/index.html`.
- `SMTP_HOST` / `SMTP_USER` / `SMTP_PASS` / `ADMIN_SETUP_KEY` Cloud
  Functions secrets (no longer applicable — Apps Script uses its own
  Script Properties instead).
- The `functions` block from `firebase.json`.

**Added/changed:**
- `firestore.rules`: `orders/{orderId}` now supports direct client
  `create` (previously `allow create: if false`), fully re-validated
  against live product data and a fixed payment-to-currency map; a
  narrowly scoped client `update` path for receipt submission; a narrowly
  scoped client `create` for `notifications` (previously Admin-SDK-only).
- `js/app.js`: `Orders.create` and `Orders.submitReceipt` rewritten to
  talk to Firestore/Apps Script directly instead of calling Cloud
  Functions.
- `admin/admin.js`: `Admin.completeOrderWithKeys` (new) performs the key
  assignment that used to be an `onUpdate` trigger, as a client-side
  Firestore transaction; `Admin.resendReceipt` now POSTs to Apps Script.
- `apps-script/Code.gs` (new): the entire receipt-email backend.
- `js/firebase-config.js`: added `APP_CONFIG.receiptEmailEndpoint`.

**Verified absent (repo-wide search):** `localStorage`/`sessionStorage`
admin flags, `?admin=true`-style bypasses, hard-coded credentials/API
secrets, `firebase.storage`/`uploadBytes`/`storageBucket`, and any mock
("console.log('email sent')"-style) email implementation. `IS_DEMO_MODE`
in `js/firebase-config.js` explicitly returns `false` from
`checkAdmin()` and is only a guard against the site crashing before a
real Firebase config is filled in — it grants no access itself.

**Remaining limitations (see "Security Model" above for detail):**
1. Stock is not enforced at order-creation time by Rules (by design —
   real stock is enforced atomically at admin completion instead).
2. Orders are capped at 6 line items because of the Firestore Rules
   `get()` budget.
3. Google/Gmail sending quotas apply to the Apps Script email delivery —
   see `apps-script/README.md`.
4. Apps Script Web Apps cannot return custom HTTP status codes; the
   frontend checks the JSON `success` field rather than HTTP status.

## License

Provided as-is for commercial use.
