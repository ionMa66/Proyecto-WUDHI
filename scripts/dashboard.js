// ===========================
// DASHBOARD - CARGAR DATOS USER
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    // Obtener datos del usuario desde localStorage
    const userData = JSON.parse(localStorage.getItem('wudhi_user'));
    const storeData = JSON.parse(localStorage.getItem('wudhi_store'));
    const productsData = JSON.parse(localStorage.getItem('wudhi_products'));

    // Si no hay usuario, redirigir a login
    if (!userData) {
        alert('Debes iniciar sesión primero');
        window.location.href = 'index.html';
        return;
    }

    // Cargar datos en el header
    loadHeader(userData);

    // Mostrar contenido según el rol
    if (userData.role === 'vendedor') {
        loadVendorDashboard(userData, storeData, productsData);
    } else {
        loadBuyerDashboard(userData);
    }

    // Configurar logout
    document.getElementById('logout-btn')?.addEventListener('click', logout);
});

// ===========================
// DASHBOARD - CARGAR DATOS USER
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    // Obtener datos del usuario desde localStorage
    const userData = JSON.parse(localStorage.getItem('wudhi_user'));
    const storeData = JSON.parse(localStorage.getItem('wudhi_store'));
    const productsData = JSON.parse(localStorage.getItem('wudhi_products'));

    // Si no hay usuario, redirigir a login
    if (!userData) {
        alert('Debes iniciar sesión primero');
        window.location.href = 'index.html';
        return;
    }

    // Cargar datos en el header
    loadHeader(userData);

    // Mostrar contenido según el rol
    if (userData.role === 'vendedor') {
        loadVendorDashboard(userData, storeData, productsData);
    } else {
        loadBuyerDashboard(userData);
    }

    // Configurar logout
    document.getElementById('logout-btn')?.addEventListener('click', logout);
});

// Cargar header con datos del usuario
const loadHeader = (userData) => {
    document.getElementById('user-name').textContent = userData.name;
    document.getElementById('user-role').textContent = userData.role === 'vendedor' ? 'Vendedor' : 'Comprador';

    // Mostrar/ocultar search bar según el rol
    const searchContainer = document.getElementById('search-container');
    if (searchContainer) {
        searchContainer.style.display = userData.role === 'comprador' ? 'block' : 'none';
    }
};

// DASHBOARD VENDEDOR
const loadVendorDashboard = (userData, storeData, productsData) => {
    // Mostrar sección de vendedor
    document.getElementById('vendor-section').style.display = 'block';
    document.getElementById('buyer-section').style.display = 'none';

    // Actualizar título de bienvenida
    document.getElementById('welcome-title').textContent = `¡Bienvenido a tu tienda, ${userData.name}!`;
    document.getElementById('welcome-subtitle').textContent = 'Gestiona tus productos y ve tus ventas en tiempo real';

    // Cargar información de la tienda
    if (storeData) {
        document.getElementById('store-name').textContent = storeData.storeName;
        document.getElementById('store-category').textContent = `Categoría: ${storeData.category}`;
    }

    // Cargar descripción de la tienda (si existe en localStorage)
    const storeDescription = localStorage.getItem('wudhi_store_description');
    if (storeDescription) {
        document.getElementById('store-description').textContent = storeDescription;
    }

    // Actualizar estadísticas
    document.getElementById('product-count').textContent = productsData ? productsData.length : 0;
    document.getElementById('order-count').textContent = userData.stats.orders;
    document.getElementById('rating-value').textContent = `${userData.stats.rating.toFixed(1)} ⭐`;

    // Cargar productos
    if (productsData && productsData.length > 0) {
        renderVendorProducts(productsData);
    } else {
        renderVendorProducts([]);
    }

    // Configurar botón para agregar más productos
    document.getElementById('add-more-products')?.addEventListener('click', () => {
        showNotification('Funcionalidad de agregar producto próximamente', 'info');
    });
};

