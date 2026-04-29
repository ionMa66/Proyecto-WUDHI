# 🎯 WUDHI - ARQUITECTURA CENTRALIZADA

## 📊 Sistema Centralizado Creado

### 1️⃣ **wudhi-core.js** (MÓDULO CENTRAL)
**Responsabilidad**: Gestionar TODA la lógica global del sistema  
**Principales funciones**:

```javascript
// ESTADO GLOBAL
WudhiCore.state {
    currentUser,          // Usuario actual
    currentStore,         // Tienda del vendedor
    currentCart,          // Carrito de compras
    searchFilters,        // Filtros activos
    browsing             // Modo de visualización
}

// SESSION
WudhiCore.loadUserSession()      // Cargar del localStorage
WudhiCore.saveUserSession()      // Guardar a localStorage
WudhiCore.logout()               // Cerrar sesión

// CATÁLOGO & BÚSQUEDA
WudhiCore.getFilteredCatalog()   // Con filtros aplicados
WudhiCore.searchCatalog(q, cat)  // Buscar
WudhiCore.getPaginatedCatalog()  // Con paginación
WudhiCore.getStoresByCategory()  // Filtrar tiendas
WudhiCore.getStoreProducts()     // Productos de tienda

// CARRITO
WudhiCore.addToCart()            // Agregar producto
WudhiCore.removeFromCart()       // Eliminar producto
WudhiCore.updateCartQuantity()   // Cambiar cantidad
WudhiCore.getCartTotal()         // Calcular total

// ÓRDENES
WudhiCore.createOrder()          // Crear orden
WudhiCore.getBuyerOrders()       // Órdenes del comprador
WudhiCore.getVendorOrders()      // Órdenes del vendedor

// FAVORITOS
WudhiCore.addToFavorites()       // Agregar favorito
WudhiCore.getFavorites()         // Obtener favoritos

// UTILIDADES
WudhiCore.notifyUser()           // Mostrar notificación
WudhiCore.formatCurrency()       // Formatear dinero
WudhiCore.formatDate()           // Formatear fecha
```

---

### 2️⃣ **wudhi-flows.js** (MAPEO COMPLETO)
**Responsabilidad**: Documentar TODAS las páginas, flujos y categorías  
**Contiene**:

```
VENDOR FLOW:
  ├── dashboard      (Panel de control)
  ├── products-manager (Mis productos)
  ├── store-settings (Configuración tienda)
  ├── orders        (Órdenes recibidas)
  ├── analytics     (Analytics)
  └── profile       (Mi perfil)

BUYER FLOW:
  ├── dashboard     (Inicio)
  ├── catalog       (Explorar productos)
  ├── store-detail  (Detalle de tienda)
  ├── cart          (Carrito)
  ├── checkout      (Pago)
  ├── orders        (Mis compras)
  ├── favorites     (Favoritos)
  └── profile       (Mi perfil)

CATEGORIES: (Electrónica, Moda, Hogar, Alimentos, Servicios, Deportes)
STORAGE SCHEMA: (Estructura de datos en localStorage)
SHORTCUTS: (Atajos de teclado por rol)
```

---

### 3️⃣ **wudhi-router.js** (ENRUTADOR CENTRALIZADO)
**Responsabilidad**: Navegar entre páginas, validar permisos, cargar contenido  
**Características**:

```javascript
WudhiRouter.init()              // Inicia router en cada página
validatePageAccess()            // ¿Puede acceder el usuario?
loadPageContent()               // Carga contenido dinámico

// Validaciones automáticas:
- ¿Usuario autenticado?
- ¿Tiene permiso para esta página?
- ¿Es vendedor o comprador?

// Carga contenido para cada página:
dashboard.html    → loadDashboard(role)
catalog.html      → loadCatalog()
cart.html         → loadCart()
orders.html       → loadOrders(role)
products.html     → loadProductsManager()
profile.html      → loadProfile(user)
```

---

## 📁 ESTRUCTURA DATOS localStorage

