/* ============================================
   NOVAKEYS - Admin Panel JavaScript
   Phase 2B: Full CMS + Payment + Activity Log
   ============================================ */

// NOTE: _e, _a, _safeId and _safeImg are defined once in js/app.js (loaded before this
// file on admin/index.html) and are reused here.
//
// They used to be re-declared in this file with `const`. Because app.js declares them as
// top-level `function`s, a second top-level `const` of the same name in a later classic
// script is a global redeclaration: the browser threw
//   "SyntaxError: Identifier '_e' has already been declared"
// during script instantiation, which meant THIS ENTIRE FILE never executed. That is why
// `Admin` was undefined and every admin button/navigation item silently did nothing.
// Do not re-declare these names here.

const _ts = () => {
    return (typeof firebase !== 'undefined' && firebase.firestore)
        ? firebase.firestore.FieldValue.serverTimestamp()
        : new Date().toISOString();
};

const _audit = (isCreate = false) => {
    const uid = window.getCurrentUserId ? window.getCurrentUserId() : null;
    const f = {};
    if (isCreate) { f.createdAt = _ts(); f.createdBy = uid; }
    f.updatedAt = _ts(); f.updatedBy = uid;
    return f;
};

const Admin = {
    currentSection: 'dashboard',
    products: [],
    orders: [],
    customers: [],
    categories: [],
    coupons: [],
    settings: {},
    activityLogs: [],
    editingProductId: null,
    editingCategoryId: null,
    editingOrderId: null,
    unsubscribers: [],

    initialized: false,

    init: () => {
        // onAuthStateChanged fires again on every ID-token refresh (roughly hourly) and on
        // tab focus. Without this guard each fire re-ran loadAllData(), stacking another set
        // of onSnapshot listeners on every collection and leaking memory/quota over time.
        if (Admin.initialized) return;
        Admin.initialized = true;
        const dateEl = document.getElementById('current-date');
        if (dateEl) dateEl.textContent = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
        Admin.loadAllData();
    },

    logout: async () => {
        try {
            if (window.firebaseAuth) await window.firebaseAuth.signOut();
        } catch (e) { console.error(e); }
        window.location.replace('login.html');
    },

    loadAllData: () => {
        // Detach any existing realtime listeners first. refreshDashboard() calls this again,
        // and without the cleanup each refresh stacked a duplicate onSnapshot per collection.
        Admin.cleanup();
        Admin.loadProducts();
        Admin.loadOrders();
        Admin.loadCustomers();
        Admin.loadCategories();
        Admin.loadSettings();
        Admin.loadActivityLog();
    },

    cleanup: () => {
        Admin.unsubscribers.forEach(u => { if (typeof u === 'function') u(); });
        Admin.unsubscribers = [];
    },

    // ============================================
    // ACTIVITY LOG
    // ============================================
    logActivity: async (action, details = '') => {
        try {
            const log = {
                action,
                details,
                adminEmail: window.firebaseAuth?.currentUser?.email || 'unknown',
                adminUid: window.getCurrentUserId ? window.getCurrentUserId() : null,
                timestamp: _ts(),
                userAgent: navigator.userAgent,
                ..._audit(true)
            };
            if (window.firebaseDB) {
                await window.firebaseCollections.activityLog.add(log);
            }
        } catch (e) { console.error('Activity log error:', e); }
    },

    loadActivityLog: () => {
        const tbody = document.getElementById('activity-tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:2rem;">Loading...</td></tr>';
        if (!window.firebaseDB) {
            if (tbody) tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:2rem;">No activity logs</td></tr>';
            return;
        }
        const unsub = window.firebaseCollections.activityLog
            .orderBy('timestamp', 'desc')
            .limit(200)
            .onSnapshot(snap => {
                Admin.activityLogs = [];
                snap.forEach(d => Admin.activityLogs.push({ id: d.id, ...d.data() }));
                Admin.renderActivityLog();
            }, err => {
                console.error('Activity log error:', err);
                if (tbody) tbody.innerHTML = `<tr><td colspan="4" style="text-align:center;padding:2rem;color:var(--neon-pink);">Error: ${_e(err.message)}</td></tr>`;
            });
        Admin.unsubscribers.push(unsub);
    },

    renderActivityLog: () => {
        const tbody = document.getElementById('activity-tbody');
        if (!tbody) return;
        if (Admin.activityLogs.length === 0) {
            tbody.innerHTML = '<tr><td colspan="4" style="text-align:center;padding:2rem;">No activity logs yet</td></tr>';
            return;
        }
        tbody.innerHTML = Admin.activityLogs.map(l => {
            const dateStr = l.timestamp?.toDate ? Utils.formatDate(l.timestamp.toDate()) : (l.timestamp ? Utils.formatDate(new Date(l.timestamp)) : 'N/A');
            let icon = 'fa-info-circle';
            let color = 'var(--neon-blue)';
            if (l.action.includes('delete')) { icon = 'fa-trash'; color = 'var(--neon-pink)'; }
            else if (l.action.includes('create') || l.action.includes('add')) { icon = 'fa-plus'; color = 'var(--neon-cyan)'; }
            else if (l.action.includes('update') || l.action.includes('edit')) { icon = 'fa-edit'; color = 'var(--neon-purple)'; }
            else if (l.action.includes('login')) { icon = 'fa-sign-in-alt'; color = 'var(--neon-blue)'; }
            else if (l.action.includes('logout')) { icon = 'fa-sign-out-alt'; color = 'var(--text-muted)'; }
            else if (l.action.includes('order')) { icon = 'fa-shopping-bag'; color = 'var(--neon-cyan)'; }
            return `<tr>
                <td><i class="fas ${icon}" style="color:${color};margin-right:0.5rem;"></i>${_e(l.action)}</td>
                <td>${_e(l.details)}</td>
                <td>${_e(l.adminEmail)}</td>
                <td>${dateStr}</td>
            </tr>`;
        }).join('');
    },

    // ============================================
    // PRODUCTS
    // ============================================
    loadProducts: () => {
        const tbody = document.getElementById('products-tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;">Loading products...</td></tr>';
        if (!window.firebaseDB) {
            Admin.products = AppState.products || [];
            Admin.renderProducts();
            return;
        }
        const unsub = window.firebaseCollections.products.orderBy('createdAt', 'desc').onSnapshot(snap => {
            Admin.products = [];
            snap.forEach(d => Admin.products.push({ id: d.id, ...d.data() }));
            Admin.renderProducts();
            Admin.populateCategorySelects();
        }, err => {
            console.error('Products error:', err);
            if (tbody) tbody.innerHTML = `<tr><td colspan="7" style="text-align:center;padding:2rem;color:var(--neon-pink);">Error: ${_e(err.message)}</td></tr>`;
        });
        Admin.unsubscribers.push(unsub);
    },

    // Single row renderer shared by renderProducts() and filterProducts(); these two
    // previously carried byte-identical copies of this markup that could drift apart.
    // Also surfaces the `disabled` flag, which the table never used to show.
    productRow: (p) => {
        const safeImage = _safeImg(p.image);
        const safeName = _e(p.name);
        const safeCategory = _e(p.category);
        const safePlatform = _e(p.platform);
        const safeId = _safeId(p.id);
        const state = p.disabled === true
            ? { cls: 'status-cancelled', label: 'Disabled' }
            : (p.stock > 0 ? { cls: 'status-completed', label: 'Active' } : { cls: 'status-cancelled', label: 'Out of Stock' });
        return `<tr${p.disabled === true ? ' style="opacity:0.55;"' : ''}>
            <td><div style="display:flex;align-items:center;gap:0.75rem;"><img src="${safeImage}" style="width:40px;height:40px;object-fit:cover;border-radius:var(--radius-sm);" alt=""><span style="font-weight:500;">${safeName}</span></div></td>
            <td><span class="badge badge-featured">${safeCategory}</span></td>
            <td>${safePlatform}</td>
            <td style="color:var(--neon-cyan);font-weight:600;">${Utils.formatPrice(p.price)}</td>
            <td>${p.stock}</td>
            <td><span class="status-badge ${state.cls}">${state.label}</span></td>
            <td><div class="table-actions"><button class="table-action-btn" onclick="Admin.editProduct('${safeId}')" title="Edit"><i class="fas fa-edit"></i></button><button class="table-action-btn" onclick="Admin.duplicateProduct('${safeId}')" title="Duplicate"><i class="fas fa-copy"></i></button><button class="table-action-btn delete" onclick="Admin.deleteProduct('${safeId}')" title="Delete"><i class="fas fa-trash"></i></button></div></td>
        </tr>`;
    },

    renderProducts: () => {
        const tbody = document.getElementById('products-tbody');
        if (!tbody) return;
        if (Admin.products.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;">No products found</td></tr>';
            return;
        }
        tbody.innerHTML = Admin.products.map(Admin.productRow).join('');
    },

    populateCategorySelects: () => {
        const selects = [
            document.getElementById('product-category'),
            document.getElementById('product-filter-category')
        ];
        selects.forEach(sel => {
            if (!sel) return;
            const currentVal = sel.value;
            sel.innerHTML = '';
            if (sel.id === 'product-filter-category') {
                const opt = document.createElement('option');
                opt.value = ''; opt.textContent = 'All Categories';
                sel.appendChild(opt);
            }
            Admin.categories.forEach(c => {
                const opt = document.createElement('option');
                opt.value = c.id;
                opt.textContent = c.name;
                sel.appendChild(opt);
            });
            if (currentVal) sel.value = currentVal;
        });
    },

    openProductModal: (productId = null) => {
        const modalTitle = document.getElementById('product-modal-title');
        const form = document.getElementById('product-form');
        const specsContainer = document.getElementById('product-specs-container');
        if (!modalTitle || !form || !specsContainer) return;
        Admin.editingProductId = productId;
        modalTitle.textContent = productId ? 'Edit Product' : 'Add Product';
        form.reset();
        specsContainer.innerHTML = '';
        Admin.addSpecRow();
        Admin.populateCategorySelects();
        if (productId) {
            const p = Admin.products.find(x => x.id === productId);
            if (p) {
                const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
                const setChecked = (id, checked) => { const el = document.getElementById(id); if (el) el.checked = !!checked; };
                setVal('product-id', p.id);
                setVal('product-name', p.name);
                setVal('product-category', p.category);
                setVal('product-platform', p.platform);
                setVal('product-region', p.region || '');
                setVal('product-price', p.price);
                setVal('product-old-price', p.oldPrice || '');
                setVal('product-price-dzd', p.priceDZD || '');
                setVal('product-stock', p.stock);
                setVal('product-image', p.image || '');
                setVal('product-description', p.description || '');
                setChecked('product-featured', p.featured);
                setChecked('product-bestseller', p.bestSeller);
                setChecked('product-trending', p.trending);
                setChecked('product-instant', p.instantDelivery !== false);
                setChecked('product-disabled', p.disabled === true);
                if (p.specifications) {
                    specsContainer.innerHTML = '';
                    Object.entries(p.specifications).forEach(([k, v]) => Admin.addSpecRow(k, v));
                }
            }
        }
        UI.openModal('product-modal');
    },

    addSpecRow: (key = '', value = '') => {
        const container = document.getElementById('product-specs-container');
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'specs-editor';
        div.style.cssText = 'display:grid;grid-template-columns:1fr 1fr auto;gap:0.5rem;margin-bottom:0.5rem;';
        div.innerHTML = `<input type="text" placeholder="Key" class="spec-key form-input" value="${_a(key)}"><input type="text" placeholder="Value" class="spec-value form-input" value="${_a(value)}"><button type="button" class="btn btn-glass btn-sm" onclick="this.parentElement.remove()"><i class="fas fa-trash"></i></button>`;
        container.appendChild(div);
    },

    saveProduct: async () => {
        const specs = {};
        document.querySelectorAll('#product-specs-container .specs-editor').forEach(row => {
            const key = row.querySelector('.spec-key')?.value.trim();
            const value = row.querySelector('.spec-value')?.value.trim();
            if (key && value) specs[key] = value;
        });
        const productData = {
            name: document.getElementById('product-name')?.value?.trim() || '',
            category: document.getElementById('product-category')?.value || '',
            platform: document.getElementById('product-platform')?.value?.trim() || '',
            region: document.getElementById('product-region')?.value?.trim() || '',
            price: parseFloat(document.getElementById('product-price')?.value) || 0,
            oldPrice: parseFloat(document.getElementById('product-old-price')?.value) || null,
            // Explicit DZD price for BaridiMob — see the note in admin/index.html. Never derived
            // from `price` by a conversion rate: a rate that only lived in one place (client JS,
            // or a Settings field re-read by Firestore Rules) would need float-equality checks in
            // the rules to stay tamper-proof, which is fragile. A second stored, admin-set price
            // is validated by Rules the exact same simple way as the USD price already is.
            priceDZD: parseFloat(document.getElementById('product-price-dzd')?.value) || null,
            stock: parseInt(document.getElementById('product-stock')?.value) || 0,
            image: _safeImg(document.getElementById('product-image')?.value?.trim()),
            description: document.getElementById('product-description')?.value?.trim() || '',
            specifications: specs,
            featured: document.getElementById('product-featured')?.checked || false,
            bestSeller: document.getElementById('product-bestseller')?.checked || false,
            trending: document.getElementById('product-trending')?.checked || false,
            instantDelivery: document.getElementById('product-instant')?.checked !== false,
            // Was missing: the #product-disabled checkbox exists in the HTML and both the
            // storefront (js/app.js) and firestore.rules already honour a `disabled` flag,
            // but nothing ever wrote it — so "Disable Product" did nothing at all.
            disabled: document.getElementById('product-disabled')?.checked || false
        };
        try {
            if (Admin.editingProductId && window.firebaseDB) {
                await window.firebaseCollections.products.doc(Admin.editingProductId).update({ ...productData, ..._audit(false) });
                await Admin.logActivity('product_updated', `Updated product: ${productData.name}`);
                UI.showToast('Product updated', 'success');
            } else {
                const newData = { ...productData, ..._audit(true) };
                if (window.firebaseDB) {
                    await window.firebaseCollections.products.add(newData);
                } else {
                    newData.id = 'prod-' + Date.now();
                    AppState.products.push(newData);
                }
                await Admin.logActivity('product_created', `Created product: ${productData.name}`);
                UI.showToast('Product added', 'success');
            }
            UI.closeModal('product-modal');
        } catch (error) {
            console.error('Save product error:', error);
            UI.showToast('Error: ' + error.message, 'error');
        }
    },

    editProduct: (id) => Admin.openProductModal(id),

    deleteProduct: async (id) => {
        if (!confirm('Delete this product?')) return;
        try {
            const p = Admin.products.find(x => x.id === id);
            if (window.firebaseDB) await window.firebaseCollections.products.doc(id).delete();
            else AppState.products = AppState.products.filter(p => p.id !== id);
            await Admin.logActivity('product_deleted', `Deleted product: ${p?.name || id}`);
            UI.showToast('Product deleted', 'success');
        } catch (error) {
            UI.showToast('Error: ' + error.message, 'error');
        }
    },

    duplicateProduct: async (id) => {
        const p = Admin.products.find(x => x.id === id);
        if (!p) return;
        const newProduct = { ...p };
        delete newProduct.id;
        newProduct.name = p.name + ' (Copy)';
        Object.assign(newProduct, _audit(true));
        try {
            if (window.firebaseDB) await window.firebaseCollections.products.add(newProduct);
            else { newProduct.id = 'prod-' + Date.now(); AppState.products.push(newProduct); }
            await Admin.logActivity('product_duplicated', `Duplicated product: ${p.name}`);
            UI.showToast('Product duplicated', 'success');
        } catch (error) {
            UI.showToast('Error: ' + error.message, 'error');
        }
    },

    // ============================================
    // CATEGORIES
    // ============================================
    loadCategories: () => {
        const tbody = document.getElementById('categories-tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;">Loading categories...</td></tr>';
        if (!window.firebaseDB) {
            Admin.categories = AppState.categories || [];
            Admin.renderCategories();
            Admin.populateCategorySelects();
            return;
        }
        const unsub = window.firebaseCollections.categories.orderBy('order', 'asc').onSnapshot(snap => {
            Admin.categories = [];
            snap.forEach(d => Admin.categories.push({ id: d.id, ...d.data() }));
            Admin.renderCategories();
            Admin.populateCategorySelects();
        }, err => {
            console.error('Categories error:', err);
            if (tbody) tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--neon-pink);">Error: ${_e(err.message)}</td></tr>`;
        });
        Admin.unsubscribers.push(unsub);
    },

    renderCategories: () => {
        const tbody = document.getElementById('categories-tbody');
        if (!tbody) return;
        if (Admin.categories.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;">No categories found</td></tr>';
            return;
        }
        tbody.innerHTML = Admin.categories.map(c => {
            const safeId = _safeId(c.id);
            return `<tr>
                <td><i class="${_e(c.icon)}" style="color:var(--neon-blue);margin-right:0.5rem;"></i>${_e(c.name)}</td>
                <td>${_e(c.id)}</td>
                <td>${c.order}</td>
                <td><span class="status-badge ${c.active !== false ? 'status-completed' : 'status-cancelled'}">${c.active !== false ? 'Active' : 'Inactive'}</span></td>
                <td><div class="table-actions"><button class="table-action-btn" onclick="Admin.editCategory('${safeId}')" title="Edit"><i class="fas fa-edit"></i></button><button class="table-action-btn delete" onclick="Admin.deleteCategory('${safeId}')" title="Delete"><i class="fas fa-trash"></i></button></div></td>
            </tr>`;
        }).join('');
    },

    openCategoryModal: (categoryId = null) => {
        const modalTitle = document.getElementById('category-modal-title');
        const form = document.getElementById('category-form');
        if (!modalTitle || !form) return;
        Admin.editingCategoryId = categoryId;
        modalTitle.textContent = categoryId ? 'Edit Category' : 'Add Category';
        form.reset();
        if (categoryId) {
            const c = Admin.categories.find(x => x.id === categoryId);
            if (c) {
                const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
                setVal('category-id-hidden', c.id);
                setVal('category-id-field', c.id);
                setVal('category-name', c.name);
                setVal('category-icon', c.icon);
                setVal('category-order', c.order);
                const cb = document.getElementById('category-active');
                if (cb) cb.checked = c.active !== false;
            }
        }
        UI.openModal('category-modal');
    },

    saveCategory: async () => {
        const id = (document.getElementById('category-id-hidden')?.value?.trim() || document.getElementById('category-id-field')?.value?.trim()).toLowerCase().replace(/\s+/g, '-');
        const name = document.getElementById('category-name')?.value?.trim();
        const icon = document.getElementById('category-icon')?.value?.trim();
        const order = parseInt(document.getElementById('category-order')?.value) || 0;
        const active = document.getElementById('category-active')?.checked !== false;
        if (!id || !name) { UI.showToast('ID and name are required', 'error'); return; }
        const data = { id, name, icon: icon || 'fas fa-tag', order, active, ..._audit(false) };
        try {
            if (Admin.editingCategoryId && window.firebaseDB) {
                await window.firebaseCollections.categories.doc(Admin.editingCategoryId).update(data);
                await Admin.logActivity('category_updated', `Updated category: ${name}`);
                UI.showToast('Category updated', 'success');
            } else {
                const createData = { ...data, ..._audit(true) };
                if (window.firebaseDB) await window.firebaseCollections.categories.doc(id).set(createData);
                else Admin.categories.push(createData);
                await Admin.logActivity('category_created', `Created category: ${name}`);
                UI.showToast('Category added', 'success');
            }
            UI.closeModal('category-modal');
        } catch (error) {
            UI.showToast('Error: ' + error.message, 'error');
        }
    },

    editCategory: (id) => Admin.openCategoryModal(id),

    deleteCategory: async (id) => {
        if (!confirm('Delete this category? Products in this category may become uncategorized.')) return;
        try {
            const c = Admin.categories.find(x => x.id === id);
            if (window.firebaseDB) await window.firebaseCollections.categories.doc(id).delete();
            else Admin.categories = Admin.categories.filter(x => x.id !== id);
            await Admin.logActivity('category_deleted', `Deleted category: ${c?.name || id}`);
            UI.showToast('Category deleted', 'success');
        } catch (error) {
            UI.showToast('Error: ' + error.message, 'error');
        }
    },

    // ============================================
    // ORDERS
    // ============================================
    loadOrders: () => {
        if (!window.firebaseDB) {
            Admin.orders = [];
            Admin.renderOrders();
            Admin.renderDashboardStats();
            Admin.renderRecentOrders();
            return;
        }
        const unsub = window.firebaseCollections.orders.orderBy('createdAt', 'desc').onSnapshot(snap => {
            Admin.orders = [];
            snap.forEach(d => Admin.orders.push({ id: d.id, ...d.data() }));
            Admin.renderOrders();
            Admin.renderDashboardStats();
            Admin.renderRecentOrders();
        }, err => {
            console.error('Orders error:', err);
            const tbody = document.getElementById('orders-tbody');
            if (tbody) tbody.innerHTML = `<tr><td colspan="8" style="text-align:center;padding:2rem;color:var(--neon-pink);">Error: ${_e(err.message)}</td></tr>`;
        });
        Admin.unsubscribers.push(unsub);
    },

    renderOrders: () => {
        const tbody = document.getElementById('orders-tbody');
        if (!tbody) return;
        const filter = document.getElementById('order-filter-status')?.value;
        let orders = Admin.orders;
        if (filter) orders = orders.filter(o => (o.orderStatus || o.status) === filter);
        if (orders.length === 0) {
            tbody.innerHTML = '<tr><td colspan="8" style="text-align:center;padding:2rem;">No orders found</td></tr>';
            return;
        }
        tbody.innerHTML = orders.map(o => {
            const safeId = _safeId(o.id);
            const st = o.orderStatus || o.status || 'pending_payment';
            const dateStr = o.createdAt?.toDate ? Utils.formatDate(o.createdAt.toDate()) : (o.createdAt ? Utils.formatDate(new Date(o.createdAt)) : 'N/A');
            return `<tr>
                <td><span class="order-id">${safeId}</span></td>
                <td>${_e(o.customerFirstName)} ${_e(o.customerLastName)}</td>
                <td>${o.items?.length || 0} items</td>
                <td style="color:var(--neon-cyan);font-weight:600;">${Utils.formatPrice(o.total)}</td>
                <td>${_e(o.paymentMethod)}</td>
                <td><span class="status-badge status-${_a(st)}">${_e(st)}</span></td>
                <td>${dateStr}</td>
                <td><div class="table-actions"><button class="table-action-btn" onclick="Admin.viewOrderDetails('${safeId}')" title="View"><i class="fas fa-eye"></i></button><button class="table-action-btn" onclick="Admin.openOrderStatusModal('${safeId}')" title="Change Status"><i class="fas fa-edit"></i></button></div></td>
            </tr>`;
        }).join('');
    },

    viewOrderDetails: (orderId) => {
        const order = Admin.orders.find(o => o.id === orderId);
        if (!order) return;
        Admin.editingOrderId = orderId;
        // `st` was referenced in the template below but never defined in this function
        // (it only existed as a local inside renderOrders), so opening an order threw
        // "ReferenceError: st is not defined" and the detail modal never rendered.
        const st = order.orderStatus || order.status || 'pending_payment';
        const modalBody = document.getElementById('order-detail-body');
        const modalTitle = document.getElementById('order-detail-title');
        if (modalTitle) modalTitle.textContent = `Order ${orderId}`;
        if (!modalBody) return;

        const itemsHtml = (order.items || []).map(i => `
            <div style="display:flex;gap:1rem;padding:0.75rem;background:var(--bg-glass);border-radius:var(--radius-sm);margin-bottom:0.5rem;">
                <img src="${_safeImg(i.image)}" style="width:50px;height:50px;object-fit:cover;border-radius:var(--radius-sm);">
                <div style="flex:1;"><div style="font-weight:500;">${_e(i.name)}</div><div style="font-size:0.8rem;color:var(--text-muted);">Qty: ${i.quantity} x ${Utils.formatPrice(i.price)}</div></div>
                <div style="font-weight:700;color:var(--neon-cyan);">${Utils.formatPrice(i.price * i.quantity)}</div>
            </div>
        `).join('');

        // The original receipt file is emailed to the admin inbox and never stored in Firestore/Storage,
        // so it cannot be re-displayed here. Show the transaction reference and a clear note instead.
        const proofHtml = order.paymentReference ? `
            <div style="margin-top:1rem;">
                <h4 style="margin-bottom:0.5rem;"><i class="fas fa-receipt" style="color:var(--neon-cyan);"></i> Payment Proof</h4>
                <p>Transaction/Reference ID: <strong>${_e(order.paymentReference)}</strong></p>
                <p style="font-size:0.8rem;color:var(--text-muted);"><i class="fas fa-info-circle"></i> The original receipt file is not stored — it was sent to the admin inbox by email at submission time. Only the order summary can be resent from here.</p>
            </div>
        ` : '';

        modalBody.innerHTML = `
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:1rem;margin-bottom:1.5rem;">
                <div><label style="color:var(--text-muted);font-size:0.8rem;">Customer</label><p style="font-weight:600;">${_e(order.customerFirstName)} ${_e(order.customerLastName)}</p></div>
                <div><label style="color:var(--text-muted);font-size:0.8rem;">Email</label><p>${_e(order.customerEmail)}</p></div>
                <div><label style="color:var(--text-muted);font-size:0.8rem;">Phone</label><p>${_e(order.customerPhone)}</p></div>
                <div><label style="color:var(--text-muted);font-size:0.8rem;">Payment</label><p>${_e(order.paymentMethod)}</p></div>
                <div><label style="color:var(--text-muted);font-size:0.8rem;">Status</label><p><span class="status-badge status-${_a(st)}">${_e(st)}</span></p></div>
                <div><label style="color:var(--text-muted);font-size:0.8rem;">Total</label><p style="font-weight:700;color:var(--neon-cyan);">${Utils.formatPrice(order.total)}</p></div>
            </div>
            <h4 style="margin-bottom:0.75rem;"><i class="fas fa-box" style="color:var(--neon-blue);"></i> Items</h4>
            ${itemsHtml || '<p style="color:var(--text-muted);">No items</p>'}
            ${order.notes ? `<div style="margin-top:1rem;padding:1rem;background:var(--bg-glass);border-radius:var(--radius-sm);"><label style="color:var(--text-muted);font-size:0.8rem;">Notes</label><p>${_e(order.notes)}</p></div>` : ''}
            ${proofHtml}
            <div style="margin-top:1.5rem;">
                <label class="form-label">Admin Notes (internal)</label>
                <textarea id="order-admin-notes" class="form-textarea" placeholder="Add internal notes...">${_e(order.adminNotes || '')}</textarea>
            </div>
        `;
        UI.openModal('order-detail-modal');
    },

    openOrderStatusModal: (orderId) => {
        Admin.editingOrderId = orderId;
        const order = Admin.orders.find(o => o.id === orderId);
        if (!order) return;
        const sel = document.getElementById('order-status-select');
        if (sel) sel.value = order.orderStatus || order.status;
        UI.openModal('order-status-modal');
    },

    updateOrderStatus: async () => {
        const status = document.getElementById('order-status-select')?.value;
        if (!Admin.editingOrderId || !status) return;
        const notes = document.getElementById('order-admin-notes')?.value?.trim();
        try {
            if (status === 'completed') {
                // No Cloud Functions trigger anymore: key assignment happens right here, atomically,
                // instead of just flipping the status field. See Admin.completeOrderWithKeys.
                const result = await Admin.completeOrderWithKeys(Admin.editingOrderId);
                if (!result.success) throw new Error(result.error);
                if (notes !== undefined) await window.firebaseCollections.orders.doc(Admin.editingOrderId).update({ adminNotes: notes, ..._audit(false) });
            } else {
                const update = {
                    orderStatus: status, status,
                    paymentStatus: status === 'pending_payment' ? 'unpaid'
                        : status === 'rejected' ? 'rejected'
                        : status === 'cancelled' ? 'unpaid'
                        : 'payment_submitted', // payment_submitted / payment_review / processing
                    ..._audit(false)
                };
                if (notes !== undefined) update.adminNotes = notes;
                if (window.firebaseDB) await window.firebaseCollections.orders.doc(Admin.editingOrderId).update(update);
                await Admin.logActivity('order_status_changed', `Order ${Admin.editingOrderId} → ${status}`);
            }
            UI.showToast(`Order marked as ${status}`, 'success');
            UI.closeModal('order-status-modal');
            UI.closeModal('order-detail-modal');
        } catch (error) {
            UI.showToast('Error: ' + error.message, 'error');
        }
    },

    // ============================================
    // CUSTOMERS
    // ============================================
    loadCustomers: () => {
        const tbody = document.getElementById('customers-tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;">Loading customers...</td></tr>';
        if (!window.firebaseDB) {
            if (tbody) tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;">No customers found</td></tr>';
            return;
        }
        window.firebaseCollections.customers.orderBy('createdAt', 'desc').get().then(snap => {
            Admin.customers = [];
            snap.forEach(d => Admin.customers.push({ id: d.id, ...d.data() }));
            if (tbody) {
                if (Admin.customers.length === 0) {
                    tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;padding:2rem;">No customers found</td></tr>';
                    return;
                }
                tbody.innerHTML = Admin.customers.map(c => {
                    const dateStr = c.createdAt?.toDate ? Utils.formatDate(c.createdAt.toDate()) : (c.createdAt ? Utils.formatDate(new Date(c.createdAt)) : 'N/A');
                    return `<tr><td>${_e(c.firstName)} ${_e(c.lastName)}</td><td>${_e(c.email)}</td><td>${_e(c.phone)}</td><td>${c.orders || 0}</td><td>${Utils.formatPrice(c.totalSpent || 0)}</td><td>${dateStr}</td></tr>`;
                }).join('');
            }
        }).catch(err => {
            console.error('Customers error:', err);
            if (tbody) tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;padding:2rem;color:var(--neon-pink);">Error: ${_e(err.message)}</td></tr>`;
        });
    },

    // ============================================
    // SETTINGS
    // ============================================
    loadSettings: () => {
        if (!window.firebaseDB) {
            const s = AppState.settings || {};
            Admin.populateSettings(s);
            return;
        }
        window.firebaseCollections.settings.doc('general').get().then(doc => {
            if (doc.exists) {
                Admin.settings = doc.data();
                Admin.populateSettings(Admin.settings);
            }
        }).catch(err => {
            console.error('Settings error:', err);
            UI.showToast('Error loading settings', 'error');
        });
    },

    populateSettings: (s) => {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
        const setChecked = (id, checked) => { const el = document.getElementById(id); if (el) el.checked = !!checked; };
        setVal('setting-site-name', s.siteName);
        setVal('setting-description', s.siteDescription);
        setVal('setting-currency', s.currency);
        setVal('setting-baridi', s.baridiMobRip);
        setVal('setting-redot', s.redotPayId);
        setVal('setting-paypal', s.paypalClientId);
        // Was missing: the #setting-paypal-email field exists in the HTML and saveSettings()
        // writes it, but it was never re-populated on load — so every save overwrote the
        // stored PayPal address with an empty string and checkout showed "N/A" to customers.
        setVal('setting-paypal-email', s.paypalEmail);
        setVal('setting-whatsapp', s.whatsappNumber);
        setVal('setting-email', s.emailAddress);
        setChecked('enable-paypal', s.enablePaypal);
        setChecked('enable-baridi', s.enableBaridiMob);
        setChecked('enable-redot', s.enableRedotPay);
        setVal('setting-baridi-instructions', s.baridiInstructions);
        setVal('setting-redot-instructions', s.redotInstructions);
    },

    saveSettings: async () => {
        const settings = {
            siteName: document.getElementById('setting-site-name')?.value?.trim() || '',
            siteDescription: document.getElementById('setting-description')?.value?.trim() || '',
            currency: document.getElementById('setting-currency')?.value || 'USD',
            baridiMobRip: document.getElementById('setting-baridi')?.value?.trim() || '',
            redotPayId: document.getElementById('setting-redot')?.value?.trim() || '',
            paypalClientId: document.getElementById('setting-paypal')?.value?.trim() || '',
            paypalEmail: document.getElementById('setting-paypal-email')?.value?.trim() || '',
            whatsappNumber: document.getElementById('setting-whatsapp')?.value?.trim() || '',
            emailAddress: document.getElementById('setting-email')?.value?.trim() || '',
            enablePaypal: document.getElementById('enable-paypal')?.checked || false,
            enableBaridiMob: document.getElementById('enable-baridi')?.checked || false,
            enableRedotPay: document.getElementById('enable-redot')?.checked || false,
            baridiInstructions: document.getElementById('setting-baridi-instructions')?.value?.trim() || '',
            redotInstructions: document.getElementById('setting-redot-instructions')?.value?.trim() || '',
            ..._audit(false)
        };
        try {
            if (window.firebaseDB) await window.firebaseCollections.settings.doc('general').set(settings, { merge: true });
            else AppState.settings = { ...AppState.settings, ...settings };
            await Admin.logActivity('settings_updated', 'Site settings updated');
            UI.showToast('Settings saved', 'success');
        } catch (error) {
            UI.showToast('Error: ' + error.message, 'error');
        }
    },

    // ============================================
    // CMS
    // ============================================
    loadCMS: async () => {
        if (!window.firebaseDB) return;
        try {
            const [homepageSnap, footerSnap, faqSnap, seoSnap, announceSnap] = await Promise.all([
                window.firebaseCollections.homepage.doc('content').get(),
                window.firebaseCollections.footer.doc('content').get(),
                window.firebaseCollections.faq.doc('content').get(),
                window.firebaseCollections.seo.doc('general').get(),
                window.firebaseCollections.announcements.doc('current').get()
            ]);
            if (homepageSnap.exists) Admin.populateHomepageCMS(homepageSnap.data());
            if (footerSnap.exists) Admin.populateFooterCMS(footerSnap.data());
            if (faqSnap.exists) Admin.populateFAQCMS(faqSnap.data());
            if (seoSnap.exists) Admin.populateSEOCMS(seoSnap.data());
            if (announceSnap.exists) Admin.populateAnnounceCMS(announceSnap.data());
        } catch (e) { console.error('CMS load error:', e); }
    },

    populateHomepageCMS: (d) => {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
        setVal('cms-hero-title', d.heroTitle);
        setVal('cms-hero-subtitle', d.heroSubtitle);
        setVal('cms-hero-desc', d.heroDescription);
        setVal('cms-hero-btn', d.heroButtonText);
        setVal('cms-hero-link', d.heroButtonLink);
        setVal('cms-featured-title', d.featuredTitle);
        setVal('cms-trending-title', d.trendingTitle);
        setVal('cms-bestseller-title', d.bestsellerTitle);
        setVal('cms-latest-title', d.latestTitle);
    },

    populateFooterCMS: (d) => {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
        setVal('cms-footer-desc', d.description);
        setVal('cms-facebook', d.facebook);
        setVal('cms-twitter', d.twitter);
        setVal('cms-instagram', d.instagram);
        setVal('cms-discord', d.discord);
        setVal('cms-youtube', d.youtube);
    },

    populateFAQCMS: (d) => {
        const container = document.getElementById('cms-faq-container');
        if (!container) return;
        container.innerHTML = '';
        (d.items || []).forEach((item, idx) => Admin.addFAQRow(item.question, item.answer, idx));
    },

    addFAQRow: (q = '', a = '', idx = null) => {
        const container = document.getElementById('cms-faq-container');
        if (!container) return;
        const div = document.createElement('div');
        div.className = 'faq-editor';
        div.style.cssText = 'background:var(--bg-glass);padding:1rem;border-radius:var(--radius-md);margin-bottom:1rem;';
        div.innerHTML = `
            <div class="form-group"><label class="form-label">Question</label><input type="text" class="faq-q form-input" value="${_a(q)}"></div>
            <div class="form-group"><label class="form-label">Answer</label><textarea class="faq-a form-textarea">${_e(a)}</textarea></div>
            <button type="button" class="btn btn-glass btn-sm" onclick="this.parentElement.remove()"><i class="fas fa-trash"></i> Remove</button>
        `;
        container.appendChild(div);
    },

    populateSEOCMS: (d) => {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
        setVal('cms-seo-title', d.title);
        setVal('cms-seo-desc', d.description);
        setVal('cms-seo-og-title', d.ogTitle);
        setVal('cms-seo-og-desc', d.ogDescription);
        setVal('cms-seo-og-image', d.ogImage);
        setVal('cms-seo-canonical', d.canonical);
    },

    populateAnnounceCMS: (d) => {
        const setVal = (id, val) => { const el = document.getElementById(id); if (el) el.value = val ?? ''; };
        const setChecked = (id, checked) => { const el = document.getElementById(id); if (el) el.checked = !!checked; };
        setVal('cms-announce-text', d.text);
        setVal('cms-announce-link', d.link);
        setChecked('cms-announce-active', d.active);
    },

    saveCMS: async (section) => {
        try {
            if (section === 'homepage') {
                const data = {
                    heroTitle: document.getElementById('cms-hero-title')?.value?.trim(),
                    heroSubtitle: document.getElementById('cms-hero-subtitle')?.value?.trim(),
                    heroDescription: document.getElementById('cms-hero-desc')?.value?.trim(),
                    heroButtonText: document.getElementById('cms-hero-btn')?.value?.trim(),
                    heroButtonLink: document.getElementById('cms-hero-link')?.value?.trim(),
                    featuredTitle: document.getElementById('cms-featured-title')?.value?.trim(),
                    trendingTitle: document.getElementById('cms-trending-title')?.value?.trim(),
                    bestsellerTitle: document.getElementById('cms-bestseller-title')?.value?.trim(),
                    latestTitle: document.getElementById('cms-latest-title')?.value?.trim(),
                    ..._audit(false)
                };
                if (window.firebaseDB) await window.firebaseCollections.homepage.doc('content').set(data, { merge: true });
                await Admin.logActivity('cms_updated', 'Homepage CMS updated');
            } else if (section === 'footer') {
                const data = {
                    description: document.getElementById('cms-footer-desc')?.value?.trim(),
                    facebook: document.getElementById('cms-facebook')?.value?.trim(),
                    twitter: document.getElementById('cms-twitter')?.value?.trim(),
                    instagram: document.getElementById('cms-instagram')?.value?.trim(),
                    discord: document.getElementById('cms-discord')?.value?.trim(),
                    youtube: document.getElementById('cms-youtube')?.value?.trim(),
                    ..._audit(false)
                };
                if (window.firebaseDB) await window.firebaseCollections.footer.doc('content').set(data, { merge: true });
                await Admin.logActivity('cms_updated', 'Footer CMS updated');
            } else if (section === 'faq') {
                const items = [];
                document.querySelectorAll('#cms-faq-container .faq-editor').forEach(row => {
                    const q = row.querySelector('.faq-q')?.value?.trim();
                    const a = row.querySelector('.faq-a')?.value?.trim();
                    if (q && a) items.push({ question: q, answer: a });
                });
                if (window.firebaseDB) await window.firebaseCollections.faq.doc('content').set({ items, ..._audit(false) }, { merge: true });
                await Admin.logActivity('cms_updated', 'FAQ CMS updated');
            } else if (section === 'seo') {
                const data = {
                    title: document.getElementById('cms-seo-title')?.value?.trim(),
                    description: document.getElementById('cms-seo-desc')?.value?.trim(),
                    ogTitle: document.getElementById('cms-seo-og-title')?.value?.trim(),
                    ogDescription: document.getElementById('cms-seo-og-desc')?.value?.trim(),
                    ogImage: document.getElementById('cms-seo-og-image')?.value?.trim(),
                    canonical: document.getElementById('cms-seo-canonical')?.value?.trim(),
                    ..._audit(false)
                };
                if (window.firebaseDB) await window.firebaseCollections.seo.doc('general').set(data, { merge: true });
                await Admin.logActivity('cms_updated', 'SEO settings updated');
            } else if (section === 'announcement') {
                const data = {
                    text: document.getElementById('cms-announce-text')?.value?.trim(),
                    link: document.getElementById('cms-announce-link')?.value?.trim(),
                    active: document.getElementById('cms-announce-active')?.checked || false,
                    ..._audit(false)
                };
                if (window.firebaseDB) await window.firebaseCollections.announcements.doc('current').set(data, { merge: true });
                await Admin.logActivity('cms_updated', 'Announcement updated');
            }
            UI.showToast('CMS saved', 'success');
        } catch (error) {
            UI.showToast('Error: ' + error.message, 'error');
        }
    },

    // ============================================
    // DASHBOARD STATS
    // ============================================
    renderDashboardStats: () => {
        const st = (o) => o.orderStatus || o.status || 'pending_payment';
        const total = Admin.orders.length;
        const completed = Admin.orders.filter(o => st(o) === 'completed').length;
        const pending = Admin.orders.filter(o => ['pending_payment', 'payment_submitted', 'payment_review'].includes(st(o))).length;
        // Revenue only counts orders that are actually paid/processing/completed — never trust an unpaid total.
        const revenue = Admin.orders
            .filter(o => ['paid', 'processing', 'completed'].includes(st(o)))
            .reduce((sum, o) => sum + (o.total || 0), 0);
        const statTotal = document.getElementById('stat-total-orders');
        const statCompleted = document.getElementById('stat-completed');
        const statPending = document.getElementById('stat-pending');
        const statRevenue = document.getElementById('stat-revenue');
        if (statTotal) statTotal.textContent = total;
        if (statCompleted) statCompleted.textContent = completed;
        if (statPending) statPending.textContent = pending;
        if (statRevenue) statRevenue.textContent = Utils.formatPrice(revenue);
        const badge = document.getElementById('order-badge');
        if (badge && pending > 0) { badge.textContent = pending; badge.style.display = 'flex'; }
        else if (badge) { badge.style.display = 'none'; }
        if (window.firebaseDB) {
            window.firebaseCollections.productKeys.where('status', '==', 'available').get()
                .then(s => { const el = document.getElementById('stat-keys'); if (el) el.textContent = s.size; }).catch(() => {});
            window.firebaseCollections.customers.get()
                .then(s => { const el = document.getElementById('stat-customers'); if (el) el.textContent = s.size; }).catch(() => {});
        }
    },

    renderRecentOrders: () => {
        const container = document.getElementById('recent-orders');
        if (!container) return;
        const recent = Admin.orders.slice(0, 5);
        if (recent.length === 0) {
            container.innerHTML = '<div style="padding:2rem;text-align:center;color:var(--text-muted);">No orders yet</div>';
            return;
        }
        container.innerHTML = recent.map(o => {
            const safeId = _safeId(o.id);
            return `<div class="recent-order-item">
                <div><span class="order-id">${safeId}</span><p style="font-size:0.8rem;color:var(--text-muted);margin-top:0.25rem;">${_e(o.customerFirstName)} ${_e(o.customerLastName)}</p></div>
                <div style="text-align:right;"><span style="font-weight:600;color:var(--neon-cyan);">${Utils.formatPrice(o.total)}</span><span class="status-badge status-${_a(o.status)}" style="margin-left:0.5rem;">${_e(o.status)}</span></div>
            </div>`;
        }).join('');
    },

    // ============================================
    // FILTERS
    // ============================================
    filterProducts: () => {
        const query = document.getElementById('product-search')?.value?.toLowerCase() || '';
        const category = document.getElementById('product-filter-category')?.value || '';
        let filtered = Admin.products;
        if (query) filtered = filtered.filter(p => p.name?.toLowerCase().includes(query));
        if (category) filtered = filtered.filter(p => p.category === category);
        const tbody = document.getElementById('products-tbody');
        if (!tbody) return;
        if (filtered.length === 0) {
            tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;padding:2rem;">No products match</td></tr>';
            return;
        }
        tbody.innerHTML = filtered.map(Admin.productRow).join('');
    },

    filterOrders: () => Admin.renderOrders(),

    // ============================================
    // IMPORT / EXPORT
    // ============================================
    exportProducts: () => {
        if (typeof XLSX === 'undefined') { UI.showToast('XLSX library not available', 'error'); return; }
        const data = Admin.products.map(p => ({
            ID: p.id, Name: p.name, Category: p.category, Platform: p.platform,
            Price: p.price, OldPrice: p.oldPrice || '', Stock: p.stock, Region: p.region || '',
            Featured: p.featured ? 'Yes' : 'No', BestSeller: p.bestSeller ? 'Yes' : 'No',
            Trending: p.trending ? 'Yes' : 'No', InstantDelivery: p.instantDelivery ? 'Yes' : 'No',
            Description: p.description || '', Image: p.image || ''
        }));
        const ws = XLSX.utils.json_to_sheet(data);
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Products');
        XLSX.writeFile(wb, 'novakeys-products.xlsx');
        UI.showToast('Products exported', 'success');
    },

    importProducts: (input) => {
        if (typeof XLSX === 'undefined') { UI.showToast('XLSX library not available', 'error'); return; }
        const file = input.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const wb = XLSX.read(e.target.result, { type: 'binary' });
                const data = XLSX.utils.sheet_to_json(wb.Sheets[wb.SheetNames[0]]);
                let imported = 0;
                for (const row of data) {
                    const product = {
                        name: row.Name || row.name || 'Unnamed',
                        category: row.Category || row.category || 'gaming',
                        platform: row.Platform || row.platform || 'Other',
                        price: parseFloat(row.Price || row.price) || 0,
                        oldPrice: row.OldPrice ? parseFloat(row.OldPrice) : null,
                        stock: parseInt(row.Stock || row.stock) || 0,
                        region: row.Region || row.region || 'Global',
                        featured: (row.Featured || row.featured) === 'Yes',
                        bestSeller: (row.BestSeller || row.bestSeller) === 'Yes',
                        trending: (row.Trending || row.trending) === 'Yes',
                        instantDelivery: (row.InstantDelivery || row.instantDelivery) !== 'No',
                        description: row.Description || row.description || '',
                        image: row.Image || row.image || '/assets/placeholder.jpg',
                        specifications: {},
                        ..._audit(true)
                    };
                    if (window.firebaseDB) await window.firebaseCollections.products.add(product);
                    else { product.id = 'prod-' + Date.now() + '-' + imported; AppState.products.push(product); }
                    imported++;
                }
                await Admin.logActivity('products_imported', `${imported} products imported`);
                UI.showToast(`${imported} products imported`, 'success');
            } catch (error) { UI.showToast('Import error: ' + error.message, 'error'); }
        };
        reader.readAsBinaryString(file);
    },

    // ============================================
    // BACKUP / RESTORE
    // ============================================
    backupData: async () => {
        try {
            if (!window.firebaseDB) { UI.showToast('Firebase not connected', 'error'); return; }
            const backup = {};
            const cols = ['products', 'orders', 'categories', 'settings', 'reviews', 'heroSlides', 'customers', 'subscribers', 'activityLog', 'homepage', 'footer', 'faq', 'seo', 'announcements'];
            for (const col of cols) {
                const snap = await window.firebaseDB.collection(col).get();
                backup[col] = [];
                snap.forEach(d => backup[col].push({ id: d.id, ...d.data() }));
            }
            const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `novakeys-backup-${new Date().toISOString().split('T')[0]}.json`;
            a.click();
            URL.revokeObjectURL(url);
            await Admin.logActivity('backup_created', 'Database backup downloaded');
            UI.showToast('Backup downloaded', 'success');
        } catch (error) { UI.showToast('Backup error: ' + error.message, 'error'); }
    },

    restoreData: async () => {
        const fileInput = document.getElementById('restore-file');
        const file = fileInput?.files[0];
        if (!file) { UI.showToast('Select a backup file', 'error'); return; }
        if (!window.firebaseDB) { UI.showToast('Firebase not connected', 'error'); return; }
        if (!confirm('WARNING: This will overwrite data. Continue?')) return;
        const reader = new FileReader();
        reader.onload = async (e) => {
            try {
                const backup = JSON.parse(e.target.result);
                let restored = 0;
                for (const [col, items] of Object.entries(backup)) {
                    if (!Array.isArray(items)) continue;
                    for (const item of items) {
                        const { id, ...data } = item;
                        if (id) { await window.firebaseDB.collection(col).doc(id).set(data, { merge: true }); restored++; }
                    }
                }
                await Admin.logActivity('backup_restored', `${restored} documents restored`);
                UI.showToast(`Restored ${restored} documents`, 'success');
            } catch (error) { UI.showToast('Restore error: ' + error.message, 'error'); }
        };
        reader.readAsText(file);
    },

    // ============================================
    // PRODUCT KEYS
    // ============================================
    keys: [],

    loadKeys: () => {
        const tbody = document.getElementById('keys-tbody');
        if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;">Loading keys...</td></tr>';
        Admin.populateKeyProductSelect();
        if (!window.firebaseDB) {
            if (tbody) tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;">Firebase not connected</td></tr>';
            return;
        }
        const filter = document.getElementById('keys-filter-product')?.value || '';
        let query = window.firebaseCollections.productKeys.orderBy('createdAt', 'desc').limit(300);
        if (filter) {
            query = window.firebaseCollections.productKeys
                .where('productId', '==', filter).orderBy('createdAt', 'desc').limit(300);
        }
        query.get().then(snap => {
            Admin.keys = [];
            snap.forEach(d => Admin.keys.push({ id: d.id, ...d.data() }));
            Admin.renderKeys();
        }).catch(err => {
            console.error('Keys error:', err);
            if (tbody) tbody.innerHTML = `<tr><td colspan="5" style="text-align:center;padding:2rem;color:var(--neon-pink);">Error: ${_e(err.message)}</td></tr>`;
        });
    },

    renderKeys: () => {
        const tbody = document.getElementById('keys-tbody');
        if (!tbody) return;
        if (Admin.keys.length === 0) {
            tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;padding:2rem;">No keys found</td></tr>';
            return;
        }
        const productName = (pid) => Admin.products.find(p => p.id === pid)?.name || pid;
        const statusClass = { available: 'status-completed', reserved: 'status-payment_review', sold: 'status-paid' };
        tbody.innerHTML = Admin.keys.map(k => {
            const assigned = k.assignedAt?.toDate ? Utils.formatDate(k.assignedAt.toDate()) : 'N/A';
            return `<tr>
                <td style="font-family:monospace;">${_e(k.key)}</td>
                <td>${_e(productName(k.productId))}</td>
                <td><span class="status-badge ${statusClass[k.status] || 'status-cancelled'}">${_e(k.status)}</span></td>
                <td>${k.status === 'sold' ? `<span class="order-id">${_e(k.orderId || '')}</span><br><small style="color:var(--text-muted);">${assigned}</small>` : '—'}</td>
                <td><div class="table-actions">${k.status !== 'sold' ? `<button class="table-action-btn delete" onclick="Admin.deleteKey('${_safeId(k.id)}')" title="Delete"><i class="fas fa-trash"></i></button>` : ''}</div></td>
            </tr>`;
        }).join('');
    },

    populateKeyProductSelect: () => {
        const sel = document.getElementById('key-product');
        const filterSel = document.getElementById('keys-filter-product');
        [sel, filterSel].forEach((s, idx) => {
            if (!s) return;
            const cur = s.value;
            s.innerHTML = idx === 1 ? '<option value="">All Products</option>' : '';
            Admin.products.forEach(p => {
                const opt = document.createElement('option');
                opt.value = p.id; opt.textContent = p.name;
                s.appendChild(opt);
            });
            if (cur) s.value = cur;
        });
    },

    openKeyModal: () => {
        Admin.populateKeyProductSelect();
        UI.openModal('key-modal');
    },

    saveKeys: async () => {
        const productId = document.getElementById('key-product')?.value;
        const batchText = document.getElementById('key-batch')?.value || '';
        const keys = batchText.split('\n').map(l => l.trim()).filter(Boolean);
        if (!productId || keys.length === 0) { UI.showToast('Select a product and enter at least one key', 'error'); return; }
        try {
            const col = window.firebaseCollections.productKeys;
            for (const key of keys) {
                await col.add({
                    key, productId, status: 'available', orderId: null, customerId: null,
                    createdAt: firebase.firestore.FieldValue.serverTimestamp(), assignedAt: null
                });
            }
            await Admin.logActivity('keys_added', `${keys.length} keys added for ${productId}`);
            UI.showToast(`${keys.length} keys added`, 'success');
            document.getElementById('key-batch').value = '';
            UI.closeModal('key-modal');
            Admin.loadKeys();
        } catch (e) { UI.showToast('Error: ' + e.message, 'error'); }
    },

    deleteKey: async (id) => {
        if (!confirm('Delete this key?')) return;
        try {
            await window.firebaseCollections.productKeys.doc(id).delete();
            await Admin.logActivity('key_deleted', `Key ${id} deleted`);
            Admin.loadKeys();
        } catch (e) { UI.showToast('Error: ' + e.message, 'error'); }
    },

    resendReceipt: async (orderId) => {
        // The receipt FILE is never stored (spec: no Firebase Storage) — resend sends the order
        // summary email via the same Apps Script Web App used for customer receipts, using the
        // admin's own ID token (Apps Script checks the admin custom claim before sending).
        try {
            const endpoint = window.APP_CONFIG && window.APP_CONFIG.receiptEmailEndpoint;
            if (!endpoint || endpoint === 'YOUR_APPS_SCRIPT_WEB_APP_URL') throw new Error('Receipt email is not configured yet.');
            const idToken = await window.firebaseAuth.currentUser.getIdToken();
            const resp = await fetch(endpoint, {
                method: 'POST',
                headers: { 'Content-Type': 'text/plain;charset=utf-8' },
                body: JSON.stringify({ idToken, orderId, type: 'resend_summary' })
            });
            const result = await resp.json().catch(() => ({ success: false, error: 'Unexpected response' }));
            if (!result.success) throw new Error(result.error || 'resend failed');
            await Admin.logActivity('order_email_resent', `Order summary email resent for ${orderId}`);
            UI.showToast('Order summary email resent (original receipt file is not stored)', 'success');
        } catch (e) { UI.showToast('Error: ' + (e.message || 'resend failed'), 'error'); }
    },

    // ------------------------------------------------------------------
    // Key assignment — replaces the old `assignKeyOnComplete` Cloud Functions
    // trigger. Runs as a client-side Firestore transaction under the admin's
    // own authenticated session (allowed by Rules: productKeys/orders writes
    // are admin-only). The transaction guarantees two orders can never claim
    // the same key, and an order is never marked "completed" without enough
    // stock actually being reserved for it.
    // ------------------------------------------------------------------
    completeOrderWithKeys: async (orderId) => {
        const db = window.firebaseDB;
        // How many extra candidate keys to shortlist per item. Candidates are shortlisted
        // OUTSIDE the transaction, so some may be claimed by a concurrent completion between
        // the shortlist and the transaction; the spare candidates let the transaction still
        // succeed instead of failing the whole order.
        const CANDIDATE_SLACK = 10;
        try {
            const orderRef = window.firebaseCollections.orders.doc(orderId);

            // ---- Phase 1: shortlist candidate keys (outside the transaction) ----------
            // The Firestore *Web* SDK's Transaction.get() accepts a DocumentReference ONLY.
            // The previous version passed a Query (that works in the Node Admin SDK, not
            // here), so this threw on every call and completing an order always failed.
            // We therefore shortlist candidates with a normal query first, then re-read and
            // claim each candidate BY DOCUMENT REF inside the transaction, which is what
            // actually makes the claim atomic and prevents double-assignment.
            const preSnap = await orderRef.get();
            if (!preSnap.exists) throw new Error('Order not found');
            const preOrder = preSnap.data();
            if ((preOrder.orderStatus || preOrder.status) === 'completed')
                throw new Error('Order is already completed');

            const candidatesByItem = [];
            for (const item of preOrder.items || []) {
                const qty = parseInt(item.quantity, 10) || 0;
                if (qty < 1) throw new Error(`Invalid quantity for ${item.name || item.productId}`);
                const snap = await window.firebaseCollections.productKeys
                    .where('productId', '==', item.productId)
                    .where('status', '==', 'available')
                    .limit(qty + CANDIDATE_SLACK)
                    .get();
                if (snap.size < qty) throw new Error(`Not enough stock for ${item.name || item.productId} (need ${qty}, have ${snap.size})`);
                candidatesByItem.push({ item, qty, refs: snap.docs.map(d => d.ref) });
            }

            // ---- Phase 2: atomically re-verify and claim ------------------------------
            const result = await db.runTransaction(async (tx) => {
                // Firestore transactions require ALL reads before ANY write.
                const orderSnap = await tx.get(orderRef);
                if (!orderSnap.exists) throw new Error('Order not found');
                const order = orderSnap.data();
                if ((order.orderStatus || order.status) === 'completed')
                    throw new Error('Order is already completed');

                const claims = [];   // { ref, key }
                for (const group of candidatesByItem) {
                    const snaps = await Promise.all(group.refs.map(ref => tx.get(ref)));
                    const usable = [];
                    for (let i = 0; i < snaps.length && usable.length < group.qty; i++) {
                        const s = snaps[i];
                        // Re-check inside the transaction: if another completion claimed this
                        // key after our shortlist, its status is no longer 'available' and the
                        // transaction will not hand it out twice.
                        if (s.exists && s.data().status === 'available') {
                            usable.push({ ref: group.refs[i], key: s.data().key });
                        }
                    }
                    if (usable.length < group.qty)
                        throw new Error(`Not enough stock for ${group.item.name || group.item.productId} — keys were claimed by another order, please retry`);
                    claims.push(...usable);
                }

                // All reads done — writes may begin.
                claims.forEach(c => tx.update(c.ref, {
                    status: 'sold', orderId, customerId: order.customerId || null,
                    assignedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    soldAt: firebase.firestore.FieldValue.serverTimestamp()
                }));
                tx.update(orderRef, {
                    orderStatus: 'completed', status: 'completed',
                    paymentStatus: 'paid', deliveryKeys: claims.map(c => c.key),
                    keyAssignmentFailed: firebase.firestore.FieldValue.delete(),
                    updatedAt: firebase.firestore.FieldValue.serverTimestamp(),
                    updatedBy: window.getCurrentUserId ? window.getCurrentUserId() : null
                });
                return { deliveredCount: claims.length };
            });

            await Admin.logActivity('order_completed', `Order ${orderId} completed, ${result.deliveredCount} key(s) delivered`);
            Admin.loadKeys();
            return { success: true };
        } catch (e) {
            console.error('completeOrderWithKeys failed', e);
            await window.firebaseCollections.orders.doc(orderId).update({
                keyAssignmentFailed: true, updatedAt: firebase.firestore.FieldValue.serverTimestamp()
            }).catch(() => {});
            return { success: false, error: e.message || 'Key assignment failed' };
        }
    }
};

// ============================================
// GLOBAL HELPERS
// ============================================
function showSection(section) {
    const sectionEl = document.getElementById('section-' + section);

    if (!sectionEl) {
        console.warn('Section not found:', section);
        return;
    }

    // Hide all sections
    document.querySelectorAll('.admin-section').forEach(s => {
        s.style.display = 'none';
    });

    // Show selected section
    sectionEl.style.display = 'block';

    // Update active sidebar link without relying on the global "event"
    document.querySelectorAll('.admin-sidebar-link').forEach(link => {
        link.classList.remove('active');
    });

    const trigger = document.querySelector(
        `.admin-sidebar-link[data-section="${section}"]`
    );

    if (trigger) {
        trigger.classList.add('active');
    }

    // Close mobile sidebar if open
    document.getElementById('admin-sidebar')?.classList.remove('active');
    document.querySelector('.admin-sidebar-overlay')?.classList.remove('active');

    // Refresh section data
    if (section === 'dashboard') {
        Admin.renderDashboardStats();
        Admin.renderRecentOrders();
    }

    if (section === 'products') {
        Admin.renderProducts();
    }

    if (section === 'orders') {
        Admin.renderOrders();
    }

    if (section === 'customers') {
        Admin.loadCustomers();
    }

    if (section === 'categories') {
        Admin.renderCategories();
    }

    if (section === 'activity') {
        Admin.renderActivityLog();
    }

    // Was missing: navigating to Product Keys never triggered a load, so the table sat on
    // "Loading keys..." until the user happened to press the Refresh button.
    if (section === 'keys') {
        Admin.loadKeys();
    }

    if (section === 'cms') {
        Admin.loadCMS();
    }
}


function toggleSidebar() {
    document.getElementById('admin-sidebar')?.classList.toggle('active');
    document.querySelector('.admin-sidebar-overlay')?.classList.toggle('active');
}

function logout() { Admin.logout(); }
function openProductModal(id) { Admin.openProductModal(id); }
function saveProduct() { Admin.saveProduct(); }
function addSpecRow(key, value) { Admin.addSpecRow(key, value); }
function deleteProduct(id) { Admin.deleteProduct(id); }
function duplicateProduct(id) { Admin.duplicateProduct(id); }
function editProduct(id) { Admin.editProduct(id); }
function filterProducts() { Admin.filterProducts(); }
function filterOrders() { Admin.filterOrders(); }
function exportProducts() { Admin.exportProducts(); }
function importProducts(input) { Admin.importProducts(input); }
function saveSettings() { Admin.saveSettings(); }
function backupData() { Admin.backupData(); }
function restoreData() { Admin.restoreData(); }
function updateOrderStatus() { Admin.updateOrderStatus(); }
function viewOrderDetails(id) { Admin.viewOrderDetails(id); }
function openOrderStatusModal(id) { Admin.openOrderStatusModal(id); }
function openCategoryModal(id) { Admin.openCategoryModal(id); }
function saveCategory() { Admin.saveCategory(); }
function editCategory(id) { Admin.editCategory(id); }
function deleteCategory(id) { Admin.deleteCategory(id); }
function addFAQRow(q, a) { Admin.addFAQRow(q, a); }
function saveCMS(section) { Admin.saveCMS(section); }
function refreshDashboard() { Admin.loadAllData(); UI.showToast('Refreshed', 'success'); }
function loadKeys() { Admin.loadKeys(); }
function openKeyModal() { Admin.openKeyModal(); }
function saveKeys() { Admin.saveKeys(); }
function deleteKey(id) { Admin.deleteKey(id); }
function resendReceipt(id) { Admin.resendReceipt(id); }

window.addEventListener('beforeunload', () => Admin.cleanup());
