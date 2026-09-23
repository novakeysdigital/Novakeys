/**
 * NovaKeys — Receipt Email Web App (Google Apps Script)
 * =======================================================
 * Free, Spark-compatible replacement for the old "submitPaymentReceipt" /
 * "resendReceiptEmail" Cloud Functions.
 *
 * What this does:
 *   1. Verifies the Firebase ID token the browser sends (via the Identity
 *      Toolkit REST API — this is what proves the request is a real,
 *      logged-in Firebase user of THIS project, not a fabricated UID).
 *   2. Re-fetches the order from Firestore using the caller's OWN ID token
 *      as the Authorization header on the Firestore REST API. Firestore
 *      Security Rules ("customer can read only their own orders") enforce
 *      ownership here — Apps Script never has to re-implement that check,
 *      and it never trusts order details supplied by the browser.
 *   3. Validates the receipt file (type + size) and emails it to
 *      ADMIN_EMAIL as an attachment via GmailApp. The file is never
 *      written to disk/Storage/Drive — it exists only in memory for the
 *      lifetime of this request.
 *
 * Required Script Properties (Project Settings → Script Properties):
 *   ADMIN_EMAIL          the owner's inbox that receives receipts
 *   FIREBASE_API_KEY     the project's Web API key (public, not secret —
 *                         same one used in js/firebase-config.js)
 *   FIREBASE_PROJECT_ID  the Firebase project ID
 *
 * Deploy as a Web App:
 *   Execute as: Me
 *   Who has access: Anyone
 * (see apps-script/README.md for the full walkthrough)
 */

const ALLOWED_TYPES = { 'image/jpeg': 1, 'image/jpg': 1, 'image/png': 1, 'application/pdf': 1 };
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) return jsonOut(400, { success: false, error: 'Empty request' });
    const body = JSON.parse(e.postData.contents);

    const idToken = (body.idToken || '').toString();
    if (!idToken) return jsonOut(401, { success: false, error: 'Missing auth token' });

    const props = PropertiesService.getScriptProperties();
    const apiKey = props.getProperty('FIREBASE_API_KEY');
    const projectId = props.getProperty('FIREBASE_PROJECT_ID');
    const adminEmail = props.getProperty('ADMIN_EMAIL');
    if (!apiKey || !projectId || !adminEmail) {
      return jsonOut(500, { success: false, error: 'Server misconfigured: missing Script Properties' });
    }

    // 1) Verify the ID token belongs to a real, current user of THIS Firebase project.
    const identity = verifyIdToken(idToken, apiKey);
    if (!identity) return jsonOut(401, { success: false, error: 'Invalid or expired session. Please log in again.' });

    const requestType = (body.type === 'resend_summary') ? 'resend_summary' : 'receipt';

    if (requestType === 'resend_summary') {
      if (!identity.isAdmin) return jsonOut(403, { success: false, error: 'Admin only' });
      return handleResend(body, identity, apiKey, projectId, adminEmail);
    }
    return handleReceipt(body, identity, apiKey, projectId, adminEmail);
  } catch (err) {
    return jsonOut(500, { success: false, error: 'Unexpected server error' });
  }
}

function doGet(e) {
  return jsonOut(405, { success: false, error: 'Use POST' });
}

// ------------------------------------------------------------------
// Receipt submission (customer)
// ------------------------------------------------------------------
function handleReceipt(body, identity, apiKey, projectId, adminEmail) {
  const orderId = sanitizeId((body.orderId || '').toString());
  const transactionId = (body.transactionId || '').toString().trim();
  const mimeType = (body.mimeType || '').toString();
  const fileName = sanitizeFilename((body.fileName || 'receipt').toString());
  const fileBase64 = (body.fileBase64 || '').toString();

  if (!orderId) return jsonOut(400, { success: false, error: 'Missing orderId' });
  if (!transactionId || transactionId.length > 120) return jsonOut(400, { success: false, error: 'A valid transaction reference is required' });
  if (!ALLOWED_TYPES[mimeType]) return jsonOut(400, { success: false, error: 'Only JPG, PNG or PDF files are allowed' });

  let bytes;
  try {
    bytes = Utilities.base64Decode(fileBase64);
  } catch (e) {
    return jsonOut(400, { success: false, error: 'Malformed file data' });
  }
  if (!bytes || !bytes.length) return jsonOut(400, { success: false, error: 'Empty file' });
  if (bytes.length > MAX_SIZE) return jsonOut(400, { success: false, error: 'File must be 5MB or smaller' });

  // Fetch the order using the CALLER'S OWN token — Firestore Rules deny this
  // if the order doesn't belong to them, so ownership is enforced by Firestore,
  // not by anything this script asserts.
  const order = fetchOwnOrder(orderId, body.idToken, apiKey, projectId);
  if (!order) return jsonOut(403, { success: false, error: 'Order not found or not yours' });

  const items = (order.items || []).map(function (i) { return i.name + ' x' + i.quantity; }).join(', ');
  const subject = 'NovaKeys — Payment Receipt — Order #' + orderId;
  const bodyText = [
    'NovaKeys Payment Receipt', '',
    'Order ID: ' + orderId,
    'Customer: ' + esc(order.customerFirstName) + ' ' + esc(order.customerLastName),
    'Customer Email: ' + esc(order.customerEmail),
    'Customer UID: ' + identity.uid,
    'Payment Method: ' + esc(order.paymentMethod),
    'Transaction/Reference ID: ' + esc(transactionId),
    'Product(s): ' + esc(items),
    'Amount: ' + order.total,
    'Currency: ' + esc(order.currency),
    'Submitted At: ' + new Date().toISOString()
  ].join('\n');

  const blob = Utilities.newBlob(bytes, mimeType, fileName);
  try {
    GmailApp.sendEmail(adminEmail, subject, bodyText, { attachments: [blob], name: 'NovaKeys' });
  } catch (e) {
    return jsonOut(502, { success: false, error: 'Email delivery failed. Please try again.' });
  }
  return jsonOut(200, { success: true });
}