```
wudhi_user {
    id, email, name, role, createdAt, avatar
}

wudhi_store {
    id, storeName, sellerId, sellerName, sellerEmail,
    category, description, logo, rating, createdAt
}

wudhi_products [] {
    id, storeId, sellerId, name, description, price,
    category, image, featured, stock, rating, createdAt
}

wudhi_all_stores []      // Array de TODAS las tiendas
wudhi_catalog []         // Array de TODOS los productos
wudhi_cart []            // Productos en carrito actual

wudhi_favorites []       // IDs de productos favoritos

wudhi_buyer_orders_*     // Órdenes del comprador
wudhi_vendor_orders_*    // Órdenes del vendedor
```

---

## 🔄 FLUJO DE NAVEGACIÓN

### 👤 COMPRADOR
```
1. index.html (Login/Register)
   ↓
2. dashboard.html
   - Ver recomendaciones
   - Botón "Explorar"
   ↓
3. catalog.html
   - Buscar, filtrar, ordenar
   - Ver tiendas y productos
   ↓
4a. Agregar al carrito → cart.html
4b. O continuar explorando
   ↓
5. checkout.html → Pagar
   ↓
6. orders.html → Ver mis compras
```

### 🏪 VENDEDOR
```
1. index.html → Registro como vendedor
   ↓
2. Onboarding (4 pasos)
   - Seleccionar categoría
   - Agregar productos
   - Ver preview
   - Completar
   ↓
3. dashboard.html
   - Ver estadísticas tienda
   - Buttons a productos/configuración
   ↓
4a. products.html → Gestionar productos
4b. store-settings.html → Editar tienda
4c. analytics.html → Ver insights
```

---

## 🎯 PUNTOS CLAVE DE INTEGRACIÓN

### En **index.html** (Login):
```html
<script src="../scripts/wudhi-flows.js"></script>
<script src="../scripts/wudhi-core.js"></script>
<script src="../scripts/script.js"></script>
```

### En **dashboard.html** (Principal):
```html
<script src="../scripts/wudhi-flows.js"></script>
<script src="../scripts/wudhi-core.js"></script>
<script src="../scripts/wudhi-router.js"></script>
<script src="../scripts/dashboard.js"></script>
```

### En **catalog.html** (Comprador):
```html
<script src="../scripts/wudhi-flows.js"></script>
<script src="../scripts/wudhi-core.js"></script>
<script src="../scripts/wudhi-router.js"></script>
```

---

## 🔐 VALIDACIONES AUTOMÁTICAS

El **wudhi-router.js** valida automáticamente:

```javascript
// ✓ Si no está logueado → Redirige a index.html
WudhiCore.redirectIfNotLoggedIn()

// ✓ Si páginas solo-vendedor accede comprador → Error
vendorOnlyPages = ['products.html', 'store-settings.html', 'analytics.html']

// ✓ Si páginas solo-comprador accede vendedor → Error
buyerOnlyPages = ['catalog.html', 'store-detail.html', 'cart.html']

// ✓ Carga breadcrumbs automáticas
```

---

## 📱 CARACTERÍSTICAS POR PÁGINA

### **dashboard.html** (Universal)
**Vendedor ve**:
- Estadísticas (Productos, Órdenes, Ingresos)
- Info de tienda
- Órdenes recientes
- Botones: Editar Tienda, Gestionar Productos

**Comprador ve**:
- Banner de bienvenida
- Productos recomendados
- Stats rápidas (Carrito, Órdenes)

### **catalog.html** (Solo Comprador)
- Barra de búsqueda
- Filtros: Categoría, Precio, Ordenamiento
- Grid de productos con:
  - Imagen base64
  - Nombre, precio
  - Botones: Carrito, Favoritos
- Paginación

### **cart.html** (Solo Comprador)
- Lista de items con:
  - Imagen, nombre, precio
  - Cantidad (editable)
  - Subtotal
  - Botón eliminar
- Resumen: Subtotal, Total
- Botón: "Proceder al Pago"

