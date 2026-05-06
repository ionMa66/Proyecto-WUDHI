# 🚀 Sprint 1 - Arquitectura del Sistema

## 🎯 Objetivo

Definir la estructura base del sistema tipo e-commerce, organizando los módulos principales y sus entidades.

---

## 🏢 IDENTITY (Seguridad)

Gestión de usuarios y autenticación.

* users → Usuarios registrados
* user_sessions → Control de sesiones activas
* addresses → Direcciones de envío

---

## 📦 CATALOG (Catálogo)

Gestión de productos y vendedores.

* sellers → Vendedores
* stores → Tiendas por vendedor
* products → Productos o servicios
* categories → Categorías jerárquicas
* product_images → Imágenes de productos
* inventory → Control de stock

---

## 🛒 COMMERCE (Compras)

Flujo de compra y órdenes.

* carts → Carritos de compra
* cart_items → Items en carrito
* orders → Órdenes principales
* order_groups → Subórdenes por tienda
* order_items → Items por orden
* order_status_history → Historial de estados

---

## 💳 PAYMENTS (Pagos)

Gestión de pagos.

* payments → Pagos principales
* payment_transactions → Transacciones
* Integración futura con Stripe / PayPal

---

## 🚚 LOGISTICS (Envíos)

Gestión de envíos y seguimiento.

* shipments → Envíos
* shipment_events → Eventos de envío
* Tracking en tiempo real

---

## 🧠 Notas Técnicas

* Arquitectura modular
* Separación por dominios
* Escalable a microservicios
* Preparado para integraciones externas

---

## 📌 Estado del Sprint

✔ Diseño estructural completo
✔ Definición de entidades
⏳ Pendiente: implementación lógica
