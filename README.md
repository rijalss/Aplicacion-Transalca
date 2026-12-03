# Transalca Group - App Móvil (React Native + Expo)

Aplicación móvil y web ligera para **Transalca Group**, construida con `Expo SDK 58`, `React 19.3`, `React Native 0.88`, `React Navigation`, `Context API`, `@react-native-picker/picker` y `expo-image-picker`.

## Tecnologías Utilizadas
- **Expo SDK 58 & React Native 0.88** (compatible con Android, iOS y Web)
- **`@react-navigation/native` + `@react-navigation/native-stack`** para navegación por pantallas
- **`React Context API`** (`ThemeContext`, `UserContext`, `StoreContext`) con modo claro/oscuro y estado reactivo en memoria (`mockData.js`)
- **`@react-native-picker/picker`** para filtros de categorías, sucursales y métodos de pago
- **`expo-image-picker`** para cargar el comprobante de pago y foto de perfil
- **`@expo/vector-icons` (`Ionicons`)**

## Módulos Incluidos

### 1. Flujo de Compra del Cliente
- **Inicio Cliente (`ClientHomeScreen`)**: Accesos directos, contador del carrito, tasa BCV referencial y sucursales activas.
- **Catálogo (`CatalogScreen`)**: Búsqueda por código, nombre o medida (ej. `205/55`), pestañas (*Productos* / *Servicios*), filtro por categoría y sucursal, control de stock disponible y botón para agregar al carrito.
- **Carrito y Pago (`CartScreen`)**: Ajuste de cantidades, selección de sucursal, método de pago (*Pago Móvil*, *Zelle*, *Binance Pay*) con visualización automática de datos de pago, número de referencia y adjunto de captura del comprobante.
- **Mis Pedidos (`MyOrdersScreen`)**: Seguimiento de órdenes (*Pendiente*, *Aprobado*, *Rechazado*) con modal de detalle y vista del comprobante.
- **Escáner QR (`ScannerScreen`)**: Escaneo y procesamiento de códigos QR de facturas, promociones y solicitudes de validación de pago (compartido con el panel administrativo).
- **Centro de Ayuda y Tickets (`ClientHelpScreen`)**: Guías de compra, preguntas frecuentes desplegables, accesos rápidos, apertura de reportes y chat en vivo con soporte.

### 2. Panel Administrativo
- **Dashboard Admin (`AdminDashboardScreen`)**: Indicadores de *Pagos Pendientes*, *Órdenes de Venta*, *Catálogo y Stock*, *Servicio Mecánico*, *Tickets Soporte*, *Clientes*, *Empresas*, *Escáner QR* y *Sucursales*, junto con las órdenes recientes.
- **Validar Pagos y Órdenes (`AdminPaymentsScreen`)**: Filtro de pagos pendientes y buscador; permite inspeccionar el comprobante del cliente y **Aprobar** o **Rechazar** el pago (reponiendo el stock automáticamente si se rechaza).
- **Catálogo y Stock (`AdminProductsScreen`)**: Consulta de inventario y registro rápido de nuevos productos o servicios mediante `AddItemModal`.
- **Servicios (`AdminServicesScreen`)**: CRUD de servicios automotrices (tipo, precio, duración estimada, múltiples sucursales y estado), sincronizado con el catálogo del cliente y Servicio Mecánico.
- **Mecánicos (`AdminMechanicsScreen`)**: CRUD de mecánicos con foto opcional, especialidad, comisión base, disponibilidad calculada en tiempo real (*Disponible* / *Ocupado*) e historial de servicios y ganancias.
- **Servicio Mecánico (`AdminServiceMechanicsScreen`)**: Registro de servicios por cliente y vehículo, asignación/reasignación de mecánicos, cálculo automático de comisiones y control de estados.
- **Tickets de Soporte (`AdminTicketsScreen`)**: Filtrado por estado y prioridad, chat bidireccional con clientes (`TicketChatModal`) y actualización de estados.
- **Gestión de Clientes (`AdminClientsScreen`)**: CRUD de clientes, activación/desactivación y vista de detalle con vehículos, servicios, órdenes y tickets.
- **Gestión de Empresas (`AdminCompaniesScreen`)**: CRUD de empresas, gestión de flota vehicular, representantes autorizados y control de límite/días de crédito.

## Ejecución

```powershell
cd C:\xampp\htdocs\transalca-react-native
npm.cmd start
```

Para abrir directamente en navegador web:
```powershell
npm.cmd run web
```
