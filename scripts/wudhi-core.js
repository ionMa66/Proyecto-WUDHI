/**
 * ===========================
 * WUDHI CORE SYSTEM
 * ===========================
 * Gestor centralizado de datos, lógica y navegación
 * Todos los archivos usan este módulo como base
 */

const WudhiCore = (() => {
    // ===========================
    // ESTADO GLOBAL
    // ===========================
    const state = {
        currentUser: null,
        currentStore: null,
        currentCart: [],
        searchFilters: {
            query: '',
            category: null,
            priceRange: [0, 1000000],
            sortBy: 'newest' // newest, price-asc, price-desc, rating
        },
        browsing: {
            viewMode: 'grid', // grid, list
            currentPage: 1,
            itemsPerPage: 12
        }
    };

    // ===========================
    // KEY INIT
    // ===========================
    const init = () => {
        loadUserSession();
        setupNavigation();
        console.log('✓ Wudhi Core inicializado');
    };

    // ===========================
    // SESSION MANAGEMENT
    // ===========================
    const loadUserSession = () => {
        state.currentUser = JSON.parse(localStorage.getItem('wudhi_user'));
        if (state.currentUser && state.currentUser.role === 'vendedor') {
            state.currentStore = JSON.parse(localStorage.getItem('wudhi_store'));
        }
        state.currentCart = JSON.parse(localStorage.getItem('wudhi_cart')) || [];
    };

    const saveUserSession = () => {
        if (state.currentUser) {
            localStorage.setItem('wudhi_user', JSON.stringify(state.currentUser));
        }
    };

    const logout = () => {
        if (confirm('¿Cerrar sesión?')) {
            state.currentUser = null;
            state.currentStore = null;
            localStorage.removeItem('wudhi_user');
            localStorage.removeItem('wudhi_cart');
            window.location.href = 'index.html';
        }
    };

    // ===========================
    // NAVEGACIÓN DINÁMICA
    // ===========================
    const setupNavigation = () => {
        const navbar = document.querySelector('.nav') || document.querySelector('nav');
        if (!navbar || !state.currentUser) return;

        const role = state.currentUser.role;
        const navHTML = role === 'vendedor' 
            ? getVendorNav() 
            : getBuyerNav();

        // No reemplazar completamente, agregar dinámicamente
        updateNavBar(navHTML);
    };

    const getVendorNav = () => `
        <a href="dashboard.html" class="nav-link">Dashboard</a>
        <a href="#" class="nav-link" onclick="WudhiCore.navigate('products-manager')">Mis Productos</a>
        <a href="#" class="nav-link" onclick="WudhiCore.navigate('orders')">Órdenes</a>
        <a href="#" class="nav-link" onclick="WudhiCore.navigate('profile')">Perfil</a>
    `;

    const getBuyerNav = () => `
        <a href="dashboard.html" class="nav-link">Inicio</a>
        <a href="#" class="nav-link" onclick="WudhiCore.navigate('catalog')">Explorar</a>
        <a href="#" class="nav-link" onclick="WudhiCore.navigate('cart')">Carrito (${state.currentCart.length})</a>
        <a href="#" class="nav-link" onclick="WudhiCore.navigate('orders')">Mis Compras</a>
        <a href="#" class="nav-link" onclick="WudhiCore.navigate('profile')">Perfil</a>
    `;

    const updateNavBar = (html) => {
        const navbar = document.querySelector('.nav');
        if (navbar) {
            navbar.innerHTML = html;
        }
    };

    const navigate = (page) => {
        const routes = {
            'dashboard': 'dashboard.html',
            'catalog': 'catalog.html',
            'cart': 'cart.html',
            'orders': 'orders.html',
            'products-manager': 'products.html',
            'profile': 'profile.html'
        };
        
        if (routes[page]) {
            window.location.href = routes[page];
        }
    };

    // ===========================
    // CATÁLOGO & BÚSQUEDA
    // ===========================
    const getFilteredCatalog = () => {
        const catalog = JSON.parse(localStorage.getItem('wudhi_catalog')) || [];
        let filtered = catalog;

        // Filtro por búsqueda
        if (state.searchFilters.query) {
            const q = state.searchFilters.query.toLowerCase();
            filtered = filtered.filter(p => 
                p.name.toLowerCase().includes(q) ||
                p.description.toLowerCase().includes(q)
            );
        }

        // Filtro por categoría
        if (state.searchFilters.category) {
            filtered = filtered.filter(p => p.category === state.searchFilters.category);
        }

        // Filtro por rango de precio
        filtered = filtered.filter(p => 
            p.price >= state.searchFilters.priceRange[0] &&
            p.price <= state.searchFilters.priceRange[1]
        );

        // Ordenamiento
        switch (state.searchFilters.sortBy) {
            case 'price-asc':
                filtered.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                filtered.sort((a, b) => b.price - a.price);
                break;
            case 'rating':
                filtered.sort((a, b) => (b.rating || 0) - (a.rating || 0));
                break;
            case 'newest':
            default:
                filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
        }

        return filtered;
    };

    const searchCatalog = (query, category = null, sortBy = 'newest') => {
        state.searchFilters.query = query;
        state.searchFilters.category = category;
        state.searchFilters.sortBy = sortBy;
        state.browsing.currentPage = 1;
        return getFilteredCatalog();
    };

    const getPaginatedCatalog = (page = 1) => {
        const catalog = getFilteredCatalog();
        const start = (page - 1) * state.browsing.itemsPerPage;
        const end = start + state.browsing.itemsPerPage;
        return {
            items: catalog.slice(start, end),
            total: catalog.length,
            pages: Math.ceil(catalog.length / state.browsing.itemsPerPage),
            currentPage: page
        };
    };

    const getStoresByCategory = (category) => {
        const stores = JSON.parse(localStorage.getItem('wudhi_all_stores')) || [];
        return stores.filter(s => s.category === category);
    };

    const getStoreProducts = (storeId) => {
        const catalog = JSON.parse(localStorage.getItem('wudhi_catalog')) || [];
        return catalog.filter(p => p.storeId === storeId);
    };

    // ===========================
    // CARRITO
    // ===========================
    const addToCart = (product) => {
        const exists = state.currentCart.find(item => item.id === product.id);
        
        if (exists) {
            exists.quantity += 1;
        } else {
            state.currentCart.push({
                ...product,
                quantity: 1,
                addedAt: new Date().toISOString()
            });
        }
        
        saveCart();
        notifyUser(`"${product.name}" agregado al carrito`, 'success');
    };

    const removeFromCart = (productId) => {
        state.currentCart = state.currentCart.filter(item => item.id !== productId);
        saveCart();
    };

    const updateCartQuantity = (productId, quantity) => {
        const item = state.currentCart.find(item => item.id === productId);
        if (item) {
            item.quantity = Math.max(1, quantity);
            saveCart();
        }
    };

    const clearCart = () => {
        state.currentCart = [];
        saveCart();
    };

    const getCartTotal = () => {
        return state.currentCart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    const saveCart = () => {
        localStorage.setItem('wudhi_cart', JSON.stringify(state.currentCart));
        updateCartBadge();
    };

    const updateCartBadge = () => {
        const badge = document.querySelector('.cart-badge');
        if (badge) {
            badge.textContent = state.currentCart.length;
        }
    };

    // ===========================
    // ÓRDENES
    // ===========================
    const createOrder = (shippingData) => {
        const order = {
            id: Date.now(),
            buyerId: state.currentUser.id,
            buyerName: state.currentUser.name,
            items: state.currentCart,
            total: getCartTotal(),
            shippingData: shippingData,
            status: 'pending', // pending, confirmed, shipped, delivered
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString()
        };

        // Agrupar por vendedor
        const ordersByVendor = {};
        state.currentCart.forEach(item => {
            if (!ordersByVendor[item.sellerId]) {
                ordersByVendor[item.sellerId] = [];
            }
            ordersByVendor[item.sellerId].push(item);
        });

        // Guardar para cada vendedor
        Object.keys(ordersByVendor).forEach(sellerId => {
            const vendorOrders = JSON.parse(localStorage.getItem(`wudhi_vendor_orders_${sellerId}`)) || [];
            vendorOrders.push(order);
            localStorage.setItem(`wudhi_vendor_orders_${sellerId}`, JSON.stringify(vendorOrders));
        });

        // Guardar para buyer
        const buyerOrders = JSON.parse(localStorage.getItem(`wudhi_buyer_orders_${state.currentUser.id}`)) || [];
        buyerOrders.push(order);
        localStorage.setItem(`wudhi_buyer_orders_${state.currentUser.id}`, JSON.stringify(buyerOrders));

        clearCart();
        return order;
    };

    const getBuyerOrders = (userId = null) => {
        const id = userId || (state.currentUser ? state.currentUser.id : null);
        if (!id) return [];
        return JSON.parse(localStorage.getItem(`wudhi_buyer_orders_${id}`)) || [];
    };

    const getVendorOrders = (vendorId = null) => {
        const id = vendorId || (state.currentStore ? state.currentStore.sellerId : null);
        if (!id) return [];
        return JSON.parse(localStorage.getItem(`wudhi_vendor_orders_${id}`)) || [];
    };

    // ===========================
    // RECOMENDACIONES & FAVORITOS
    // ===========================
    const addToFavorites = (productId) => {
        const favorites = JSON.parse(localStorage.getItem('wudhi_favorites')) || [];
        if (!favorites.includes(productId)) {
            favorites.push(productId);
            localStorage.setItem('wudhi_favorites', JSON.stringify(favorites));
            notifyUser('Agregado a favoritos', 'success');
        }
    };

    const getFavorites = () => {
        const catalog = JSON.parse(localStorage.getItem('wudhi_catalog')) || [];
        const favoriteIds = JSON.parse(localStorage.getItem('wudhi_favorites')) || [];
        return catalog.filter(p => favoriteIds.includes(p.id));
    };

    const getRecommendations = () => {
        // Basado en: última búsqueda, favoritos, categorías vistas
        const catalog = JSON.parse(localStorage.getItem('wudhi_catalog')) || [];
        const lastCategory = state.searchFilters.category;
        
        if (lastCategory) {
            return catalog.filter(p => p.category === lastCategory).slice(0, 6);
        }
        
        return catalog.slice(0, 6);
    };

    // ===========================
    // UTILIDADES
    // ===========================
    const notifyUser = (message, type = 'info') => {
        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.textContent = message;
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 8px;
            background: ${type === 'success' ? '#10b981' : type === 'error' ? '#ef4444' : '#3b82f6'};
            color: white;
            font-weight: 500;
            z-index: 10000;
            box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
            animation: slideIn 0.3s ease;
        `;
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.style.animation = 'slideOut 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    };

    const formatCurrency = (amount) => {
        return new Intl.NumberFormat('es-CO', {
            style: 'currency',
            currency: 'COP',
            minimumFractionDigits: 0
        }).format(amount);
    };

    const formatDate = (date) => {
        return new Date(date).toLocaleDateString('es-CO');
    };

    // ===========================
    // VALIDACIONES
    // ===========================
    const isUserLoggedIn = () => !!state.currentUser;

    const isVendor = () => state.currentUser?.role === 'vendedor';

    const isBuyer = () => state.currentUser?.role === 'comprador';

    const redirectIfNotLoggedIn = () => {
        if (!isUserLoggedIn()) {
            window.location.href = 'index.html';
        }
    };

    const redirectIfNotVendor = () => {
        if (!isVendor()) {
            WudhiCore.notifyUser('Acceso denegado. Esta sección es solo para vendedores.', 'error');
            setTimeout(() => window.location.href = 'dashboard.html', 2000);
        }
    };

    // ===========================
    // API PÚBLICA
    // ===========================
    return {
        init,
        state,
        // Session
        loadUserSession,
        saveUserSession,
        logout,
        // Navigation
        navigate,
        setupNavigation,
        // Catalog
        getFilteredCatalog,
        searchCatalog,
        getPaginatedCatalog,
        getStoresByCategory,
        getStoreProducts,
        // Cart
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        getCartTotal,
        // Orders
        createOrder,
        getBuyerOrders,
        getVendorOrders,
        // Favorites
        addToFavorites,
        getFavorites,
        getRecommendations,
        // Utilities
        notifyUser,
        formatCurrency,
        formatDate,
        // Validations
        isUserLoggedIn,
        isVendor,
        isBuyer,
        redirectIfNotLoggedIn,
        redirectIfNotVendor
    };
})();

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', WudhiCore.init);
