// ============================================
//   NOVAKEYS - Main Application JavaScript
//   Phase 2B: Full CMS + Auth + Localization
// ============================================

// Localization System
const I18n = {
    lang: localStorage.getItem('novakeys-lang') || 'en',
    data: {
        en: {
            home: 'Home', products: 'Products', categories: 'Categories', search: 'Search',
            cart: 'Cart', account: 'Account', login: 'Login', register: 'Register',
            logout: 'Logout', orders: 'My Orders', profile: 'Profile',
            addToCart: 'Add to Cart', buyNow: 'Buy Now', checkout: 'Checkout',
            continueShopping: 'Continue Shopping', emptyCart: 'Your cart is empty',
            subtotal: 'Subtotal', total: 'Total', remove: 'Remove',
            searchPlaceholder: 'Search products...', allCategories: 'All Categories',
            price: 'Price', availability: 'Availability', inStock: 'In Stock',
            outOfStock: 'Out of Stock', instantDelivery: 'Instant Delivery',
            securePayment: 'Secure Payment', support247: '24/7 Support',
            moneyBack: 'Money Back Guarantee', featured: 'Featured',
            trending: 'Trending', bestsellers: 'Best Sellers', latest: 'Latest Arrivals',
            viewAll: 'View All', shopNow: 'Shop Now', explore: 'Explore',
            aboutUs: 'About Us', contact: 'Contact', faq: 'FAQ',
            terms: 'Terms of Service', privacy: 'Privacy Policy',
            quickLinks: 'Quick Links', customerService: 'Customer Service',
            followUs: 'Follow Us', newsletter: 'Newsletter',
            newsletterPlaceholder: 'Enter your email', subscribe: 'Subscribe',
            copyright: 'All rights reserved.', poweredBy: 'Powered by NovaKeys',
            loading: 'Loading...', error: 'Error', success: 'Success',
            noResults: 'No results found', tryAgain: 'Try again',
            orderSuccess: 'Order placed successfully!',
            orderPending: 'Your order is pending review.',
            paymentMethod: 'Payment Method', paymentInstructions: 'Payment Instructions',
            copy: 'Copy', copied: 'Copied!', uploadProof: 'Upload Payment Proof',
            dragDrop: 'Drag & drop or click to upload', fileTypes: 'JPG, PNG, PDF up to 5MB',
            customerInfo: 'Customer Information', firstName: 'First Name',
            lastName: 'Last Name', email: 'Email', phone: 'Phone',
            notes: 'Order Notes', placeOrder: 'Place Order',
            orderSummary: 'Order Summary', orderId: 'Order ID',
            orderStatus: 'Status', orderDate: 'Date', orderTotal: 'Total',
            digitalDelivery: 'Digital Delivery', download: 'Download',
            yourKeys: 'Your Keys', key: 'Key', redeemInstructions: 'Redeem Instructions',
            // Canonical order-status labels (must match orderStatus values written by Orders.create / admin.js).
            pending_payment: 'Pending Payment', payment_submitted: 'Payment Submitted',
            payment_review: 'Payment Review', paid: 'Paid', processing: 'Processing',
            completed: 'Completed', rejected: 'Rejected', cancelled: 'Cancelled',
            loginRequired: 'Please login to view your account',
            createAccount: 'Create Account', haveAccount: 'Already have an account?',
            noAccount: "Don't have an account?", forgotPassword: 'Forgot password?',
            password: 'Password', confirmPassword: 'Confirm Password',
            name: 'Name', save: 'Save', update: 'Update',
            invalidEmail: 'Invalid email address', required: 'Required',
            passwordMismatch: 'Passwords do not match', weakPassword: 'Password too weak',
            loginError: 'Login failed', registerError: 'Registration failed',
            authSuccess: 'Welcome back!', registerSuccess: 'Account created!',
            or: 'or',
            baridiMob: 'BaridiMob', redotPay: 'RedotPay', paypal: 'PayPal',
            payWith: 'Pay with', proofRequired: 'Payment proof is required',
            orderDetails: 'Order Details', backToOrders: 'Back to Orders',
            noOrders: 'No orders yet', startShopping: 'Start Shopping',
            viewDetails: 'View Details', contactSupport: 'Contact Support',
            announcement: 'Announcement'
        },
        ar: {
            home: 'الرئيسية', products: 'المنتجات', categories: 'التصنيفات', search: 'بحث',
            cart: 'سلة التسوق', account: 'الحساب', login: 'تسجيل الدخول', register: 'إنشاء حساب',
            logout: 'تسجيل الخروج', orders: 'طلباتي', profile: 'الملف الشخصي',
            addToCart: 'أضف إلى السلة', buyNow: 'اشتري الآن', checkout: 'إتمام الشراء',
            continueShopping: 'مواصلة التسوق', emptyCart: 'سلة التسوق فارغة',
            subtotal: 'المجموع الفرعي', total: 'المجموع', remove: 'إزالة',
            searchPlaceholder: 'ابحث عن منتجات...', allCategories: 'جميع التصنيفات',
            price: 'السعر', availability: 'التوفر', inStock: 'متوفر',
            outOfStock: 'غير متوفر', instantDelivery: 'تسليم فوري',
            securePayment: 'دفع آمن', support247: 'دعم على مدار الساعة',
            moneyBack: 'ضمان استرداد الأموال', featured: 'مميز',
            trending: 'الأكثر رواجاً', bestsellers: 'الأكثر مبيعاً', latest: 'أحدث المنتجات',
            viewAll: 'عرض الكل', shopNow: 'تسوق الآن', explore: 'استكشف',
            aboutUs: 'من نحن', contact: 'اتصل بنا', faq: 'الأسئلة الشائعة',
            terms: 'شروط الخدمة', privacy: 'سياسة الخصوصية',
            quickLinks: 'روابط سريعة', customerService: 'خدمة العملاء',
            followUs: 'تابعنا', newsletter: 'النشرة البريدية',
            newsletterPlaceholder: 'أدخل بريدك الإلكتروني', subscribe: 'اشتراك',
            copyright: 'جميع الحقوق محفوظة.', poweredBy: 'مدعوم من NovaKeys',
            loading: 'جاري التحميل...', error: 'خطأ', success: 'نجاح',
            noResults: 'لا توجد نتائج', tryAgain: 'حاول مرة أخرى',
            orderSuccess: 'تم تقديم الطلب بنجاح!',
            orderPending: 'طلبك قيد المراجعة.',
            paymentMethod: 'طريقة الدفع', paymentInstructions: 'تعليمات الدفع',
            copy: 'نسخ', copied: 'تم النسخ!', uploadProof: 'رفع إثبات الدفع',
            dragDrop: 'اسحب وأفلت أو انقر للرفع', fileTypes: 'JPG, PNG, PDF حتى 5 ميجابايت',
            customerInfo: 'معلومات العميل', firstName: 'الاسم الأول',
            lastName: 'الاسم الأخير', email: 'البريد الإلكترонي', phone: 'الهاتف',
            notes: 'ملاحظات الطلب', placeOrder: 'تقديم الطلب',
            orderSummary: 'ملخص الطلب', orderId: 'رقم الطلب',
            orderStatus: 'الحالة', orderDate: 'التاريخ', orderTotal: 'المجموع',
            digitalDelivery: 'التسليم الرقمي', download: 'تحميل',
            yourKeys: 'مفاتيحك', key: 'المفتاح', redeemInstructions: 'تعليمات الاسترداد',
            pending_payment: 'دفع معلق', payment_submitted: 'تم إرسال الدفع',
            payment_review: 'قيد مراجعة الدفع', paid: 'مدفوع', processing: 'قيد التجهيز',
            completed: 'مكتمل', rejected: 'مرفوض', cancelled: 'ملغى',
            loginRequired: 'يرجى تسجيل الدخول لعرض حسابك',
            createAccount: 'إنشاء حساب', haveAccount: 'لديك حساب بالفعل؟',
            noAccount: 'ليس لديك حساب؟', forgotPassword: 'نسيت كلمة المرور؟',
            password: 'كلمة المرور', confirmPassword: 'تأكيد كلمة المرور',
            name: 'الاسم', save: 'حفظ', update: 'تحديث',
            invalidEmail: 'بريد إلكتروني غير صالح', required: 'مطلوب',
            passwordMismatch: 'كلمات المرور غير متطابقة', weakPassword: 'كلمة المرور ضعيفة',
            loginError: 'فشل تسجيل الدخول', registerError: 'فشل إنشاء الحساب',
            authSuccess: 'مرحباً بعودتك!', registerSuccess: 'تم إنشاء الحساب!',
            or: 'أو',
            baridiMob: 'بريدي موب', redotPay: 'ريدوت باي', paypal: 'باي بال',
            payWith: 'ادفع بـ', proofRequired: 'إثبات الدفع مطلوب',
            orderDetails: 'تفاصيل الطلب', backToOrders: 'العودة للطلبات',
            noOrders: 'لا توجد طلبات بعد', startShopping: 'ابدأ التسوق',
            viewDetails: 'عرض التفاصيل', contactSupport: 'تواصل مع الدعم',
            announcement: 'إعلان'
        }
    },

    t: (key) => {
        const val = I18n.data[I18n.lang]?.[key];
        return val !== undefined ? val : I18n.data.en[key] || key;
    },

    setLang: (lang) => {
        I18n.lang = lang;
        localStorage.setItem('novakeys-lang', lang);
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        I18n.updatePage();
    },

    updatePage: () => {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (el.tagName === 'INPUT' && el.placeholder) el.placeholder = I18n.t(key);
            else el.textContent = I18n.t(key);
        });
    },

    init: () => {
        document.documentElement.lang = I18n.lang;
        document.documentElement.dir = I18n.lang === 'ar' ? 'rtl' : 'ltr';
    }
};

