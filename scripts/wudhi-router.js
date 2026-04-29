/**
 * =====================================
 * WUDHI PAGE ROUTER
 * =====================================
 * Gestor centralizado de enrutamiento,
 * permiso, validaciones y cambios de página
 */

const WudhiRouter = (() => {
    const config = {
        publicPages: ['index.html', 'demo.html', 'demo-complete.html'],
        redirects: {
            unauthenticated: 'index.html',
            unauthorized: 'dashboard.html'
        }
    };

    /**
     * Inicializa el router
     */
    const init = () => {
        // Validar acceso a página actual
        validatePageAccess();
        
        // Cargar página específica si es necesario
        loadPageContent();
        
        // Setup listeners
        setupEventListeners();
        
        console.log('✓ Router inicializado');
    };

    /**
     * Valida si el usuario puede acceder a la página actual
     */
    const validatePageAccess = () => {
        const currentPage = getCurrentPage();
        const user = WudhiCore.state.currentUser;

        // Páginas públicas - acceso sin restricción
        if (config.publicPages.includes(currentPage)) {
            return true;
        }

        // Verificar autenticación
        if (!user) {
            if (!confirm('Debes iniciar sesión. ¿Ir al login?')) {
                window.history.back();
            } else {
                window.location.href = config.redirects.unauthenticated;
            }
            return false;
        }

        // Validaciones específicas por página
        const vendorOnlyPages = ['products.html', 'store-settings.html', 'analytics.html'];
        const buyerOnlyPages = ['catalog.html', 'store-detail.html'];

        if (vendorOnlyPages.includes(currentPage) && !WudhiCore.isVendor()) {
            WudhiCore.notifyUser('Página solo para vendedores', 'error');
            window.location.href = config.redirects.unauthorized;
            return false;
        }

        if (buyerOnlyPages.includes(currentPage) && !WudhiCore.isBuyer()) {
            WudhiCore.notifyUser('Página solo para compradores', 'error');
            window.location.href = config.redirects.unauthorized;
            return false;
        }

        return true;
    };

    /**
     * Obtiene el nombre de la página actual
     */
    const getCurrentPage = () => {
        const path = window.location.pathname;
        return path.substring(path.lastIndexOf('/') + 1) || 'index.html';
    };

    /**
     * Carga contenido dinámico de la página
     */
    const loadPageContent = () => {
        const currentPage = getCurrentPage();
        const user = WudhiCore.state.currentUser;

        if (!user) return;

        // Cargar breadcrumbs
        loadBreadcrumbs(currentPage);

        // Cargar datos específicos por página
        switch (currentPage) {
            case 'dashboard.html':
                loadDashboard(user.role);
                break;
            case 'products.html':
                loadProductsManager();
                break;
            case 'catalog.html':
                loadCatalog();
                break;
            case 'orders.html':
                loadOrders(user.role);
                break;
            case 'cart.html':
                loadCart();
                break;
            case 'profile.html':
                loadProfile(user);
                break;
            case 'store-detail.html':
                loadStoreDetail();
                break;
            case 'favorites.html':
                loadFavorites();
                break;
        }
    };

    /**
     * Breadcrumbs dinámicos
     */
    const loadBreadcrumbs = (page) => {
        const breadcrumbElement = document.querySelector('.breadcrumb');
        if (!breadcrumbElement) return;

        const breadcrumbs = {
            'dashboard.html': ['Inicio'],
            'products.html': ['Inicio', 'Mis Productos'],
            'catalog.html': ['Inicio', 'Explorar'],
            'orders.html': ['Inicio', 'Órdenes'],
            'cart.html': ['Inicio', 'Carrito'],
            'profile.html': ['Inicio', 'Perfil']
        };

        const crumbs = breadcrumbs[page] || ['Inicio'];
        
        breadcrumbElement.innerHTML = crumbs
            .map((crumb, i) => 
                i === crumbs.length - 1 
                    ? `<span class="breadcrumb-item active">${crumb}</span>`
                    : `<a href="dashboard.html" class="breadcrumb-item">${crumb}</a>`
            )
            .join(' <span class="breadcrumb-separator">/</span> ');
    };

    /**
     * Carga Dashboard (role-specific)
     */
    const loadDashboard = (role) => {
        const dashboardContainer = document.getElementById('dashboard-content');
        if (!dashboardContainer) return;

        if (role === 'vendedor') {
            loadVendorDashboard();
        } else {
            loadBuyerDashboard();
        }
    };

    const loadVendorDashboard = () => {
        const container = document.getElementById('dashboard-content');
        if (!container) return;

        const store = JSON.parse(localStorage.getItem('wudhi_store'));
        const products = JSON.parse(localStorage.getItem('wudhi_products')) || [];
        const orders = WudhiCore.getVendorOrders();

        const totalRevenue = orders.reduce((sum, order) => sum + order.total, 0);
        const totalOrders = orders.length;

        container.innerHTML = `
            <div class="dashboard-grid">
                <!-- Stats -->
                <div class="stats-section">
                    <div class="stat-card">
                        <div class="stat-icon" style="background: #3b82f6;">
                            <i class="fas fa-box"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-label">Productos</div>
                            <div class="stat-value">${products.length}</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background: #10b981;">
                            <i class="fas fa-shopping-bag"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-label">Órdenes</div>
                            <div class="stat-value">${totalOrders}</div>
                        </div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-icon" style="background: #f59e0b;">
                            <i class="fas fa-money-bill"></i>
                        </div>
                        <div class="stat-content">
                            <div class="stat-label">Ingresos</div>
                            <div class="stat-value">${WudhiCore.formatCurrency(totalRevenue)}</div>
                        </div>
                    </div>
                </div>

                <!-- Store Info -->
                <div class="store-info-card">
                    <h3>Tu Tienda</h3>
                    <div class="store-info-content">
                        <h4>${store?.storeName || 'Sin nombre'}</h4>
                        <p>${store?.description || 'Sin descripción'}</p>
                        <div class="store-actions">
                            <button class="btn btn-primary" onclick="window.location.href='store-settings.html'">
                                <i class="fas fa-edit"></i> Editar Tienda
                            </button>
                            <button class="btn btn-secondary" onclick="window.location.href='products.html'">
                                <i class="fas fa-box"></i> Gestionar Productos
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Recent Orders -->
                <div class="recent-orders-card">
                    <h3>Órdenes Recientes</h3>
                    ${orders.length > 0 
                        ? `<div class="orders-list">
                            ${orders.slice(0, 5).map(order => `
                                <div class="order-item">
                                    <div class="order-info">
                                        <span class="order-id">#${order.id}</span>
                                        <span class="order-buyer">${order.buyerName}</span>
                                    </div>
                                    <div class="order-amount">${WudhiCore.formatCurrency(order.total)}</div>
                                    <span class="order-status status-${order.status}">${order.status}</span>
                                </div>
                            `).join('')}
                        </div>`
                        : '<p class="empty-state">No hay órdenes aún</p>'}
                </div>
            </div>
        `;
    };

    const loadBuyerDashboard = () => {
        const container = document.getElementById('dashboard-content');
        if (!container) return;

        const recommendations = WudhiCore.getRecommendations();

        container.innerHTML = `
            <div class="dashboard-grid">
                <!-- Welcome Banner -->
                <div class="welcome-banner">
                    <h2>¡Bienvenido a Wudhi! 🎉</h2>
                    <p>Explora tiendas y productos increíbles</p>
                    <button class="btn btn-primary" onclick="WudhiCore.navigate('catalog')">
                        <i class="fas fa-search"></i> Explorar Ahora
                    </button>
                </div>

                <!-- Recommendations -->
                <div class="recommendations-section">
                    <h3>Productos Recomendados</h3>
                    <div class="products-grid">
                        ${recommendations.map(product => `
                            <div class="product-card">
                                <div class="product-image" style="background-image: url('${product.image}');"></div>
                                <div class="product-info">
                                    <h4>${product.name}</h4>
                                    <div class="product-price">${WudhiCore.formatCurrency(product.price)}</div>
                                    <div class="product-actions">
                                        <button class="btn btn-sm btn-primary" onclick="WudhiCore.addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                                            <i class="fas fa-shopping-cart"></i> Agregar
                                        </button>
                                        <button class="btn btn-sm btn-secondary" onclick="WudhiCore.addToFavorites('${product.id}')">
                                            <i class="fas fa-heart"></i>
                                        </button>
                                    </div>
                                </div>
                            </div>
                        `).join('')}
                    </div>
                </div>

                <!-- Quick Stats -->
                <div class="quick-stats">
                    <div class="stat-card">
                        <div class="stat-label">Carrito</div>
                        <div class="stat-value">${WudhiCore.state.currentCart.length} item(s)</div>
                    </div>
                    <div class="stat-card">
                        <div class="stat-label">Órdenes</div>
                        <div class="stat-value">${WudhiCore.getBuyerOrders().length}</div>
                    </div>
                </div>
            </div>
        `;
    };

    /**
     * Productos Manager (Vendor)
     */
    const loadProductsManager = () => {
        const container = document.getElementById('products-container');
        if (!container) return;

        const products = JSON.parse(localStorage.getItem('wudhi_products')) || [];

        container.innerHTML = `
            <div class="products-header">
                <h2>Mis Productos</h2>
                <button class="btn btn-primary" onclick="openAddProductModal()">
                    <i class="fas fa-plus"></i> Nuevo Producto
                </button>
            </div>

            <div class="products-list">
                ${products.length > 0 
                    ? products.map(product => `
                        <div class="product-row">
                            <div class="product-thumbnail" style="background-image: url('${product.image}');"></div>
                            <div class="product-details">
                                <h4>${product.name}</h4>
                                <p>${product.category}</p>
                                <div class="product-meta">
                                    <span class="meta-item">${WudhiCore.formatCurrency(product.price)}</span>
                                    <span class="meta-item">Stock: ${product.stock}</span>
                                    <span class="meta-item">${product.featured ? '⭐ Destacado' : ''}</span>
                                </div>
                            </div>
                            <div class="product-actions">
                                <button class="btn btn-sm" onclick="editProduct('${product.id}')">
                                    <i class="fas fa-edit"></i> Editar
                                </button>
                                <button class="btn btn-sm" onclick="deleteProduct('${product.id}')">
                                    <i class="fas fa-trash"></i> Eliminar
                                </button>
                            </div>
                        </div>
                    `).join('')}
                    : '<p class="empty-state">No hay productos. ¡Crea tu primero!</p>'}
            </div>
        `;
    };

    /**
     * Catálogo (Buyer)
     */
    const loadCatalog = () => {
        const container = document.getElementById('catalog-container');
        if (!container) return;

        const { items, total, pages } = WudhiCore.getPaginatedCatalog();

        container.innerHTML = `
            <div class="catalog-header">
                <div class="search-bar">
                    <input type="text" placeholder="Buscar productos..." id="search-input">
                    <button class="btn" onclick="searchCatalog()">
                        <i class="fas fa-search"></i>
                    </button>
                </div>

                <div class="filters">
                    <select id="category-filter" onchange="filterByCategoryChange()">
                        <option value="">Todas las categorías</option>
                        ${WUDHI_FLOWS.CATEGORIES.map(cat => 
                            `<option value="${cat.id}">${cat.label}</option>`
                        ).join('')}
                    </select>

                    <select id="sort-filter" onchange="sortCatalogChange()">
                        <option value="newest">Más recientes</option>
                        <option value="price-asc">Precio: Menor a Mayor</option>
                        <option value="price-desc">Precio: Mayor a Menor</option>
                        <option value="rating">Calificación</option>
                    </select>
                </div>
            </div>

            <div class="products-grid">
                ${items.map(product => `
                    <div class="product-card">
                        <div class="product-image" style="background-image: url('${product.image}');"></div>
                        <div class="product-info">
                            <h4>${product.name}</h4>
                            <div class="product-price">${WudhiCore.formatCurrency(product.price)}</div>
                            <div class="product-actions">
                                <button class="btn btn-primary btn-sm" onclick="WudhiCore.addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                                    <i class="fas fa-shopping-cart"></i>
                                </button>
                                <button class="btn btn-secondary btn-sm" onclick="WudhiCore.addToFavorites('${product.id}')">
                                    <i class="fas fa-heart"></i>
                                </button>
                            </div>
                        </div>
                    </div>
                `).join('')}
            </div>

            <div class="pagination">
                ${pages > 1 ? `
                    ${Array.from({length: pages}, (_, i) => i + 1).map(page => `
                        <button class="page-btn ${page === WudhiCore.state.browsing.currentPage ? 'active' : ''}"
                                onclick="loadCatalogPage(${page})">
                            ${page}
                        </button>
                    `).join('')}
                ` : ''}
            </div>
        `;
    };

    /**
     * Órdenes
     */
    const loadOrders = (role) => {
        const container = document.getElementById('orders-container');
        if (!container) return;

        const orders = role === 'vendedor' 
            ? WudhiCore.getVendorOrders()
            : WudhiCore.getBuyerOrders();

        container.innerHTML = `
            <h2>${role === 'vendedor' ? 'Órdenes Recibidas' : 'Mis Compras'}</h2>
            <div class="orders-list">
                ${orders.length > 0 
                    ? orders.map(order => `
                        <div class="order-card">
                            <div class="order-header">
                                <span class="order-id">#${order.id}</span>
                                <span class="order-date">${WudhiCore.formatDate(order.createdAt)}</span>
                                <span class="order-status status-${order.status}">${order.status}</span>
                            </div>
                            <div class="order-content">
                                <div class="order-info">
                                    <span>${role === 'vendedor' ? `Cliente: ${order.buyerName}` : `${order.items.length} producto(s)`}</span>
                                    <span class="order-total">${WudhiCore.formatCurrency(order.total)}</span>
                                </div>
                                <button class="btn btn-sm" onclick="showOrderDetail(${order.id})">
                                    <i class="fas fa-eye"></i> Ver Detalles
                                </button>
                            </div>
                        </div>
                    `).join('')}
                    : '<p class="empty-state">No hay órdenes</p>'}
            </div>
        `;
    };

    /**
     * Carrito
     */
    const loadCart = () => {
        const container = document.getElementById('cart-container');
        if (!container) return;

        const items = WudhiCore.state.currentCart;
        const total = WudhiCore.getCartTotal();

        container.innerHTML = `
            <h2>Carrito de Compras</h2>
            
            ${items.length > 0 
                ? `<div class="cart-content">
                    <div class="cart-items">
                        ${items.map(item => `
                            <div class="cart-item">
                                <div class="item-image" style="background-image: url('${item.image}');"></div>
                                <div class="item-details">
                                    <h4>${item.name}</h4>
                                    <p>${WudhiCore.formatCurrency(item.price)}</p>
                                </div>
                                <div class="item-quantity">
                                    <input type="number" value="${item.quantity}" min="1" 
                                           onchange="WudhiCore.updateCartQuantity('${item.id}', this.value)">
                                </div>
                                <div class="item-subtotal">
                                    ${WudhiCore.formatCurrency(item.price * item.quantity)}
                                </div>
                                <button class="btn btn-sm" onclick="WudhiCore.removeFromCart('${item.id}')">
                                    <i class="fas fa-trash"></i>
                                </button>
                            </div>
                        `).join('')}
                    </div>
                    <div class="cart-summary">
                        <div class="summary-row">
                            <span>Subtotal</span>
                            <span>${WudhiCore.formatCurrency(total)}</span>
                        </div>
                        <div class="summary-row total">
                            <span>Total</span>
                            <span>${WudhiCore.formatCurrency(total)}</span>
                        </div>
                        <button class="btn btn-primary btn-block" onclick="WudhiCore.navigate('checkout')">
                            Proceder al Pago
                        </button>
                    </div>
                </div>`
                : '<p class="empty-state">Tu carrito está vacío</p>'}
        `;
    };

    /**
     * Perfil
     */
    const loadProfile = (user) => {
        const container = document.getElementById('profile-container');
        if (!container) return;

        container.innerHTML = `
            <div class="profile-content">
                <h2>Mi Perfil</h2>
                <div class="profile-form">
                    <div class="form-group">
                        <label>Nombre</label>
                        <input type="text" value="${user.name}" id="profile-name">
                    </div>
                    <div class="form-group">
                        <label>Email</label>
                        <input type="email" value="${user.email}" id="profile-email" disabled>
                    </div>
                    <div class="form-actions">
                        <button class="btn btn-primary" onclick="saveProfile()">Guardar Cambios</button>
                        <button class="btn btn-secondary" onclick="WudhiCore.logout()">Cerrar Sesión</button>
                    </div>
                </div>
            </div>
        `;
    };

    /**
     * Favoritos
     */
    const loadFavorites = () => {
        const container = document.getElementById('favorites-container');
        if (!container) return;

        const favorites = WudhiCore.getFavorites();

        container.innerHTML = `
            <h2>Mis Favoritos</h2>
            ${favorites.length > 0 
                ? `<div class="products-grid">
                    ${favorites.map(product => `
                        <div class="product-card">
                            <div class="product-image" style="background-image: url('${product.image}');"></div>
                            <div class="product-info">
                                <h4>${product.name}</h4>
                                <div class="product-price">${WudhiCore.formatCurrency(product.price)}</div>
                                <button class="btn btn-primary btn-sm" onclick="WudhiCore.addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                                    <i class="fas fa-shopping-cart"></i> Agregar
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>`
                : '<p class="empty-state">No hay favoritos aún</p>'}
        `;
    };

    /**
     * Detalle de tienda
     */
    const loadStoreDetail = () => {
        const container = document.getElementById('store-detail-container');
        if (!container) return;

        const storeId = new URLSearchParams(window.location.search).get('id');
        const allStores = JSON.parse(localStorage.getItem('wudhi_all_stores')) || [];
        const store = allStores.find(s => s.id === storeId);

        if (!store) {
            container.innerHTML = '<p class="empty-state">Tienda no encontrada</p>';
            return;
        }

        const storeProducts = WudhiCore.getStoreProducts(storeId);

        container.innerHTML = `
            <div class="store-header">
                <h2>${store.storeName}</h2>
                <p>${store.description}</p>
                <p class="store-seller">Por: ${store.sellerName}</p>
            </div>

            <div class="store-products">
                <h3>Productos</h3>
                <div class="products-grid">
                    ${storeProducts.map(product => `
                        <div class="product-card">
                            <div class="product-image" style="background-image: url('${product.image}');"></div>
                            <div class="product-info">
                                <h4>${product.name}</h4>
                                <div class="product-price">${WudhiCore.formatCurrency(product.price)}</div>
                                <button class="btn btn-primary btn-sm" onclick="WudhiCore.addToCart(${JSON.stringify(product).replace(/"/g, '&quot;')})">
                                    <i class="fas fa-shopping-cart"></i>
                                </button>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>
        `;
    };

    /**
     * Event listeners
     */
    const setupEventListeners = () => {
        // Logout button
        const logoutBtns = document.querySelectorAll('[data-action="logout"]');
        logoutBtns.forEach(btn => {
            btn.addEventListener('click', WudhiCore.logout);
        });

        // Cart dropdown
        const cartDropdown = document.querySelector('[data-action="toggle-cart"]');
        if (cartDropdown) {
            cartDropdown.addEventListener('click', toggleCartDropdown);
        }
    };

    /**
     * Helpers
     */
    const toggleCartDropdown = () => {
        const dropdown = document.querySelector('.cart-dropdown');
        if (dropdown) {
            dropdown.classList.toggle('active');
        }
    };

    return {
        init,
        validatePageAccess,
        getCurrentPage,
        loadPageContent,
        // Make available globally for onclick handlers
        global: {
            searchCatalog: () => {
                const query = document.getElementById('search-input')?.value || '';
                WudhiCore.searchCatalog(query);
                loadCatalog();
            },
            filterByCategoryChange: () => {
                const category = document.getElementById('category-filter')?.value;
                WudhiCore.state.searchFilters.category = category || null;
                WudhiCore.state.browsing.currentPage = 1;
                loadCatalog();
            },
            sortCatalogChange: () => {
                const sortBy = document.getElementById('sort-filter')?.value || 'newest';
                WudhiCore.state.searchFilters.sortBy = sortBy;
                WudhiCore.state.browsing.currentPage = 1;
                loadCatalog();
            },
            loadCatalogPage: (page) => {
                WudhiCore.state.browsing.currentPage = page;
                loadCatalog();
            }
        }
    };
})();

// Inicializar al cargar
document.addEventListener('DOMContentLoaded', WudhiRouter.init);

// Exponer globales para onclick handlers
window.searchCatalog = () => WudhiRouter.global.searchCatalog();
window.filterByCategoryChange = () => WudhiRouter.global.filterByCategoryChange();
window.sortCatalogChange = () => WudhiRouter.global.sortCatalogChange();
window.loadCatalogPage = (page) => WudhiRouter.global.loadCatalogPage(page);
