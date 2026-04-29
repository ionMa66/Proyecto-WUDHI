/**
 * ===========================================
 * WUDHI FLOW MAP
 * ===========================================
 * Mapa completo de flujo, rutas y lógica
 * para ambos roles (Comprador & Vendedor)
 */

const WUDHI_FLOWS = {
    // ===========================
    // VENDEDOR - FLUJO COMPLETO
    // ===========================
    VENDOR: {
        name: 'Vendedor',
        icon: 'fa-store',
        initialPage: 'dashboard.html',

        pages: {
            dashboard: {
                path: 'pages/dashboard.html',
                title: 'Panel de Control',
                icon: 'fa-chart-line',
                components: [
                    'stats-box',           // Estadísticas rápidas (productos, órdenes, ingresos)
                    'recent-orders',       // Últimas órdenes
                    'quick-actions',       // Acciones rápidas (nuevo producto, editar tienda)
                    'top-products'         // Productos más vendidos
                ],
                breadcrumb: ['Home']
            },

            'products-manager': {
                path: 'pages/products.html',
                title: 'Gestión de Productos',
                icon: 'fa-box',
                components: [
                    'product-list',        // Lista de productos con acciones
                    'add-product-btn',     // Botón para agregar
                    'bulk-actions',        // Acciones múltiples
                    'filters'              // Filtrar por categoría, estado
                ],
                breadcrumb: ['Home', 'Productos'],
                data: 'wudhi_products'
            },

            'store-settings': {
                path: 'pages/store-settings.html',
                title: 'Configuración de Tienda',
                icon: 'fa-cog',
                components: [
                    'store-info-form',     // Nombre, descripción, logo
                    'shipping-settings',   // Configurar envíos
                    'payment-methods',     // Métodos de pago
                    'store-policies'       // Políticas y horarios
                ],
                breadcrumb: ['Home', 'Tienda', 'Configuración'],
                data: 'wudhi_store'
            },

            orders: {
                path: 'pages/orders.html',
                title: 'Órdenes',
                icon: 'fa-box-open',
                components: [
                    'order-filters',       // Por estado, fecha, cliente
                    'order-list',          // Lista de órdenes
                    'order-detail-modal'   // Modal con detalles
                ],
                breadcrumb: ['Home', 'Órdenes'],
                data: 'wudhi_vendor_orders_*'
            },

            analytics: {
                path: 'pages/analytics.html',
                title: 'Analytics',
                icon: 'fa-chart-bar',
                components: [
                    'revenue-chart',       // Gráfico de ingresos
                    'sales-chart',         // Gráfico de ventas
                    'traffic-chart',       // Gráfico de visitas
                    'top-buyers'           // Top compradores
                ],
                breadcrumb: ['Home', 'Analytics']
            },

            profile: {
                path: 'pages/profile.html',
                title: 'Perfil',
                icon: 'fa-user',
                components: [
                    'profile-form',        // Datos personales
                    'account-security',    // Seguridad
                    'payment-accounts'     // Cuentas de pago
                ],
                breadcrumb: ['Home', 'Perfil']
            }
        },

        actions: {
            'create-product': {
                label: 'Nuevo Producto',
                icon: 'fa-plus',
                modal: 'add-product-modal',
                permissions: ['vendedor']
            },
            'edit-store': {
                label: 'Editar Tienda',
                icon: 'fa-edit',
                page: 'store-settings',
                permissions: ['vendedor']
            },
            'view-analytics': {
                label: 'Ver Analytics',
                icon: 'fa-chart-line',
                page: 'analytics',
                permissions: ['vendedor']
            }
        }
    },

    // ===========================
    // COMPRADOR - FLUJO COMPLETO
    // ===========================
    BUYER: {
        name: 'Comprador',
        icon: 'fa-shopping-bag',
        initialPage: 'dashboard.html',

        pages: {
            dashboard: {
                path: 'pages/dashboard.html',
                title: 'Inicio',
                icon: 'fa-home',
                components: [
                    'welcome-banner',      // Banner de bienvenida
                    'recommendations',     // Productos recomendados
                    'trending',            // Tendencias
                    'recent-stores'        // Tiendas vistas recientemente
                ],
                breadcrumb: ['Home']
            },

            catalog: {
                path: 'pages/catalog.html',
                title: 'Explorar',
                icon: 'fa-search',
                components: [
                    'search-bar',          // Búsqueda
                    'category-filters',    // Filtros por categoría
                    'price-filter',        // Filtro de precio
                    'sort-options',        // Ordenamiento
                    'products-grid',       // Grilla de productos
                    'pagination'           // Paginación
                ],
                breadcrumb: ['Home', 'Explorar']
            },

            'store-detail': {
                path: 'pages/store-detail.html',
                title: 'Tienda',
                icon: 'fa-store',
                components: [
                    'store-header',        // Info tienda (logo, nombre, rating)
                    'store-categories',    // Categorías de la tienda
                    'products-grid',       // Productos de esa tienda
                    'store-reviews'        // Reviews de la tienda
                ],
                breadcrumb: ['Home', 'Explorar', 'Tienda'],
                params: ['storeId']
            },

            cart: {
                path: 'pages/cart.html',
                title: 'Carrito',
                icon: 'fa-shopping-cart',
                components: [
                    'cart-items',          // Productos en carrito
                    'cart-summary',        // Resumen (subtotal, impuestos, total)
                    'checkout-btn',        // Botón de checkout
                    'continue-shopping'    // Continuar comprando
                ],
                breadcrumb: ['Home', 'Carrito']
            },

            checkout: {
                path: 'pages/checkout.html',
                title: 'Checkout',
                icon: 'fa-credit-card',
                components: [
                    'shipping-address',    // Dirección de envío
                    'payment-method',      // Método de pago
                    'order-review',        // Revisión de compra
                    'confirm-btn'          // Confirmar compra
                ],
                breadcrumb: ['Home', 'Carrito', 'Checkout'],
                redirectIf: {
                    emptyCart: 'cart.html',
                    notLoggedIn: 'index.html'
                }
            },

            orders: {
                path: 'pages/orders.html',
                title: 'Mis Compras',
                icon: 'fa-box',
                components: [
                    'order-filters',       // Por estado, fecha, tienda
                    'order-cards',         // Tarjetas de órdenes
                    'order-detail-modal'   // Modal con detalles
                ],
                breadcrumb: ['Home', 'Mis Compras']
            },

            favorites: {
                path: 'pages/favorites.html',
                title: 'Favoritos',
                icon: 'fa-heart',
                components: [
                    'favorites-grid',      // Grilla de favoritos
                    'empty-state'          // Mensaje si no hay favoritos
                ],
                breadcrumb: ['Home', 'Favoritos']
            },

            profile: {
                path: 'pages/profile.html',
                title: 'Perfil',
                icon: 'fa-user',
                components: [
                    'profile-form',        // Datos personales
                    'address-book',        // Direcciones guardadas
                    'payment-methods',     // Métodos de pago
                    'account-security'     // Seguridad
                ],
                breadcrumb: ['Home', 'Perfil']
            }
        },

        actions: {
            'add-to-cart': {
                label: 'Agregar al Carrito',
                icon: 'fa-shopping-cart',
                handler: 'WudhiCore.addToCart',
                permissions: ['comprador']
            },
            'add-to-favorites': {
                label: 'Agregar a Favoritos',
                icon: 'fa-heart',
                handler: 'WudhiCore.addToFavorites',
                permissions: ['comprador']
            },
            'search': {
                label: 'Buscar',
                icon: 'fa-search',
                page: 'catalog',
                permissions: ['comprador']
            }
        }
    },

    // ===========================
    // FLUJOS UNIVERSALES
    // ===========================
    COMMON_FLOWS: {
        authentication: {
            'register': {
                path: 'pages/index.html',
                step: 'register-tab',
                title: 'Crear Cuenta'
            },
            'login': {
                path: 'pages/index.html',
                step: 'login-tab',
                title: 'Iniciar Sesión'
            },
            'logout': {
                action: 'WudhiCore.logout'
            }
        },

        vendor_onboarding: {
            'category_selection': {
                step: 1,
                title: 'Selecciona categoría',
                modal: '#seller-onboarding-modal'
            },
            'add_products': {
                step: 2,
                title: 'Agrega productos',
                modal: '#add-product-modal'
            },
            'store_preview': {
                step: 3,
                title: 'Previsualizacion',
                modal: '#seller-onboarding-modal'
            },
            'complete': {
                step: 4,
                action: 'completeOnboarding',
                redirect: 'dashboard.html'
            }
        }
    },

    // ===========================
    // LOCALSTORAGE SCHEMA
    // ===========================
    DATA_STRUCTURE: {
        'wudhi_user': {
            id: 'unique-id',
            email: 'user@email.com',
            name: 'Usuario',
            role: 'comprador|vendedor',
            createdAt: 'timestamp',
            avatar: 'base64-image-url'
        },

        'wudhi_store': {
            id: 'store-id',
            storeName: 'Nombre Tienda',
            sellerId: 'vendedor-id',
            sellerName: 'Nombre Vendedor',
            sellerEmail: 'email',
            category: 'Electrónica',
            description: 'Descripción',
            logo: 'base64-image-url',
            rating: 4.5,
            createdAt: 'timestamp'
        },

        'wudhi_products': [
            {
                id: 'product-id',
                storeId: 'store-id',
                sellerId: 'vendor-id',
                name: 'Producto',
                description: 'Descripción',
                price: 50000,
                category: 'Electrónica',
                image: 'base64-image-url',
                featured: true,
                stock: 10,
                rating: 4.5,
                createdAt: 'timestamp',
                updatedAt: 'timestamp'
            }
        ],

        'wudhi_catalog': 'Array of all products from all vendors',
        'wudhi_all_stores': 'Array of all vendor stores',
        'wudhi_cart': 'Array of items in cart',
        'wudhi_favorites': 'Array of product IDs marked as favorite',
        'wudhi_buyer_orders_*': 'Array of orders placed by buyer',
        'wudhi_vendor_orders_*': 'Array of orders received by vendor'
    },

    // ===========================
    // CATEGORÍAS DISPONIBLES
    // ===========================
    CATEGORIES: [
        { id: 'electronica', label: 'Electrónica', icon: 'fa-microchip', color: '#3b82f6' },
        { id: 'moda', label: 'Moda', icon: 'fa-shirt', color: '#ec4899' },
        { id: 'hogar', label: 'Hogar', icon: 'fa-home', color: '#f59e0b' },
        { id: 'alimentos', label: 'Alimentos', icon: 'fa-apple-alt', color: '#10b981' },
        { id: 'servicios', label: 'Servicios', icon: 'fa-concierge-bell', color: '#8b5cf6' },
        { id: 'deportes', label: 'Deportes', icon: 'fa-dumbbell', color: '#ef4444' }
    ],

    // ===========================
    // ATAJOS DE NAVEGACIÓN
    // ===========================
    SHORTCUTS: {
        vendor: [
            { key: 'D', action: 'navigate dashboard', icon: 'fa-chart-line' },
            { key: 'P', action: 'navigate products', icon: 'fa-box' },
            { key: 'O', action: 'navigate orders', icon: 'fa-box-open' },
            { key: 'M', action: 'new product modal', icon: 'fa-plus' }
        ],
        buyer: [
            { key: 'H', action: 'navigate home', icon: 'fa-home' },
            { key: 'X', action: 'navigate catalog', icon: 'fa-search' },
            { key: 'C', action: 'navigate cart', icon: 'fa-shopping-cart' },
            { key: 'M', action: 'toggle menu', icon: 'fa-bars' }
        ]
    }
};

// Exportar para uso global
if (typeof module !== 'undefined' && module.exports) {
    module.exports = WUDHI_FLOWS;
}