I18n.init();

// ============================================
//   STATE MANAGEMENT
// ============================================

const AppState = {
    products: [],
    categories: [
        { id: 'gaming', name: 'Gaming', icon: 'fas fa-gamepad', order: 0, active: true },
        { id: 'software', name: 'Software', icon: 'fas fa-laptop-code', order: 1, active: true },
        { id: 'subscriptions', name: 'Subscriptions', icon: 'fas fa-calendar-alt', order: 2, active: true },
        { id: 'gift-cards', name: 'Gift Cards', icon: 'fas fa-gift', order: 3, active: true }
    ],
    cart: JSON.parse(localStorage.getItem('novakeys-cart') || '[]'),
    settings: {
        siteName: 'NovaKeys',
        siteDescription: 'Premium Digital Marketplace',
        currency: 'USD',
        baridiMobRip: '',
        redotPayId: '',
        paypalClientId: '',
        whatsappNumber: '',
        emailAddress: '',
        enablePaypal: false,
        enableBaridiMob: false,
        enableRedotPay: false,
        baridiInstructions: '',
        redotInstructions: ''
    },
    cms: {
        homepage: {},
        footer: {},
        faq: { items: [] },
        seo: {},
        announcement: {}
    },
    notifications: [],
    customers: [],
    orders: [],
    reviews: [],
    heroSlides: [],
    coupons: [],
    subscribers: [],
    currentUser: null,
    listeners: []
};

// ============================================
//   CUSTOMER AUTH
// ============================================

const CustomerAuth = {
    init: () => {
        if (!window.firebaseAuth) return;
        window.firebaseAuth.onAuthStateChanged((user) => {
            AppState.currentUser = user;
            CustomerAuth.updateUI();
            document.dispatchEvent(new CustomEvent('novakeys:customerAuthChanged', { detail: { user } }));
        });
    },

    updateUI: () => {
        const user = AppState.currentUser;
        const authLinks = document.querySelectorAll('.auth-links');
        const userMenu = document.querySelectorAll('.user-menu');
        authLinks.forEach(el => el.style.display = user ? 'none' : 'flex');
        userMenu.forEach(el => {
            el.style.display = user ? 'flex' : 'none';
            const nameEl = el.querySelector('.user-name');
            // `user` is null whenever nobody is signed in. Reading user.displayName here
            // threw "Cannot read properties of null" on every logged-out page load, which
            // aborted the rest of this auth callback.
            if (nameEl) nameEl.textContent = user ? (user.displayName || (user.email || '').split('@')[0] || 'User') : '';
        });
    },

    register: async (email, password, firstName, lastName) => {
        if (!window.firebaseAuth) return { success: false, error: 'Auth not available' };
        try {
            const cred = await window.firebaseAuth.createUserWithEmailAndPassword(email, password);
            await cred.user.updateProfile({ displayName: `${firstName} ${lastName}` });
            await window.firebaseCollections.customers.doc(cred.user.uid).set({
                uid: cred.user.uid, firstName, lastName, email, phone: '',
                orders: 0, totalSpent: 0, createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            });
            return { success: true, user: cred.user };
        } catch (err) {
            let msg = 'Registration failed';
            if (err.code === 'auth/email-already-in-use') msg = 'Email already in use';
            else if (err.code === 'auth/invalid-email') msg = 'Invalid email';
            else if (err.code === 'auth/weak-password') msg = 'Password too weak';
            return { success: false, error: msg };
        }
    },

    login: async (email, password) => {
        if (!window.firebaseAuth) return { success: false, error: 'Auth not available' };
        try {
            const cred = await window.firebaseAuth.signInWithEmailAndPassword(email, password);
            return { success: true, user: cred.user };
        } catch (err) {
            let msg = 'Login failed';
            if (err.code === 'auth/user-not-found') msg = 'Account not found';
            else if (err.code === 'auth/wrong-password') msg = 'Incorrect password';
            else if (err.code === 'auth/invalid-credential') msg = 'Invalid email or password';
            else if (err.code === 'auth/user-disabled') msg = 'Account disabled';
            return { success: false, error: msg };
        }
    },

    logout: async () => {
        if (!window.firebaseAuth) return;
        await window.firebaseAuth.signOut();
        window.location.reload();
    },

    resetPassword: async (email) => {
        if (!window.firebaseAuth) return { success: false, error: 'Auth not available' };
        try {
            await window.firebaseAuth.sendPasswordResetEmail(email);
            return { success: true };
        } catch (err) {
            return { success: false, error: 'Failed to send reset email' };
        }
    }
};

// ============================================
//   PRODUCTS
// ============================================