### **orders.html** (Dual)
**Vendedor**: "Órdenes Recibidas"
- Filtrar por estado, cliente, fecha
- Ver detalles de orientada

**Comprador**: "Mis Compras"
- Filtrar por tienda, estado, fecha
- Ver detalles, calificar

### **products.html** (Solo Vendedor)
- Lista de MIS productos
- Búsqueda/filtros
- Acciones: Editar, Eliminar, Destacar
- Botón: Nuevo Producto ← Modal

### **profile.html** (Universal)
**Vendedor**:
- Datos personales
- Info tienda
- Métodos de pago
- Seguridad

**Comprador**:
- Datos personales
- Direcciones guardadas
- Métodos de pago
- Seguridad

---

## 🚀 PRÓXIMAS IMPLEMENTACIONES

### Corto plazo (Esencial):
- [ ] Conectar búsqueda en catalog
- [ ] Implementar checkout.html
- [ ] Pasar detalles entre páginas (store-detail.html)

### Mediano plazo (Importante):
- [ ] Edit/Delete de productos (wudhi-core + productos.html)
- [ ] Sistema de notificaciones
- [ ] Calificaciones y reviews

### Largo plazo (Nice-to-have):
- [ ] Wishlist / Comparar productos
- [ ] Follow stores
- [ ] Chat comprador-vendedor
- [ ] Historial de búsquedas

---

## 💾 RESUMEN DE ARCHIVOS CREADOS

```
scripts/
├── wudhi-core.js      ← CENTRAL: Toda la lógica
├── wudhi-flows.js     ← Mapeo de flujos
├── wudhi-router.js    ← Enrutador centralizado
├── script.js          ← Lógica de registro (existente)
└── dashboard.js       ← Dashboard específico (existente)
```

---

## ✅ CHECKLIST DE INTEGRACIÓN

- [x] Crear wudhi-core.js (Centro de lógica)
- [x] Crear wudhi-flows.js (Mapeo de flujos)
- [x] Crear wudhi-router.js (Router centralizado)
- [x] Actualizar index.html → Incluir scripts
- [x] Actualizar dashboard.html → Incluir scripts
- [x] Crear archivos de arquitectura (este)
- [ ] Actualizar catalog.html → Usar router
- [ ] Actualizar cart.html → Usar router
- [ ] Actualizar orders.html → Usar router
- [ ] Crear/Actualizar products.html
- [ ] Crear checkout.html
- [ ] Crear store-detail.html

---

## 📞 ¿CÓMO USAR?

**Cualquier página que necesite lógica Wudhi**:

```html
<!-- Incluir en HEAD -->
<link rel="stylesheet" href="../styles/style.css">

<!-- Incluir al FINAL de BODY -->
<script src="../scripts/wudhi-flows.js"></script>
<script src="../scripts/wudhi-core.js"></script>
<script src="../scripts/wudhi-router.js"></script>

<!-- Luego tu script específico -->
<script src="../scripts/mi-pagina.js"></script>
```

**Luego en tu JavaScript**:

```javascript
// Acceder a estado global
const user = WudhiCore.state.currentUser;
const cart = WudhiCore.state.currentCart;

// Ejecutar acciones
WudhiCore.addToCart(product);
WudhiCore.searchCatalog("laptop", "electronica");
WudhiCore.navigate("cart");

// El router automáticamente:
// - Valida permisos
// - Carga contenido
// - Muestra breadcrumbs
// - Maneja errores
```

---

## 🎓 VENTAJAS DE ESTA ARQUITECTURA

✅ **Centralización**: Todo en `wudhi-core.js`  
✅ **Organización**: Flujos documentados en `wudhi-flows.js`  
✅ **Enrutamiento**: Router inteligente valida todo  
✅ **Reutilizable**: Mismo código en todas las páginas  
✅ **Escalable**: Fácil agregar nuevas funciones  
✅ **Debuggable**: Logs claros en consola  
✅ **Mantenible**: Cambios en un lugar afectan todo  

---

**Última actualización**: 13 de Abril, 2026
**Estado**: ✅ Arquitectura Centralizada Implementada
