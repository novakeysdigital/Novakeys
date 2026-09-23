// ============================================
//   NOVAKEYS - Firebase Configuration
//   PRODUCTION: No Firebase Storage. No Demo Admin.
// ============================================

const firebaseConfig = {
    apiKey: "AIzaSyAvbHCFaDMY4dOStVnNVV3f1w-D9nikL2s",
    authDomain: "novakeys-f7407.firebaseapp.com",
    projectId: "novakeys-f7407",
    messagingSenderId: "973925016291",
    appId: "1:973925016291:web:b55ee5de704b53b1ffdbd6",
    measurementId: "G-35F8HZZZET"
    // No storageBucket: this project never uses Firebase Storage.
};

// Public, non-secret app configuration. The Apps Script Web App URL below
// only accepts requests carrying a valid Firebase ID token (see
// apps-script/Code.gs) — it is not a credential itself and is safe to ship
// in frontend code. See apps-script/README.md for how to obtain it.
const APP_CONFIG = {
    receiptEmailEndpoint: "https://script.google.com/macros/s/AKfycbwgguv7dpqquDSneT0OdD9NtRTF5KV0bIP6MGDwIiXNq1LqrvWereeB3L3TNwGlPFUgmA/exec"
};
window.APP_CONFIG = APP_CONFIG;

let app, db, auth;
// SAFE BY DESIGN, not a security bypass: this only detects that firebaseConfig still has the
// placeholder values (i.e. no real Firebase project has been wired up yet). It never grants any
// access — window.checkAdmin() below explicitly returns false in demo mode, Firestore calls are
// simply unavailable, and every write-capable page still goes through the same Firebase Auth +
// Firestore Rules checks once a real config is in place. It exists purely
// so the static files don't throw on an unconfigured checkout — remove it only if you always ship
// a real config.
const IS_DEMO_MODE = !firebaseConfig.apiKey || firebaseConfig.apiKey === 'YOUR_API_KEY';

function initFirebase() {
    try {
        if (!firebase.apps || !firebase.apps.length) {
            app = firebase.initializeApp(firebaseConfig);
        } else {
            app = firebase.app();
        }
        db = firebase.firestore();
        auth = firebase.auth();
        console.log('Firebase initialized successfully');
    } catch (error) {
        console.error('Firebase initialization error:', error);
    }
}

initFirebase();

window.currentUser = null;

if (auth) {
    auth.onAuthStateChanged((user) => {
        window.currentUser = user;
        document.dispatchEvent(new CustomEvent('novakeys:authChanged', { detail: { user } }));
    });
}

// PRODUCTION RULE: demo mode NEVER grants admin access
window.checkAdmin = async function() {
    if (IS_DEMO_MODE) {
        console.warn('DEMO MODE: Admin access denied until Firebase is configured.');
        return false;
    }
    if (!auth) return false;
    const user = auth.currentUser;
    if (!user) return false;
    try {
        const idTokenResult = await user.getIdTokenResult(true);
        return !!idTokenResult.claims.admin;
    } catch (e) {
        console.error('Admin check failed:', e);
        return false;
    }
};

window.getCurrentUserId = function() {
    return auth && auth.currentUser ? auth.currentUser.uid : null;
};

window.getAuditFields = function(isCreate = false) {
    const uid = window.getCurrentUserId();
    const timestamp = firebase.firestore.FieldValue.serverTimestamp();
    const fields = {};
    if (isCreate) {
        fields.createdAt = timestamp;
        fields.createdBy = uid;
    }
    fields.updatedAt = timestamp;
    fields.updatedBy = uid;
    return fields;
};

const collections = {
    products: db ? db.collection('products') : null,
    productKeys: db ? db.collection('productKeys') : null,
    orders: db ? db.collection('orders') : null,
    categories: db ? db.collection('categories') : null,
    settings: db ? db.collection('settings') : null,
    notifications: db ? db.collection('notifications') : null,
    customers: db ? db.collection('customers') : null,
    heroSlides: db ? db.collection('heroSlides') : null,
    reviews: db ? db.collection('reviews') : null,
    coupons: db ? db.collection('coupons') : null,
    subscribers: db ? db.collection('subscribers') : null,
    activityLog: db ? db.collection('activityLog') : null,
    admin: db ? db.collection('admin') : null,
    homepage: db ? db.collection('homepage') : null,
    footer: db ? db.collection('footer') : null,
    faq: db ? db.collection('faq') : null,
    seo: db ? db.collection('seo') : null,
    announcements: db ? db.collection('announcements') : null,
    languages: db ? db.collection('languages') : null
};

window.firebaseApp = app;
window.firebaseDB = db;
window.firebaseAuth = auth;
window.firebaseCollections = collections;
window.IS_DEMO_MODE = IS_DEMO_MODE;