const Products = {
    load: (callback) => {
        if (!window.firebaseDB) {
            Products.loadDemoData();
            if (callback) callback(AppState.products);
            return;
        }
        const unsub = window.firebaseCollections.products.orderBy('createdAt', 'desc').onSnapshot((snapshot) => {
            AppState.products = [];
            snapshot.forEach(doc => AppState.products.push({ id: doc.id, ...doc.data() }));
            Products.loadCategories(() => {
                if (callback) callback(AppState.products);
                Products.renderHomepageSections();
            });
        }, (error) => {
            // Do NOT fall back to demo data here. This listener is only attached when a real
            // Firebase project is configured, so an error means a genuine outage / rules /
            // index problem. Injecting the sample catalogue would show customers fake products
            // at fake prices that they could add to a cart and try to buy.
            console.error('Products error:', error);
            AppState.products = [];
            Products.showLoadError();
            if (callback) callback(AppState.products);
        });
        AppState.listeners.push(unsub);
    },

    loadCategories: (callback) => {
        if (!window.firebaseDB) {
            if (callback) callback(AppState.categories);
            return;
        }
        const unsub = window.firebaseCollections.categories.orderBy('order', 'asc').onSnapshot((snapshot) => {
            AppState.categories = [];
            snapshot.forEach(doc => AppState.categories.push({ id: doc.id, ...doc.data() }));
            Products.updateCategoryUI();
            if (callback) callback(AppState.categories);
        }, (error) => {
            console.error('Categories error:', error);
            if (callback) callback(AppState.categories);
        });
        AppState.listeners.push(unsub);
    },

    updateCategoryUI: () => {
        const nav = document.getElementById('category-nav');
        if (nav) {
            const activeCats = AppState.categories.filter(c => c.active !== false);
            nav.innerHTML = activeCats.map(c => `<a href="search.html?cat=${encodeURIComponent(c.id)}" class="category-nav-link">${_e(c.name)}</a>`).join('');
        }
        const filterSelects = document.querySelectorAll('[data-category-filter]');
        filterSelects.forEach(sel => {
            const current = sel.value;
            sel.innerHTML = `<option value="">${I18n.t('allCategories')}</option>` +
                AppState.categories.filter(c => c.active !== false).map(c => `<option value="${_a(c.id)}">${_e(c.name)}</option>`).join('');
            if (current) sel.value = current;
        });
    },

    // Shown instead of silently rendering an empty (or fake) catalogue when Firestore
    // cannot be reached, so customers see an honest message rather than "no products".
    showLoadError: () => {
        const msg = '<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-muted);">' +
            '<i class="fas fa-exclamation-triangle" style="color:var(--neon-pink);"></i> ' +
            "We couldn't load products right now. Please refresh the page or try again shortly.</div>";
        ['featured-products', 'trending-products', 'bestseller-products', 'latest-products',
         'search-results', 'category-products', 'product-detail'].forEach(id => {
            const el = document.getElementById(id);
            if (el) el.innerHTML = msg;
        });
    },

    // Sample catalogue for running the static files with NO Firebase project configured.
    // Only ever called when window.firebaseDB is absent (demo mode) — never as an error
    // fallback on a live store.
    loadDemoData: () => {
        AppState.products = [
            { id: 'prod-1', name: 'Steam Wallet $50', category: 'gaming', platform: 'Steam', price: 45.00, oldPrice: 50.00, stock: 100, image: 'https://images.unsplash.com/photo-1612287230217-8c7c6c170b95?w=400', description: 'Steam Wallet Code for $50', featured: true, bestSeller: true, trending: false, instantDelivery: true, specifications: { 'Region': 'Global', 'Delivery': 'Instant' } },
            { id: 'prod-2', name: 'Xbox Game Pass Ultimate', category: 'gaming', platform: 'Xbox', price: 14.99, oldPrice: null, stock: 50, image: 'https://images.unsplash.com/photo-1605901309584-818e25960a8f?w=400', description: '1 Month Xbox Game Pass Ultimate', featured: true, bestSeller: false, trending: true, instantDelivery: true, specifications: { 'Duration': '1 Month', 'Platform': 'Xbox/PC' } },
            { id: 'prod-3', name: 'Adobe Creative Cloud', category: 'software', platform: 'Adobe', price: 52.99, oldPrice: 79.99, stock: 30, image: 'https://images.unsplash.com/photo-1563986768609-322da13575f3?w=400', description: 'Adobe Creative Cloud Subscription', featured: false, bestSeller: true, trending: false, instantDelivery: true, specifications: { 'Duration': '1 Month', 'Devices': '2' } },
            { id: 'prod-4', name: 'Netflix Premium', category: 'subscriptions', platform: 'Netflix', price: 15.99, oldPrice: null, stock: 200, image: 'https://images.unsplash.com/photo-1574375927938-d5a98e8ffe85?w=400', description: 'Netflix Premium 4K Subscription', featured: true, bestSeller: false, trending: true, instantDelivery: true, specifications: { 'Screens': '4', 'Quality': '4K UHD' } },
            { id: 'prod-5', name: 'Amazon Gift Card $100', category: 'gift-cards', platform: 'Amazon', price: 95.00, oldPrice: 100.00, stock: 75, image: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400', description: 'Amazon Gift Card worth $100', featured: false, bestSeller: true, trending: false, instantDelivery: true, specifications: { 'Value': '$100', 'Region': 'US' } },
            { id: 'prod-6', name: 'PlayStation Plus Essential', category: 'gaming', platform: 'PlayStation', price: 9.99, oldPrice: null, stock: 60, image: 'https://images.unsplash.com/photo-1606144042614-b2417e99c4e3?w=400', description: 'PS Plus Essential 1 Month', featured: false, bestSeller: false, trending: true, instantDelivery: true, specifications: { 'Duration': '1 Month', 'Platform': 'PS4/PS5' } },
            { id: 'prod-7', name: 'Spotify Premium', category: 'subscriptions', platform: 'Spotify', price: 9.99, oldPrice: null, stock: 150, image: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=400', description: 'Spotify Premium Subscription', featured: false, bestSeller: true, trending: false, instantDelivery: true, specifications: { 'Duration': '1 Month', 'Quality': '320kbps' } },
            { id: 'prod-8', name: 'Microsoft Office 365', category: 'software', platform: 'Microsoft', price: 69.99, oldPrice: 99.99, stock: 40, image: 'https://images.unsplash.com/photo-1633419461186-7d40a38105ec?w=400', description: 'Office 365 Personal Subscription', featured: true, bestSeller: false, trending: false, instantDelivery: true, specifications: { 'Duration': '1 Year', 'Devices': '5' } }
        ];
    },

    renderHomepageSections: () => {
        const renderGrid = (containerId, filterFn, emptyMsg) => {
            const container = document.getElementById(containerId);
            if (!container) return;
            const items = AppState.products.filter(filterFn).slice(0, 8);
            if (items.length === 0) {
                container.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:2rem;color:var(--text-muted);">${emptyMsg}</div>`;
                return;
            }
            container.innerHTML = items.map(p => Products.createProductCard(p)).join('');
        };
        renderGrid('featured-products', p => p.featured && p.disabled !== true, 'No featured products');
        renderGrid('trending-products', p => p.trending && p.disabled !== true, 'No trending products');
        renderGrid('bestseller-products', p => p.bestSeller && p.disabled !== true, 'No bestsellers');
        renderGrid('latest-products', p => p.disabled !== true, 'No products available');
    },

    createProductCard: (product) => {
        const safeImage = _safeImg(product.image);
        const safeName = _e(product.name);
        const safePlatform = _e(product.platform);
        const safeId = _safeId(product.id);
        const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
        return `
        <div class="product-card" data-product-id="${safeId}">
            <div class="product-image-wrapper">
                <img src="${safeImage}" alt="${safeName}" class="product-image" loading="lazy">
                ${discount > 0 ? `<span class="product-badge">-${discount}%</span>` : ''}
                ${product.instantDelivery ? `<div class="instant-delivery-badge"><i class="fas fa-bolt"></i></div>` : ''}
                <div class="product-overlay">
                    <button class="product-action-btn" onclick="event.stopPropagation(); Cart.add('${safeId}')" title="${I18n.t('addToCart')}"><i class="fas fa-shopping-cart"></i></button>
                    <button class="product-action-btn" onclick="event.stopPropagation(); window.location.href='product.html?id=${safeId}'" title="${I18n.t('viewDetails')}"><i class="fas fa-eye"></i></button>
                </div>
            </div>
            <div class="product-info">
                <div class="product-category">${safePlatform}</div>
                <h3 class="product-title">${safeName}</h3>
                <div class="product-price">
                    <span class="current-price">${Utils.formatPrice(product.price)}</span>
                    ${product.oldPrice ? `<span class="old-price">${Utils.formatPrice(product.oldPrice)}</span>` : ''}
                </div>
                <div class="product-stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                    <i class="fas ${product.stock > 0 ? 'fa-check-circle' : 'fa-times-circle'}"></i>
                    ${product.stock > 0 ? I18n.t('inStock') : I18n.t('outOfStock')}
                </div>
            </div>
        </div>`;
    },

    search: (query, category, callback) => {
        // A product hidden by the admin ("Disable Product") must never appear on the storefront,
        // even though it stays in AppState.products so the admin panel can still manage it.
        let results = AppState.products.filter(p => p.disabled !== true);
        const filters = (category && typeof category === 'object') ? category : { category };
        if (query) {
            const q = query.toLowerCase();
            results = results.filter(p => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q) || p.platform?.toLowerCase().includes(q));
        }
        if (filters.category) results = results.filter(p => p.category === filters.category);
        if (filters.minPrice !== undefined && filters.minPrice !== null && filters.minPrice !== '')
            results = results.filter(p => p.price >= Number(filters.minPrice));
        if (filters.maxPrice !== undefined && filters.maxPrice !== null && filters.maxPrice !== '')
            results = results.filter(p => p.price <= Number(filters.maxPrice));
        if (callback) callback(results);
        return results;
    }
};

// ============================================
//   CART
// ============================================

const Cart = {
    add: (productId, quantity = 1) => {
        const product = AppState.products.find(p => p.id === productId);
        if (!product || product.disabled === true || product.stock <= 0) { UI.showToast('Product not available', 'error'); return; }
        const existing = AppState.cart.find(item => item.productId === productId);
        if (existing) { existing.quantity += quantity; }
        else { AppState.cart.push({ productId, quantity, price: product.price, name: product.name, image: product.image }); }
        Cart.save(); Cart.updateUI();
        UI.showToast(`${product.name} added to cart`, 'success');
    },

    remove: (productId) => {
        AppState.cart = AppState.cart.filter(item => item.productId !== productId);
        Cart.save(); Cart.updateUI();
        if (document.getElementById('cart-items')) Cart.renderCartPage();
    },

    updateQuantity: (productId, quantity) => {
        const item = AppState.cart.find(i => i.productId === productId);
        if (item) { item.quantity = Math.max(1, quantity); Cart.save(); Cart.updateUI(); }
        if (document.getElementById('cart-items')) Cart.renderCartPage();
    },

    save: () => { localStorage.setItem('novakeys-cart', JSON.stringify(AppState.cart)); },

    getTotal: () => AppState.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    getCount: () => AppState.cart.reduce((sum, item) => sum + item.quantity, 0),

    updateUI: () => {
        const badges = document.querySelectorAll('.cart-count');
        badges.forEach(badge => { badge.textContent = Cart.getCount(); badge.style.display = Cart.getCount() > 0 ? 'flex' : 'none'; });
    },

    renderCartPage: () => {
        const container = document.getElementById('cart-items');
        const summary = document.getElementById('cart-summary');
        if (!container) return;
        if (AppState.cart.length === 0) {
            container.innerHTML = `<div style="text-align:center;padding:3rem;"><i class="fas fa-shopping-cart" style="font-size:3rem;color:var(--text-muted);margin-bottom:1rem;"></i><h3>${I18n.t('emptyCart')}</h3><p style="color:var(--text-muted);"><a href="search.html" class="btn btn-primary" style="margin-top:1rem;">${I18n.t('continueShopping')}</a></p></div>`;
            if (summary) summary.style.display = 'none';
            return;
        }
        container.innerHTML = AppState.cart.map(item => {
            const product = AppState.products.find(p => p.id === item.productId);
            const safeImage = _safeImg(item.image);
            const safeName = _e(item.name);
            const safeId = _safeId(item.productId);
            return `<div class="cart-item" style="display:flex;gap:1.5rem;padding:1.5rem;background:var(--bg-glass);border-radius:var(--radius-md);margin-bottom:1rem;">
                <img src="${safeImage}" style="width:100px;height:100px;object-fit:cover;border-radius:var(--radius-sm);" alt="${safeName}">
                <div style="flex:1;"><h4 style="margin-bottom:0.5rem;">${safeName}</h4><p style="color:var(--neon-cyan);font-weight:600;">${Utils.formatPrice(item.price)}</p></div>
                <div style="display:flex;align-items:center;gap:0.5rem;">
                    <button class="btn btn-glass btn-sm" onclick="Cart.updateQuantity('${safeId}', ${item.quantity - 1})"><i class="fas fa-minus"></i></button>
                    <span style="min-width:2rem;text-align:center;font-weight:600;">${item.quantity}</span>
                    <button class="btn btn-glass btn-sm" onclick="Cart.updateQuantity('${safeId}', ${item.quantity + 1})"><i class="fas fa-plus"></i></button>
                </div>
                <div style="text-align:right;min-width:100px;"><p style="font-weight:700;color:var(--neon-cyan);">${Utils.formatPrice(item.price * item.quantity)}</p><button class="btn btn-glass btn-sm" onclick="Cart.remove('${safeId}')" style="color:var(--neon-pink);"><i class="fas fa-trash"></i> ${I18n.t('remove')}</button></div>
            </div>`;
        }).join('');
        if (summary) {
            summary.style.display = 'block';
            summary.innerHTML = `<div style="background:var(--bg-glass);padding:1.5rem;border-radius:var(--radius-md);">
                <h4 style="margin-bottom:1rem;">${I18n.t('orderSummary')}</h4>
                <div style="display:flex;justify-content:space-between;margin-bottom:0.5rem;"><span>${I18n.t('subtotal')}</span><span>${Utils.formatPrice(Cart.getTotal())}</span></div>
                <div style="display:flex;justify-content:space-between;margin-bottom:1rem;font-weight:700;font-size:1.1rem;border-top:1px solid var(--border-glass);padding-top:1rem;"><span>${I18n.t('total')}</span><span style="color:var(--neon-cyan);">${Utils.formatPrice(Cart.getTotal())}</span></div>
                <a href="checkout.html" class="btn btn-primary w-full" style="margin-bottom:0.5rem;">${I18n.t('checkout')}</a>
                <a href="search.html" class="btn btn-glass w-full">${I18n.t('continueShopping')}</a>
            </div>`;
        }
    }
};

// ============================================
//   ORDERS
// ============================================

// Single source of truth in the frontend for which currency each payment method charges in.
// Must mirror paymentCurrency() in firestore.rules — the Rules are the real enforcement.
// Exposed on window so pages can READ it rather than re-declaring a `const` of the same
// name (a global redeclaration kills the entire script that does it).
const PAYMENT_CURRENCY = { redot: 'USD', paypal: 'USD', baridi: 'DZD' };
window.PAYMENT_CURRENCY = PAYMENT_CURRENCY;

const Orders = {
    // No Cloud Functions: the browser writes the order document directly, but every
    // security-sensitive field (price, name, image, currency, status) is re-read fresh from
    // /products here and then re-validated by Firestore Rules on write - the client's numbers
    // are never trusted as the source of truth, they're just what gets checked.
    create: async ({ items, customer, paymentMethod, paymentReference, notes }) => {
        try {
            if (!window.firebaseDB || !window.firebaseAuth || !window.firebaseAuth.currentUser)
                throw new Error('Please log in to place an order.');
            if (!items || !items.length) throw new Error('Your cart is empty.');
            if (items.length > 6) throw new Error('Please check out 6 or fewer items at a time.');
            const currency = PAYMENT_CURRENCY[paymentMethod];
            if (!currency) throw new Error('Unsupported payment method.');
            if (!paymentReference || !String(paymentReference).trim()) throw new Error('A payment/transaction reference is required.');

            const uid = window.firebaseAuth.currentUser.uid;
            let subtotal = 0;
            const orderItems = [];
            // BUG FIX: this used to always charge product.price (a USD amount) as the order
            // total, even when paymentMethod was 'baridi' and currency was 'DZD' — e.g. a $45
            // product paid via BaridiMob created a valid order for "45 DZD" (≈ $0.33). DZD and
            // USD are different currencies; the number must come from a DZD-denominated price,
            // never from converting the USD number in JS. Products now carry an explicit,
            // admin-set `priceDZD` for this (see admin/index.html's product form). A product
            // with no priceDZD set simply cannot be bought via BaridiMob yet.
            for (const raw of items) {
                const qty = parseInt(raw.quantity, 10);
                if (!raw.productId || !Number.isInteger(qty) || qty < 1 || qty > 10)
                    throw new Error('Invalid item in cart.');
                const pSnap = await window.firebaseCollections.products.doc(raw.productId).get();
                if (!pSnap.exists) throw new Error(`Product no longer available: ${raw.productId}`);
                const p = pSnap.data();
                if (p.disabled === true) throw new Error(`Product is unavailable: ${p.name || raw.productId}`);
                let price;
                if (currency === 'DZD') {
                    price = Number(p.priceDZD) || 0;
                    if (price <= 0) throw new Error(`${p.name || 'This product'} is not yet available for BaridiMob (DZD) payment. Please choose PayPal or RedotPay, or contact support.`);
                } else {
                    price = Number(p.price) || 0;
                }
                subtotal += price * qty;
                orderItems.push({ productId: raw.productId, name: p.name || '', image: (typeof p.image === 'string' ? p.image : ''), price, quantity: qty });
            }
            const total = subtotal;

            const order = {
                customerId: uid,
                customerFirstName: (customer.firstName || '').toString().trim(),
                customerLastName: (customer.lastName || '').toString().trim(),
                customerEmail: (customer.email || '').toString().trim(),
                customerPhone: (customer.phone || '').toString().trim(),
                items: orderItems,
                subtotal, total, currency,
                paymentMethod, paymentReference: String(paymentReference).trim(),
                orderStatus: 'pending_payment', status: 'pending_payment',
                paymentStatus: 'unpaid',
                receiptEmailStatus: 'pending',
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            };
            if (notes && String(notes).trim()) order.notes = String(notes).trim().slice(0, 1000);

            const orderRef = await window.firebaseCollections.orders.add(order);

            // Best-effort admin notification; restricted shape enforced by Firestore Rules.
            // If this fails (e.g. rules reject an unexpected shape), the order itself still succeeded.
            window.firebaseCollections.notifications.add({
                type: 'new_order', title: 'New Order',
                message: `Order #${orderRef.id} for ${total.toFixed(2)} ${currency}`,
                orderId: orderRef.id, read: false,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            }).catch((e) => console.error('notification write failed', e));

            AppState.cart = []; Cart.save(); Cart.updateUI();
            return { success: true, orderId: orderRef.id, subtotal, total, currency };
        } catch (error) {
            console.error('Order error:', error);
            return { success: false, error: (error && error.message) || 'Failed to place order' };
        }
    },

    loadCustomerOrders: async (callback) => {
        // Read the signed-in user straight from Firebase Auth rather than AppState.currentUser.
        // AppState.currentUser is populated by CustomerAuth's own onAuthStateChanged listener,
        // so a page with its own listener (account.html) could call this first and see null —
        // which silently rendered "No orders yet" to customers who did have orders.
        const user = (window.firebaseAuth && window.firebaseAuth.currentUser) || AppState.currentUser;
        if (!window.firebaseDB || !user) {
            if (callback) callback([]);
            return [];
        }
        try {
            const snap = await window.firebaseCollections.orders
                .where('customerId', '==', user.uid)
                .orderBy('createdAt', 'desc').get();
            const orders = [];
            snap.forEach(d => orders.push({ id: d.id, ...d.data() }));
            if (callback) callback(orders);
            return orders;
        } catch (e) {
            console.error(e);
            if (callback) callback([]);
            return [];
        }
    },

    getOrder: async (orderId) => {
        if (!window.firebaseDB) return null;
        try {
            const doc = await window.firebaseCollections.orders.doc(orderId).get();
            return doc.exists ? { id: doc.id, ...doc.data() } : null;
        } catch (e) { console.error(e); return null; }
    }
};

// ============================================
//   SETTINGS & CMS
// ============================================

const SiteConfig = {
    load: async () => {
        if (!window.firebaseDB) return;
        try {
            const [settingsDoc, homepageDoc, footerDoc, faqDoc, seoDoc, announceDoc] = await Promise.all([
                window.firebaseCollections.settings.doc('general').get(),
                window.firebaseCollections.homepage.doc('content').get(),
                window.firebaseCollections.footer.doc('content').get(),
                window.firebaseCollections.faq.doc('content').get(),
                window.firebaseCollections.seo.doc('general').get(),
                window.firebaseCollections.announcements.doc('current').get()
            ]);
            if (settingsDoc.exists) { AppState.settings = { ...AppState.settings, ...settingsDoc.data() }; SiteConfig.applySettings(); }
            if (homepageDoc.exists) { AppState.cms.homepage = homepageDoc.data(); SiteConfig.applyHomepage(); }
            if (footerDoc.exists) { AppState.cms.footer = footerDoc.data(); SiteConfig.applyFooter(); }
            if (faqDoc.exists) { AppState.cms.faq = faqDoc.data(); }
            if (seoDoc.exists) { AppState.cms.seo = seoDoc.data(); SiteConfig.applySEO(); }
            if (announceDoc.exists) { AppState.cms.announcement = announceDoc.data(); SiteConfig.applyAnnouncement(); }
        } catch (e) { console.error('SiteConfig load error:', e); }
    },

    applySettings: () => {
        const s = AppState.settings;
        document.title = s.siteName || 'NovaKeys';
        const desc = document.querySelector('meta[name="description"]');
        if (desc) desc.content = s.siteDescription || '';
        const whatsappEls = document.querySelectorAll('[data-whatsapp]');
        whatsappEls.forEach(el => el.href = `https://wa.me/${s.whatsappNumber?.replace(/\D/g, '') || ''}`);
        const emailEls = document.querySelectorAll('[data-email]');
        emailEls.forEach(el => el.href = `mailto:${s.emailAddress || ''}`);
    },

    applyHomepage: () => {
        const d = AppState.cms.homepage;
        const setText = (id, val) => { const el = document.getElementById(id); if (el && val) el.textContent = val; };
        const setAttr = (id, attr, val) => { const el = document.getElementById(id); if (el && val) el.setAttribute(attr, val); };
        setText('hero-title', d.heroTitle);
        setText('hero-subtitle', d.heroSubtitle);
        setText('hero-description', d.heroDescription);
        setText('hero-btn-text', d.heroButtonText);
        setAttr('hero-btn', 'href', d.heroButtonLink);
        setText('featured-title', d.featuredTitle);
        setText('trending-title', d.trendingTitle);
        setText('bestseller-title', d.bestsellerTitle);
        setText('latest-title', d.latestTitle);
    },

    applyFooter: () => {
        const d = AppState.cms.footer;
        const setText = (id, val) => { const el = document.getElementById(id); if (el && val) el.textContent = val; };
        const setAttr = (id, attr, val) => { const el = document.getElementById(id); if (el && val) el.setAttribute(attr, val); };
        setText('footer-desc', d.description);
        setAttr('footer-facebook', 'href', d.facebook);
        setAttr('footer-twitter', 'href', d.twitter);
        setAttr('footer-instagram', 'href', d.instagram);
        setAttr('footer-discord', 'href', d.discord);
        setAttr('footer-youtube', 'href', d.youtube);
    },

    applySEO: () => {
        const d = AppState.cms.seo;
        if (d.title) document.title = d.title;
        const desc = document.querySelector('meta[name="description"]');
        if (desc && d.description) desc.content = d.description;
        const ogTitle = document.querySelector('meta[property="og:title"]');
        if (ogTitle && d.ogTitle) ogTitle.content = d.ogTitle;
        const ogDesc = document.querySelector('meta[property="og:description"]');
        if (ogDesc && d.ogDescription) ogDesc.content = d.ogDescription;
        const ogImage = document.querySelector('meta[property="og:image"]');
        if (ogImage && d.ogImage) ogImage.content = d.ogImage;
        const canonical = document.querySelector('link[rel="canonical"]');
        if (canonical && d.canonical) canonical.href = d.canonical;
    },

    applyAnnouncement: () => {
        const d = AppState.cms.announcement;
        const bar = document.getElementById('announcement-bar');
        if (!bar) return;
        if (d.active && d.text) {
            bar.style.display = 'block';
            bar.innerHTML = d.link ? `<a href="${d.link}" style="color:inherit;text-decoration:underline;">${_e(d.text)}</a>` : _e(d.text);
        } else {
            bar.style.display = 'none';
        }
    }
};

// ============================================
//   UTILITIES
// ============================================

const Utils = {
    formatPrice: (price) => {
        if (price == null) return '$0.00';
        const currency = AppState.settings?.currency || 'USD';
        const symbols = { USD: '$', EUR: '€', GBP: '£', DZD: 'د.ج' };
        const symbol = symbols[currency] || '$';
        return currency === 'DZD' ? `${price.toFixed(2)} ${symbol}` : `${symbol}${price.toFixed(2)}`;
    },

    formatDate: (date) => {
        if (!date) return 'N/A';
        const d = date instanceof Date ? date : new Date(date);
        return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
    },

    generateId: () => 'ORD-' + Date.now().toString(36).toUpperCase() + '-' + Math.random().toString(36).substr(2, 4).toUpperCase(),

    debounce: (func, wait) => {
        let timeout;
        return (...args) => { clearTimeout(timeout); timeout = setTimeout(() => func(...args), wait); };
    },

    validateEmail: (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email),
    validatePhone: (phone) => /^[\+]?[(]?[0-9]{3}[)]?[-\s\.]?[0-9]{3}[-\s\.]?[0-9]{4,6}$/.test(phone),
    validateRequired: (val) => val && val.toString().trim().length > 0,
    validatePrice: (price) => !isNaN(parseFloat(price)) && parseFloat(price) >= 0,
    validateUrl: (url) => { try { new URL(url); return true; } catch { return false; } }
};

// ============================================
//   UI
// ============================================

const UI = {
    init: () => {
        UI.setupMobileMenu();
        UI.setupScrollEffects();
        UI.setupLazyLoading();
        Cart.updateUI();
        CustomerAuth.init();
        SiteConfig.load();
        Products.load(() => {
            if (document.getElementById('featured-products')) Products.renderHomepageSections();
            if (document.getElementById('cart-items')) Cart.renderCartPage();
            if (document.getElementById('search-results')) UI.renderSearchResults();
            if (document.getElementById('product-detail')) UI.renderProductDetail();
            if (document.getElementById('category-products')) UI.renderCategoryProducts();
        });
        UI.setupLanguageSwitcher();
    },

    setupLanguageSwitcher: () => {
        const switcher = document.getElementById('lang-switcher');
        if (!switcher) return;
        switcher.innerHTML = `
            <button class="lang-btn ${I18n.lang === 'en' ? 'active' : ''}" onclick="I18n.setLang('en')">EN</button>
            <span style="color:var(--text-muted);">|</span>
            <button class="lang-btn ${I18n.lang === 'ar' ? 'active' : ''}" onclick="I18n.setLang('ar')">AR</button>
        `;
    },

    setupMobileMenu: () => {
        const toggle = document.getElementById('mobile-menu-toggle');
        const nav = document.getElementById('main-nav');
        if (toggle && nav) {
            toggle.addEventListener('click', () => nav.classList.toggle('active'));
            document.addEventListener('click', (e) => { if (!nav.contains(e.target) && !toggle.contains(e.target)) nav.classList.remove('active'); });
        }
    },

    setupScrollEffects: () => {
        const header = document.getElementById('main-header');
        if (header) {
            window.addEventListener('scroll', () => {
                if (window.scrollY > 100) header.classList.add('scrolled');
                else header.classList.remove('scrolled');
            });
        }
    },

    setupLazyLoading: () => {
        if ('IntersectionObserver' in window) {
            const observer = new IntersectionObserver((entries) => {
                entries.forEach(entry => {
                    if (entry.isIntersecting) {
                        const img = entry.target;
                        if (img.dataset.src) { img.src = img.dataset.src; img.removeAttribute('data-src'); }
                        observer.unobserve(img);
                    }
                });
            });
            document.querySelectorAll('img[data-src]').forEach(img => observer.observe(img));
        }
    },

    showToast: (message, type = 'info') => {
        const toast = document.createElement('div');
        toast.className = `toast toast-${type}`;
        toast.style.cssText = 'position:fixed;bottom:2rem;right:2rem;padding:1rem 1.5rem;border-radius:var(--radius-md);background:var(--bg-glass);border:1px solid var(--border-glass);color:var(--text-primary);z-index:9999;backdrop-filter:blur(10px);animation:slideIn 0.3s ease;';
        const icons = { success: 'fa-check-circle', error: 'fa-exclamation-circle', warning: 'fa-exclamation-triangle', info: 'fa-info-circle' };
        const colors = { success: 'var(--neon-cyan)', error: 'var(--neon-pink)', warning: 'var(--neon-purple)', info: 'var(--neon-blue)' };
        toast.innerHTML = `<i class="fas ${icons[type]}" style="color:${colors[type]};margin-right:0.5rem;"></i>${message}`;
        document.body.appendChild(toast);
        setTimeout(() => { toast.style.animation = 'slideOut 0.3s ease'; setTimeout(() => toast.remove(), 300); }, 3000);
    },

    openModal: (modalId) => { const modal = document.getElementById(modalId); if (modal) modal.classList.add('active'); },
    closeModal: (modalId) => { const modal = document.getElementById(modalId); if (modal) modal.classList.remove('active'); },

    renderSearchResults: () => {
        const container = document.getElementById('search-results');
        const queryEl = document.getElementById('search-query');
        const query = new URLSearchParams(window.location.search).get('q') || '';
        const category = new URLSearchParams(window.location.search).get('cat') || '';
        if (queryEl) queryEl.textContent = query ? `Results for "${query}"` : 'All Products';
        if (!container) return;
        const results = Products.search(query, category);
        if (results.length === 0) {
            container.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;"><i class="fas fa-search" style="font-size:3rem;color:var(--text-muted);margin-bottom:1rem;"></i><h3>${I18n.t('noResults')}</h3><p style="color:var(--text-muted);">${I18n.t('tryAgain')}</p></div>`;
            return;
        }
        container.innerHTML = results.map(p => Products.createProductCard(p)).join('');
    },

    renderProductDetail: () => {
        const container = document.getElementById('product-detail');
        if (!container) return;
        const id = new URLSearchParams(window.location.search).get('id');
        const product = AppState.products.find(p => p.id === id && p.disabled !== true);
        if (!product) { container.innerHTML = '<div style="text-align:center;padding:3rem;"><h3>Product not found</h3></div>'; return; }
        const safeImage = _safeImg(product.image);
        const safeName = _e(product.name);
        const discount = product.oldPrice ? Math.round((1 - product.price / product.oldPrice) * 100) : 0;
        const specs = Object.entries(product.specifications || {}).map(([k, v]) => `<div style="display:flex;justify-content:space-between;padding:0.5rem 0;border-bottom:1px solid var(--border-glass);"><span style="color:var(--text-muted);">${_e(k)}</span><span>${_e(v)}</span></div>`).join('');
        container.innerHTML = `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:3rem;">
                <div><img src="${safeImage}" style="width:100%;border-radius:var(--radius-lg);" alt="${safeName}"></div>
                <div>
                    <div style="color:var(--neon-blue);font-size:0.9rem;margin-bottom:0.5rem;">${_e(product.platform)}</div>
                    <h1 style="margin-bottom:1rem;">${safeName}</h1>
                    <div style="display:flex;align-items:center;gap:1rem;margin-bottom:1.5rem;">
                        <span style="font-size:2rem;font-weight:700;color:var(--neon-cyan);">${Utils.formatPrice(product.price)}</span>
                        ${product.oldPrice ? `<span style="font-size:1.2rem;text-decoration:line-through;color:var(--text-muted);">${Utils.formatPrice(product.oldPrice)}</span>` : ''}
                        ${discount > 0 ? `<span style="background:var(--neon-pink);color:#fff;padding:0.25rem 0.75rem;border-radius:var(--radius-sm);font-size:0.8rem;">-${discount}%</span>` : ''}
                    </div>
                    <div style="margin-bottom:1.5rem;" class="product-stock ${product.stock > 0 ? 'in-stock' : 'out-of-stock'}">
                        <i class="fas ${product.stock > 0 ? 'fa-check-circle' : 'fa-times-circle'}"></i> ${product.stock > 0 ? I18n.t('inStock') + ` (${product.stock})` : I18n.t('outOfStock')}
                    </div>
                    <p style="color:var(--text-secondary);margin-bottom:1.5rem;line-height:1.6;">${_e(product.description)}</p>
                    <div style="display:flex;gap:1rem;margin-bottom:1.5rem;">
                        <button class="btn btn-primary btn-lg" onclick="Cart.add('${_safeId(product.id)}')" ${product.stock <= 0 ? 'disabled' : ''}><i class="fas fa-shopping-cart"></i> ${I18n.t('addToCart')}</button>
                        <button class="btn btn-glass btn-lg" onclick="window.location.href='checkout.html?product=${_safeId(product.id)}'" ${product.stock <= 0 ? 'disabled' : ''}><i class="fas fa-bolt"></i> ${I18n.t('buyNow')}</button>
                    </div>
                    ${specs ? `<div style="background:var(--bg-glass);padding:1.5rem;border-radius:var(--radius-md);margin-top:1.5rem;"><h4 style="margin-bottom:1rem;">Specifications</h4>${specs}</div>` : ''}
                </div>
            </div>`;
    },

    renderCategoryProducts: () => {
        const container = document.getElementById('category-products');
        const titleEl = document.getElementById('category-title');
        const cat = new URLSearchParams(window.location.search).get('cat');
        if (!container) return;
        const category = AppState.categories.find(c => c.id === cat);
        if (titleEl) titleEl.textContent = category ? category.name : 'Products';
        const visible = AppState.products.filter(p => p.disabled !== true);
        const results = cat ? visible.filter(p => p.category === cat) : visible;
        if (results.length === 0) {
            container.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;"><h3>No products in this category</h3></div>`;
            return;
        }
        container.innerHTML = results.map(p => Products.createProductCard(p)).join('');
    }
};

// ============================================
//   HELPER FUNCTIONS
// ============================================

function _e(text) { if (text == null) return ''; const d = document.createElement('div'); d.textContent = String(text); return d.innerHTML; }
function _a(text) { if (text == null) return ''; return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
// Product images must be external HTTPS URLs (no Firebase Storage). Reject any other protocol
// (javascript:, data:, vbscript:, file:, blob:, plain http:, etc.) and fall back to the placeholder.
// A local asset, not an external service: assets/placeholder.jpg already ships in the
// project. Every product without a valid image URL — and every broken image URL, since
// _safeImg() falls back here — depended on via.placeholder.com being up. That's a single
// external dependency the whole storefront's visual integrity rested on for no reason.
const PLACEHOLDER_IMG = '/assets/placeholder.jpg';
function _safeImg(url) {
    if (!url || typeof url !== 'string') return PLACEHOLDER_IMG;
    const trimmed = url.trim();
    if (!/^https:\/\//i.test(trimmed)) return PLACEHOLDER_IMG;
    try {
        const u = new URL(trimmed);
        if (u.protocol !== 'https:') return PLACEHOLDER_IMG;
        return trimmed;
    } catch (e) { return PLACEHOLDER_IMG; }
}
function _safeId(text) { if (text == null) return ''; return String(text).replace(/["'\\]/g, ''); }

// ============================================
//   INITIALIZATION
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    UI.init();
});


// ============================================
//   MISSING FUNCTIONS (Phase 3 Fixes)
// ============================================

UI.toggleSearch = () => {
    const overlay = document.querySelector('.search-overlay');
    if (overlay) overlay.classList.toggle('active');
};

UI.toggleMobileMenu = () => {
    const menu = document.querySelector('.mobile-menu');
    if (menu) menu.classList.toggle('active');
};

Cart.renderCartModal = () => {
    const modalBody = document.querySelector('#cart-modal .modal-body');
    if (!modalBody) return;
    if (AppState.cart.length === 0) {
        modalBody.innerHTML = '<div style="text-align:center;padding:2rem;"><i class="fas fa-shopping-cart" style="font-size:2rem;color:var(--text-muted);margin-bottom:1rem;"></i><p>Your cart is empty</p><a href="search.html" class="btn btn-primary" style="margin-top:1rem;">Shop Now</a></div>';
        return;
    }
    modalBody.innerHTML = AppState.cart.map(item => {
        const product = AppState.products.find(p => p.id === item.productId);
        const safeImage = _safeImg(item.image);
        const safeName = _e(item.name);
        const safeId = _safeId(item.productId);
        return `<div style="display:flex;gap:1rem;padding:1rem;border-bottom:1px solid var(--border-glass);">
            <img src="${safeImage}" style="width:60px;height:60px;object-fit:cover;border-radius:var(--radius-sm);">
            <div style="flex:1;"><h4 style="font-size:0.9rem;">${safeName}</h4><p style="font-size:0.8rem;color:var(--text-muted);">Qty: ${item.quantity}</p></div>
            <div style="text-align:right;"><p style="font-weight:700;color:var(--neon-cyan);">${Utils.formatPrice(item.price * item.quantity)}</p>
            <button class="btn btn-glass btn-sm" onclick="Cart.remove('${safeId}')" style="color:var(--neon-pink);"><i class="fas fa-trash"></i></button></div>
        </div>`;
    }).join('') + `<div style="padding:1rem;border-top:2px solid var(--border-glass);margin-top:1rem;">
        <div style="display:flex;justify-content:space-between;font-weight:700;font-size:1.1rem;"><span>Total</span><span style="color:var(--neon-cyan);">${Utils.formatPrice(Cart.getTotal())}</span></div>
        <a href="checkout.html" class="btn btn-primary w-full" style="margin-top:1rem;">Checkout</a>
    </div>`;
};

Cart.clear = () => {
    AppState.cart = [];
    Cart.save();
    Cart.updateUI();
};

Products.getById = (id) => AppState.products.find(p => p.id === id);

Products.renderGrid = (products, containerId, emptyMsg) => {
    const container = document.getElementById(containerId);
    if (!container) return;
    if (!products || products.length === 0) {
        container.innerHTML = `<div style="grid-column:1/-1;text-align:center;padding:3rem;color:var(--text-muted);">${emptyMsg || 'No products found'}</div>`;
        return;
    }
    container.innerHTML = products.map(p => Products.createProductCard(p)).join('');
};

Products.loadSettings = (callback) => {
    SiteConfig.load().then(() => {
        if (callback) callback(AppState.settings);
    }).catch(() => {
        if (callback) callback(AppState.settings);
    });
};

Utils.calculateDiscount = (oldPrice, currentPrice) => {
    if (!oldPrice || oldPrice <= 0 || !currentPrice || currentPrice >= oldPrice) return 0;
    return Math.round((1 - currentPrice / oldPrice) * 100);
};

// Receipt submission via the Google Apps Script Web App as base64 — NO Firebase Storage,
// NO Cloud Functions. The file is sent straight to the admin's inbox as an attachment and is
// never stored by NovaKeys. Ownership of the order is enforced by Apps Script re-reading the
// order from Firestore using the caller's own ID token (Firestore Rules do the real check).
Orders.submitReceipt = async (orderId, transactionId, file) => {
    const ALLOWED = { 'image/jpeg': 1, 'image/jpg': 1, 'image/png': 1, 'application/pdf': 1 };
    if (!orderId) return { success: false, error: 'Order ID missing' };
    if (!transactionId || !String(transactionId).trim()) return { success: false, error: 'Transaction ID is required' };
    if (!file) return { success: false, error: 'Receipt file is required' };
    if (!ALLOWED[file.type]) return { success: false, error: 'Only JPG, JPEG, PNG or PDF files are allowed' };
    if (file.size > 5 * 1024 * 1024) return { success: false, error: 'File must be 5MB or smaller' };

    if (window.IS_DEMO_MODE) return { success: false, error: 'Firebase is not configured. Receipt submission is unavailable.' };

    const endpoint = window.APP_CONFIG && window.APP_CONFIG.receiptEmailEndpoint;
    if (!endpoint || endpoint === 'YOUR_APPS_SCRIPT_WEB_APP_URL')
        return { success: false, error: 'Receipt email is not configured yet. Please contact support.' };
    if (!window.firebaseAuth || !window.firebaseAuth.currentUser)
        return { success: false, error: 'Please log in again and retry.' };

    const ref = String(transactionId).trim();
    try {
        const base64 = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result).split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
        const idToken = await window.firebaseAuth.currentUser.getIdToken();
        const resp = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'text/plain;charset=utf-8' }, // avoids a CORS preflight against Apps Script
            body: JSON.stringify({ idToken, orderId, transactionId: ref, fileBase64: base64, mimeType: file.type, fileName: file.name })
        });
        const result = await resp.json().catch(() => ({ success: false, error: 'Unexpected response from email service' }));

        // Record the outcome on the order the customer owns — Firestore Rules only allow this
        // narrow field set to move pending_payment -> payment_submitted, nothing privileged.
        const update = {
            paymentReference: ref,
            receiptEmailStatus: result.success ? 'sent' : 'failed',
            orderStatus: result.success ? 'payment_submitted' : 'pending_payment',
            status: result.success ? 'payment_submitted' : 'pending_payment',
            receiptSubmittedAt: firebase.firestore.FieldValue.serverTimestamp(),
            updatedAt: firebase.firestore.FieldValue.serverTimestamp()
        };
        await window.firebaseCollections.orders.doc(orderId).update(update).catch((e) => console.error('order update failed', e));

        if (!result.success) return { success: false, error: result.error || "We couldn't submit your payment receipt. Please try again." };
        return { success: true };
    } catch (e) {
        console.error('Submit receipt error:', e);
        return { success: false, error: "We couldn't submit your payment receipt. Please try again." };
    }
};