// ------------------------------------------------------------------
// Admin "resend order summary" (no attachment — the original receipt
// file was never stored, so it cannot be genuinely re-attached).
// ------------------------------------------------------------------
function handleResend(body, identity, apiKey, projectId, adminEmail) {
  const orderId = sanitizeId((body.orderId || '').toString());
  if (!orderId) return jsonOut(400, { success: false, error: 'Missing orderId' });

  const order = fetchOrderAsAdmin(orderId, body.idToken, apiKey, projectId);
  if (!order) return jsonOut(404, { success: false, error: 'Order not found' });

  const items = (order.items || []).map(function (i) { return i.name + ' x' + i.quantity; }).join(', ');
  const subject = 'NovaKeys — Order Summary Resent — Order #' + orderId;
  const bodyText = [
    '[Order-summary resend. The original receipt file is not stored and cannot be re-attached.]', '',
    'Order ID: ' + orderId,
    'Customer: ' + esc(order.customerFirstName) + ' ' + esc(order.customerLastName),
    'Email: ' + esc(order.customerEmail),
    'Product(s): ' + esc(items),
    'Amount: ' + order.total,
    'Currency: ' + esc(order.currency),
    'Payment Method: ' + esc(order.paymentMethod),
    'Transaction ID: ' + esc(order.paymentReference || 'N/A'),
    'Status: ' + esc(order.orderStatus),
    'Date: ' + new Date().toISOString()
  ].join('\n');

  try {
    GmailApp.sendEmail(adminEmail, subject, bodyText, { name: 'NovaKeys' });
  } catch (e) {
    return jsonOut(502, { success: false, error: 'Email delivery failed. Please try again.' });
  }
  return jsonOut(200, { success: true });
}

// ------------------------------------------------------------------
// Firebase ID token verification via the Identity Toolkit REST API.
// This validates the token was issued for THIS Firebase project and is
// not expired, and returns the verified uid — never trust a client-sent uid.
// ------------------------------------------------------------------
function verifyIdToken(idToken, apiKey) {
  const url = 'https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=' + encodeURIComponent(apiKey);
  const resp = UrlFetchApp.fetch(url, {
    method: 'post',
    contentType: 'application/json',
    payload: JSON.stringify({ idToken: idToken }),
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) return null;
  const data = JSON.parse(resp.getContentText());
  const user = data.users && data.users[0];
  if (!user || !user.localId) return null;
  let isAdmin = false;
  if (user.customAttributes) {
    try { isAdmin = JSON.parse(user.customAttributes).admin === true; } catch (e) { /* not admin */ }
  }
  return { uid: user.localId, email: user.email || '', isAdmin: isAdmin };
}

// Fetches an order via the Firestore REST API using the CALLER'S OWN id
// token as the bearer credential, so Firestore Rules ("customer reads only
// their own order") are the actual enforcement — this function trusts
// nothing beyond what Firestore itself allows the caller to read.
function fetchOwnOrder(orderId, idToken, apiKey, projectId) {
  const url = 'https://firestore.googleapis.com/v1/projects/' + projectId +
    '/databases/(default)/documents/orders/' + encodeURIComponent(orderId);
  const resp = UrlFetchApp.fetch(url, {
    method: 'get',
    headers: { Authorization: 'Bearer ' + idToken },
    muteHttpExceptions: true
  });
  if (resp.getResponseCode() !== 200) return null;
  return firestoreDocToObject(JSON.parse(resp.getContentText()));
}

// Admin-only resend path still goes through the SAME caller-token +
// Firestore-Rules path (isAdmin() in rules grants full read access), so no
// separate service-account credential is needed anywhere in this script.
function fetchOrderAsAdmin(orderId, idToken, apiKey, projectId) {
  return fetchOwnOrder(orderId, idToken, apiKey, projectId);
}

function firestoreDocToObject(doc) {
  if (!doc || !doc.fields) return null;
  const out = {};
  Object.keys(doc.fields).forEach(function (k) { out[k] = decodeFirestoreValue(doc.fields[k]); });
  return out;
}
function decodeFirestoreValue(v) {
  if (v.stringValue !== undefined) return v.stringValue;
  if (v.integerValue !== undefined) return parseInt(v.integerValue, 10);
  if (v.doubleValue !== undefined) return v.doubleValue;
  if (v.booleanValue !== undefined) return v.booleanValue;
  if (v.nullValue !== undefined) return null;
  if (v.arrayValue !== undefined) return (v.arrayValue.values || []).map(decodeFirestoreValue);
  if (v.mapValue !== undefined) {
    const m = {};
    const f = v.mapValue.fields || {};
    Object.keys(f).forEach(function (k) { m[k] = decodeFirestoreValue(f[k]); });
    return m;
  }
  return null;
}

function sanitizeId(id) { return id.replace(/[^A-Za-z0-9_-]/g, '').slice(0, 128); }
function sanitizeFilename(name) {
  const clean = name.replace(/[^A-Za-z0-9._-]/g, '_').slice(0, 100);
  return clean || 'receipt';
}
// Basic HTML/user-controlled text guard for values placed into the email body.
function esc(v) { return (v === undefined || v === null) ? '' : String(v).replace(/[\r\n]+/g, ' ').slice(0, 300); }

function jsonOut(status, obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
  // Note: Apps Script Web Apps cannot set a custom HTTP status code on the
  // response; the `status` value passed in is informational for readers of
  // this source and is also included implicitly in `success`/`error`.
}
