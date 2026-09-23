// One-time local script: grants admin:true to a user.
// Usage (NEVER commit credentials):
//   export GOOGLE_APPLICATION_CREDENTIALS=/path/to/serviceAccount.json
//   ADMIN_UID=<firebase-auth-uid> node scripts/set-admin.js
const { initializeApp, applicationDefault } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

initializeApp({
    credential: applicationDefault()
});

const uid = process.env.ADMIN_UID;

if (!uid) {
    console.error('ERROR: ADMIN_UID is not set.');
    process.exit(1);
}

getAuth().setCustomUserClaims(uid, { admin: true })
    .then(() => {
        console.log('admin:true set on', uid);
    })
    .catch((e) => {
        console.error(e);
        process.exit(1);
    });