const Payments = {
    initBaridiMob: (containerId, rip) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        const safeRip = _e(rip || 'N/A');
        const ripJs = _safeId(rip || '');
        container.innerHTML = `<div style="padding:1.5rem;background:var(--bg-glass);border-radius:var(--radius-md);border:1px solid var(--border-glass);">
            <h4 style="margin-bottom:1rem;"><i class="fas fa-university" style="color:var(--neon-blue);"></i> BaridiMob Payment</h4>
            <p style="color:var(--text-secondary);margin-bottom:1rem;">Transfer the exact amount to the following RIP (Currency: DZD):</p>
            <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:1rem;">
                <code style="background:var(--bg-primary);padding:0.75rem 1rem;border-radius:var(--radius-sm);font-family:monospace;flex:1;word-break:break-all;">${safeRip}</code>
                <button class="btn btn-glass btn-sm" onclick="navigator.clipboard.writeText('${ripJs}')"><i class="fas fa-copy"></i></button>
            </div>
            <div class="form-group" style="margin-top:0.75rem;"><label class="form-label">Transaction ID *</label>
            <input type="text" id="baridi-transaction" class="form-input" placeholder="Enter the transaction reference number"></div>
            <div class="form-group" style="margin-top:0.75rem;"><label class="form-label">Upload Payment Receipt (JPG/PNG/PDF, max 5MB) *</label>
            <input type="file" id="baridi-receipt" accept="image/jpeg,image/png,application/pdf" class="form-input"></div>
        </div>`;
    },
    initRedotPay: (containerId, accountId) => {
        const container = document.getElementById(containerId);
        if (!container) return;
        const safeId = _e(accountId || 'N/A');
        const idJs = _safeId(accountId || '');
        container.innerHTML = `<div style="padding:1.5rem;background:var(--bg-glass);border-radius:var(--radius-md);border:1px solid var(--border-glass);">
            <h4 style="margin-bottom:1rem;"><i class="fas fa-credit-card" style="color:var(--neon-purple);"></i> RedotPay Payment</h4>
            <p style="color:var(--text-secondary);margin-bottom:1rem;">Send payment to (Currency: USD):</p>
            <div style="display:flex;align-items:center;gap:0.5rem;margin-bottom:1rem;">
                <code style="background:var(--bg-primary);padding:0.75rem 1rem;border-radius:var(--radius-sm);font-family:monospace;flex:1;word-break:break-all;">${safeId}</code>
                <button class="btn btn-glass btn-sm" onclick="navigator.clipboard.writeText('${idJs}')"><i class="fas fa-copy"></i></button>
            </div>
            <div class="form-group" style="margin-top:0.75rem;"><label class="form-label">Transaction ID *</label>
            <input type="text" id="redot-transaction" class="form-input" placeholder="Enter the transaction reference number"></div>
            <div class="form-group" style="margin-top:0.75rem;"><label class="form-label">Upload Payment Receipt (JPG/PNG/PDF, max 5MB) *</label>
            <input type="file" id="redot-receipt" accept="image/jpeg,image/png,application/pdf" class="form-input"></div>
        </div>`;
    }
};