// Renderizar productos del vendedor
const renderVendorProducts = (productsData) => {
    const productsContainer = document.getElementById('vendor-products-list');

    if (productsData.length === 0) {
        productsContainer.innerHTML = `
            <div class="empty-products">
                <div class="empty-icon">📦</div>
                <h3>Aún no tienes productos</h3>
                <p>¡Crea tu primer producto para comenzar a vender!</p>
                <button class="btn btn-primary" id="add-first-product">
                    <i class="fas fa-plus"></i> Agregar Primer Producto
                </button>
            </div>
        `;

        // Event listener para el botón de agregar primer producto
        document.getElementById('add-first-product')?.addEventListener('click', () => {
            // Aquí podríamos abrir el modal de agregar producto o redirigir
            alert('Funcionalidad de agregar producto próximamente');
        });

        return;
    }

    productsContainer.innerHTML = productsData.map(product => {
        // Información específica por categoría
        const categorySpecificInfo = getCategorySpecificInfo(product);

        return `
            <div class="product-card-advanced" data-product-id="${product.id}">
                <div class="product-card-header">
                    <div class="product-image-container">
                        <div class="product-image" style="background-image: url('${product.image}'); background-size: cover; background-position: center;">
                            ${product.featured ? '<div class="featured-badge"><i class="fas fa-star"></i> Destacado</div>' : ''}
                            <div class="product-category-badge">${getCategoryDisplayName(product.category)}</div>
                        </div>
                        <div class="product-quick-actions">
                            <button class="quick-action-btn" onclick="toggleProductFeatured(${product.id})" title="Destacar producto">
                                <i class="fas fa-star"></i>
                            </button>
                            <button class="quick-action-btn" onclick="editProduct(${product.id})" title="Editar producto">
                                <i class="fas fa-edit"></i>
                            </button>
                            <button class="quick-action-btn delete" onclick="deleteProduct(${product.id})" title="Eliminar producto">
                                <i class="fas fa-trash"></i>
                            </button>
                        </div>
                    </div>
                </div>

                <div class="product-card-body">
                    <div class="product-title-section">
                        <h3 class="product-title">${product.name}</h3>
                        <div class="product-price">$${product.price.toLocaleString('es-CO')}</div>
                    </div>

                    <p class="product-description">${product.description.substring(0, 120)}${product.description.length > 120 ? '...' : ''}</p>

                    <div class="product-details">
                        <div class="detail-item">
                            <i class="fas fa-tag"></i>
                            <span>${getProductTypeDisplay(product.type)}</span>
                        </div>
                        <div class="detail-item">
                            <i class="fas fa-boxes"></i>
                            <span>Stock: ${product.stock}</span>
                        </div>
                        ${categorySpecificInfo ? `<div class="detail-item category-specific">${categorySpecificInfo}</div>` : ''}
                    </div>

                    <div class="product-card-footer">
                        <div class="product-stats">
                            <span class="stat-item">
                                <i class="fas fa-eye"></i> ${product.views || 0}
                            </span>
                            <span class="stat-item">
                                <i class="fas fa-shopping-cart"></i> ${product.sales || 0}
                            </span>
                            <span class="stat-item">
                                <i class="fas fa-heart"></i> ${product.likes || 0}
                            </span>
                        </div>
                        <div class="product-status">
                            <span class="status-badge ${product.status === 'active' ? 'active' : 'inactive'}">
                                ${product.status === 'active' ? 'Activo' : 'Inactivo'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    // Agregar event listeners después de renderizar
    attachProductCardListeners();
};

// DASHBOARD COMPRADOR
const loadBuyerDashboard = (userData) => {
    // Mostrar sección de comprador
    document.getElementById('vendor-section').style.display = 'none';
    document.getElementById('buyer-section').style.display = 'block';

    // Mostrar search bar para compradores
    document.getElementById('search-container').style.display = 'block';

    // Actualizar título de bienvenida
    document.getElementById('welcome-title').textContent = `¡Bienvenido, ${userData.name}!`;
    document.getElementById('welcome-subtitle').textContent = '¿Qué deseas hacer hoy en Wudhi?';

    // Configurar botón para convertirse en vendedor
    document.getElementById('become-vendor')?.addEventListener('click', () => {
        alert('Esta funcionalidad para convertirse en vendedor se implementará pronto.');
    });

    // Cargar datos del perfil
    loadBuyerProfile(userData);

    // Configurar búsqueda
    setupSearch();

    // Cargar catálogo de productos de otros vendedores
    loadCatalog();
};

// Cargar catálogo para compradores
const loadCatalog = () => {
    const catalogData = JSON.parse(localStorage.getItem('wudhi_catalog')) || [];
    const storesData = JSON.parse(localStorage.getItem('wudhi_all_stores')) || [];

    if (catalogData.length === 0) {
        // Si no hay productos, mostrar mensaje
        document.getElementById('activity-list').innerHTML = `
            <div class="activity-item">
                <div class="activity-icon">🆕</div>
                <div class="activity-content">
                    <p><strong>Bienvenido a Wudhi</strong></p>
                    <p style="font-size: 0.9rem; color: #999;">Aún no hay productos disponibles. Vuelve pronto</p>
                    <span class="activity-time">Hoy</span>
                </div>
            </div>
        `;
        return;
    }

    // Crear vista de catálogo por tiendas
    let catalogHTML = '<div class="catalog-stores">';
    
    storesData.forEach(store => {
        // Obtener productos de esta tienda
        const storeProducts = catalogData.filter(p => p.storeId === store.id).slice(0, 4);
        
        if (storeProducts.length > 0) {
            catalogHTML += `
                <div class="store-display-card">
                    <div class="store-display-header">
                        <h4>${store.storeName}</h4>
                        <span class="store-category">${store.category}</span>
                    </div>
                    <p class="store-display-desc">${store.description || 'Tienda en Wudhi'}</p>
                    <div class="store-display-seller">Por: ${store.sellerName}</div>
                    <div class="store-products-mini">
                        ${storeProducts.map(product => `
                            <div class="product-mini">
                                <div class="product-mini-image" style="background-image: url('${product.image}'); background-size: cover; background-position: center;"></div>
                                <div class="product-mini-name">${product.name}</div>
                                <div class="product-mini-price">$${product.price.toLocaleString()}</div>
                            </div>
                        `).join('')}
                    </div>
                    <button class="btn-view-store" onclick="console.log('Ver tienda ${store.id}')">Ver Tienda Completa</button>
                </div>
            `;
        }
    });

    catalogHTML += '</div>';

    // Reemplazar contenido de actividad por catálogo
    const activityList = document.getElementById('activity-list');
    activityList.innerHTML = '';
    activityList.parentElement.innerHTML = `<div class="catalog-section">${catalogHTML}</div>`;
};

// Logout
const logout = () => {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        // Limpiar localStorage (opcional - comentar si se desea mantener sesión)
        // localStorage.removeItem('wudhi_user');
        // localStorage.removeItem('wudhi_store');
        // localStorage.removeItem('wudhi_products');
        window.location.href = 'index.html';
    }
};
        notification.style.background = '#ef4444';
    } else if (type === 'warning') {
        notification.style.background = '#f59e0b';
    }

    // Agregar animación CSS
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideInRight {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);

    // Agregar al DOM
    document.body.appendChild(notification);

    // Remover después de 3 segundos
    setTimeout(() => {
        notification.style.animation = 'slideOutRight 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);

    // Agregar animación de salida
    style.textContent += `
        @keyframes slideOutRight {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `;
};

const formatCurrency = (amount) => {
    return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'COP',
        minimumFractionDigits: 0
    }).format(amount);
};

const updateUserStats = () => {
    // Actualizar estadísticas en el DOM
    const statCards = document.querySelectorAll('.stat-card');
    statCards[0].querySelector('.stat-number').textContent = userState.stats.orders;
    statCards[1].querySelector('.stat-number').textContent = formatCurrency(userState.stats.totalSpent);
    statCards[2].querySelector('.stat-number').textContent = userState.stats.rating;
    statCards[3].querySelector('.stat-number').textContent = userState.stats.productsSelling;
};

// Funciones auxiliares para las tarjetas avanzadas
const getCategorySpecificInfo = (product) => {
    switch (product.category) {
        case 'alimentos':
            if (product.foodType) {
                return `<i class="fas fa-utensils"></i> ${product.foodType}${product.preparationTime ? ` • ${product.preparationTime}` : ''}`;
            }
            break;
        case 'servicios-academicos':
            if (product.serviceType) {
                return `<i class="fas fa-graduation-cap"></i> ${product.serviceType}${product.experience ? ` • ${product.experience}` : ''}`;
            }
            break;
        case 'productos-varios':
            if (product.condition) {
                return `<i class="fas fa-box"></i> ${product.condition}${product.brand ? ` • ${product.brand}` : ''}`;
            }
            break;
        case 'venta-independiente':
            if (product.customCategory) {
                return `<i class="fas fa-tags"></i> ${product.customCategory}${product.deliveryType ? ` • ${product.deliveryType}` : ''}`;
            }
            break;
    }
    return null;
};

const getCategoryDisplayName = (category) => {
    const names = {
        'alimentos': '🍽️ Alimentos',
        'servicios-academicos': '📚 Servicios Académicos',
        'productos-varios': '📦 Productos Varios',
        'venta-independiente': '🎨 Venta Independiente'
    };
    return names[category] || category;
};

const getProductTypeDisplay = (type) => {
    const types = {
        'productos': 'Producto Físico',
        'servicios': 'Servicio',
        'digital': 'Producto Digital'
    };
    return types[type] || type;
};

const attachProductCardListeners = () => {
    // Los event listeners ya están en los botones con onclick
    // Esta función puede usarse para agregar listeners adicionales si es necesario
};

// Funciones para manejar productos
const toggleProductFeatured = (productId) => {
    const productsData = JSON.parse(localStorage.getItem('wudhi_products')) || [];
    const productIndex = productsData.findIndex(p => p.id === productId);

    if (productIndex !== -1) {
        productsData[productIndex].featured = !productsData[productIndex].featured;
        localStorage.setItem('wudhi_products', JSON.stringify(productsData));

        // Actualizar catálogo global
        updateGlobalCatalog(productsData[productIndex]);

        // Re-renderizar productos
        renderVendorProducts(productsData);

        // Mostrar mensaje
        const isFeatured = productsData[productIndex].featured;
        showNotification(`Producto ${isFeatured ? 'destacado' : 'removido de destacados'}`, isFeatured ? 'success' : 'info');
    }
};

const editProduct = (productId) => {
    // Por ahora, mostrar un mensaje
    showNotification('Funcionalidad de edición próximamente', 'info');

    // TODO: Implementar modal de edición de producto
    // const product = productsData.find(p => p.id === productId);
    // if (product) {
    //     // Abrir modal con datos del producto
    //     openEditProductModal(product);
    // }
};

const deleteProduct = (productId) => {
    if (confirm('¿Estás seguro de que quieres eliminar este producto? Esta acción no se puede deshacer.')) {
        const productsData = JSON.parse(localStorage.getItem('wudhi_products')) || [];
        const filteredProducts = productsData.filter(p => p.id !== productId);

        localStorage.setItem('wudhi_products', JSON.stringify(filteredProducts));

        // Actualizar catálogo global
        const globalCatalog = JSON.parse(localStorage.getItem('wudhi_catalog')) || [];
        const updatedCatalog = globalCatalog.filter(p => p.id !== productId);
        localStorage.setItem('wudhi_catalog', JSON.stringify(updatedCatalog));

        // Re-renderizar productos
        renderVendorProducts(filteredProducts);

        // Actualizar estadísticas del usuario
        const userData = JSON.parse(localStorage.getItem('wudhi_user'));
        if (userData) {
            userData.stats.productsSelling = filteredProducts.length;
            localStorage.setItem('wudhi_user', JSON.stringify(userData));
        }

        showNotification('Producto eliminado exitosamente', 'success');
    }
};

const updateGlobalCatalog = (updatedProduct) => {
    const globalCatalog = JSON.parse(localStorage.getItem('wudhi_catalog')) || [];
    const productIndex = globalCatalog.findIndex(p => p.id === updatedProduct.id);

    if (productIndex !== -1) {
        globalCatalog[productIndex] = updatedProduct;
        localStorage.setItem('wudhi_catalog', JSON.stringify(globalCatalog));
    }
};

const showNotification = (message, type = 'info') => {
    // Crear notificación temporal
    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <i class="fas ${type === 'success' ? 'fa-check-circle' : type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'}"></i>
        <span>${message}</span>
    `;

    // Agregar al DOM
    document.body.appendChild(notification);

    // Mostrar con animación
    setTimeout(() => notification.classList.add('show'), 100);

    // Ocultar después de 3 segundos
    setTimeout(() => {
        notification.classList.remove('show');
        setTimeout(() => document.body.removeChild(notification), 300);
    }, 3000);
};

// Cargar perfil del comprador
const loadBuyerProfile = (userData) => {
    document.getElementById('buyer-name').value = userData.name || '';
    document.getElementById('buyer-email').value = userData.email || '';
    document.getElementById('buyer-phone').value = userData.phone || '';
    document.getElementById('buyer-university').value = userData.university || '';
    document.getElementById('buyer-student-id').value = userData.studentId || '';
    document.getElementById('buyer-address').value = userData.address || '';

    // Configurar guardar perfil
    document.getElementById('save-profile-btn')?.addEventListener('click', () => saveBuyerProfile(userData));
};

// Guardar perfil del comprador
const saveBuyerProfile = (userData) => {
    const updatedData = {
        ...userData,
        phone: document.getElementById('buyer-phone').value,
        university: document.getElementById('buyer-university').value,
        studentId: document.getElementById('buyer-student-id').value,
        address: document.getElementById('buyer-address').value
    };

    localStorage.setItem('wudhi_user', JSON.stringify(updatedData));
    alert('Perfil actualizado exitosamente!');

    // Recargar header si cambió el nombre
    loadHeader(updatedData);
};

// Configurar búsqueda
const setupSearch = () => {
    const searchInput = document.getElementById('search-input');
    const searchBtn = document.getElementById('search-btn');
    const categoryFilter = document.getElementById('category-filter');
    const priceFilter = document.getElementById('price-filter');
    const searchFilters = document.getElementById('search-filters');

    // Mostrar filtros cuando hay texto en búsqueda
    searchInput?.addEventListener('input', (e) => {
        if (e.target.value.length > 0) {
            searchFilters.style.display = 'flex';
        } else {
            searchFilters.style.display = 'none';
        }
    });

    // Función de búsqueda
    const performSearch = () => {
        const query = searchInput.value.toLowerCase().trim();
        const category = categoryFilter.value;
        const priceRange = priceFilter.value;

        if (!query && !category && !priceRange) {
            loadCatalog(); // Mostrar todo si no hay filtros
            return;
        }

        const catalogData = JSON.parse(localStorage.getItem('wudhi_catalog')) || [];
        const storesData = JSON.parse(localStorage.getItem('wudhi_all_stores')) || [];

        let filteredProducts = catalogData.filter(product => {
            const matchesQuery = !query ||
                product.name.toLowerCase().includes(query) ||
                product.description.toLowerCase().includes(query);

            const matchesCategory = !category || product.category === category;

            let matchesPrice = true;
            if (priceRange) {
                const price = product.price;
                switch (priceRange) {
                    case '0-50000':
                        matchesPrice = price <= 50000;
                        break;
                    case '50000-150000':
                        matchesPrice = price > 50000 && price <= 150000;
                        break;
                    case '150000+':
                        matchesPrice = price > 150000;
                        break;
                }
            }

            return matchesQuery && matchesCategory && matchesPrice;
        });

        // Mostrar resultados filtrados
        renderSearchResults(filteredProducts, storesData);
    };

    searchBtn?.addEventListener('click', performSearch);
    searchInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') performSearch();
    });

    categoryFilter?.addEventListener('change', performSearch);
    priceFilter?.addEventListener('change', performSearch);
};

// Renderizar resultados de búsqueda
const renderSearchResults = (products, stores) => {
    const activityList = document.getElementById('activity-list');

    if (products.length === 0) {
        activityList.innerHTML = `
            <div class="activity-item">
                <div class="activity-icon">🔍</div>
                <div class="activity-content">
                    <p><strong>No se encontraron productos</strong></p>
                    <p style="font-size: 0.9rem; color: #999;">Intenta con otros términos de búsqueda</p>
                </div>
            </div>
        `;
        return;
    }

    // Crear vista de resultados
    let resultsHTML = `<div class="search-results-count">Encontrados ${products.length} producto(s)</div>`;

    // Agrupar por tienda
    const productsByStore = {};
    products.forEach(product => {
        if (!productsByStore[product.storeId]) {
            productsByStore[product.storeId] = [];
        }
        productsByStore[product.storeId].push(product);
    });

    Object.keys(productsByStore).forEach(storeId => {
        const store = stores.find(s => s.id === parseInt(storeId));
        const storeProducts = productsByStore[storeId];

        if (store) {
            resultsHTML += `
                <div class="store-display-card">
                    <div class="store-display-header">
                        <h4>${store.storeName}</h4>
                        <span class="store-category">${store.category}</span>
                    </div>
                    <p class="store-display-desc">${store.description || 'Tienda en Wudhi'}</p>
                    <div class="store-display-seller">Por: ${store.sellerName}</div>
                    <div class="store-products-mini">
                        ${storeProducts.map(product => `
                            <div class="product-mini">
                                <div class="product-mini-image" style="background-image: url('${product.image}'); background-size: cover; background-position: center;"></div>
                                <div class="product-mini-name">${product.name}</div>
                                <div class="product-mini-price">$${product.price.toLocaleString()}</div>
                            </div>
                        `).join('')}
                    </div>
                </div>
            `;
        }
    });

    activityList.innerHTML = resultsHTML;
};

// ===========================
// NAVEGACIÓN
// ===========================

const handleNavigation = (targetPage) => {
    // Remover clase active de todos los links
    navLinks.forEach(link => link.classList.remove('active'));

    // Agregar clase active al link clickeado
    event.target.classList.add('active');

    // Simular navegación (en una app real, esto sería routing)
    console.log(`Navegando a: ${targetPage}`);

    switch(targetPage) {
        case 'Inicio':
            showNotification('Ya estás en el inicio', 'info');
            break;
        case 'Productos':
            showNotification('Redirigiendo al catálogo de productos...', 'info');
            // En una app real: window.location.href = '/productos';
            break;
        case 'Mis Órdenes':
            showNotification('Redirigiendo a tus órdenes...', 'info');
            // En una app real: window.location.href = '/ordenes';
            break;
        case 'Perfil':
            showNotification('Redirigiendo a tu perfil...', 'info');
            // En una app real: window.location.href = '/perfil';
            break;
    }
};

// ===========================
// ACCIONES RÁPIDAS
// ===========================

const handleQuickAction = (action) => {
    console.log(`Acción rápida: ${action}`);

    switch(action) {
        case 'Ver Catálogo':
            showNotification('Abriendo catálogo de productos...', 'info');
            // Simular navegación al catálogo
            setTimeout(() => {
                showNotification('Catálogo cargado exitosamente', 'success');
            }, 1000);
            break;

        case 'Crear Producto':
            if (userState.role === 'vendedor') {
                showNotification('Redirigiendo al formulario de producto...', 'info');
            } else {
                showNotification('Necesitas ser vendedor para crear productos', 'warning');
            }
            break;

        case 'Ver Órdenes':
            showNotification('Cargando tus órdenes...', 'info');
            setTimeout(() => {
                showNotification(`Tienes ${userState.stats.orders} órdenes`, 'success');
            }, 800);
            break;

        case 'Mi Perfil':
            showNotification('Abriendo configuración de perfil...', 'info');
            break;
    }
};

// ===========================
// CARRITO DE COMPRAS
// ===========================

const handleAddToCart = (productName) => {
    console.log(`Agregando al carrito: ${productName}`);

    // Simular agregar al carrito
    showNotification(`"${productName}" agregado al carrito`, 'success');

    // En una app real, esto actualizaría el estado del carrito
    // y posiblemente mostraría un contador en el header
};

// ===========================
// LOGOUT
// ===========================

const handleLogout = () => {
    if (confirm('¿Estás seguro de que quieres cerrar sesión?')) {
        showNotification('Cerrando sesión...', 'info');

        // Simular logout
        setTimeout(() => {
            showNotification('Sesión cerrada exitosamente', 'success');

            // En una app real, esto limpiaría tokens y redirigiría al login
            // window.location.href = '/login';
            console.log('Usuario cerró sesión');
        }, 1000);
    }
};

// ===========================
// EVENT LISTENERS
// ===========================

// Navegación
navLinks.forEach(link => {
    link.addEventListener('click', (e) => {
        e.preventDefault();
        handleNavigation(e.target.textContent);
    });
});

// Acciones rápidas
actionButtons.forEach(button => {
    button.addEventListener('click', () => {
        handleQuickAction(button.textContent);
    });
});

// Agregar al carrito
addToCartButtons.forEach(button => {
    button.addEventListener('click', () => {
        const productCard = button.closest('.product-card');
        const productName = productCard.querySelector('h4').textContent;
        handleAddToCart(productName);
    });
});

// Logout
logoutBtn.addEventListener('click', handleLogout);

// ===========================
// INICIALIZACIÓN
// ===========================

document.addEventListener('DOMContentLoaded', () => {
    console.log('Dashboard de Wudhi inicializado');

    // Actualizar estadísticas del usuario
    updateUserStats();

    // Mostrar mensaje de bienvenida
    setTimeout(() => {
        showNotification(`¡Bienvenido de vuelta, ${userState.name}!`, 'success');
    }, 500);

    // Simular carga de datos en tiempo real
    setTimeout(() => {
        console.log('Datos del dashboard cargados:', userState);
    }, 1000);
});

// ===========================
// FUNCIONES PARA INTEGRACIÓN FUTURA
// ===========================

// Función para actualizar el estado del usuario (desde API)
const updateUserState = (newState) => {
    Object.assign(userState, newState);
    updateUserStats();
    console.log('Estado del usuario actualizado:', userState);
};

// Función para agregar actividad reciente
const addRecentActivity = (activity) => {
    userState.recentActivity.unshift(activity);
    if (userState.recentActivity.length > 5) {
        userState.recentActivity.pop();
    }

    // En una app real, esto actualizaría el DOM
    console.log('Nueva actividad agregada:', activity);
};

// Función para cambiar rol del usuario
const changeUserRole = (newRole) => {
    if (newRole === 'vendedor' || newRole === 'comprador') {
        userState.role = newRole;
        document.querySelector('.user-role').textContent = newRole.charAt(0).toUpperCase() + newRole.slice(1);
        showNotification(`Rol cambiado a: ${newRole}`, 'success');
        console.log(`Rol del usuario cambiado a: ${newRole}`);
    }
};

// Exponer funciones globalmente para debugging/consola
window.wudhiDashboard = {
    updateUserState,
    addRecentActivity,
    changeUserRole,
    showNotification
};