// Expose AppState to window for inline scripts
window.AppState = AppState;

window.addEventListener('beforeunload', () => {
    AppState.listeners.forEach(unsub => { if (typeof unsub === 'function') unsub(); });
});

// ============================================
//   PRODUCTION HELPERS (Phase 2)
// ============================================

// Newsletter subscription
document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('newsletter-form');
    if (!form) return;
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const email = (input?.value || '').trim();
        if (!Utils.validateEmail(email)) { UI.showToast('Please enter a valid email address.', 'error'); return; }
        try {
            if (window.firebaseDB) await window.firebaseCollections.subscribers.add({ email, subscribedAt: firebase.firestore.FieldValue.serverTimestamp() });
            UI.showToast('Subscribed successfully! Welcome to NovaKeys.', 'success');
            form.reset();
        } catch (err) { UI.showToast('Subscription failed. Please try again.', 'error'); }
    });
});

// Quick admin access: Ctrl + Shift + A -> the admin login page.
//
// This previously fired on ANY Ctrl+Shift combination (including Ctrl+Shift+V "paste as
// plain text", Ctrl+Shift+Tab, Ctrl+Shift+I, and even just holding Ctrl then Shift), which
// navigated customers away mid-form and lost whatever they had typed. It also used the
// relative path 'admin/login.html', which 404s from /pages/* and from /admin/* itself.
window.addEventListener('keydown', (e) => {
    if (!e.ctrlKey || !e.shiftKey || e.altKey || e.repeat) return;
    if ((e.key || '').toLowerCase() !== 'a') return;
    // Don't steal the shortcut while the user is typing into a field.
    const t = e.target;
    if (t && (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || ''))) return;
    e.preventDefault();
    window.location.href = new URL('/admin/login.html', window.location.origin).href;
});

// Dynamic PayPal SDK loaded from Site Settings (paypalClientId) — no hardcoded client id
(function () {
    const _origApply = SiteConfig.applySettings;
    SiteConfig.applySettings = function () {
        _origApply.apply(this, arguments);
        const s = AppState.settings || {};
        if (s.paypalClientId && !document.getElementById('paypal-sdk') && !window.paypal) {
            const el = document.createElement('script');
            el.id = 'paypal-sdk';
            el.src = 'https://www.paypal.com/sdk/js?client-id=' + encodeURIComponent(s.paypalClientId) + '&currency=' + encodeURIComponent(s.currency || 'USD');
            document.head.appendChild(el);
        }
    };
})();
