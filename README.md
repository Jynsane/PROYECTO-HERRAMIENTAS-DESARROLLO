<div align="center">

# 🔧 FerreMax — Ferretería y Construcción
**Catálogo web de herramientas y materiales con consulta de productos**

[![HTML5](https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white)](https://developer.mozilla.org/es/docs/Web/HTML)
[![CSS3](https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white)](https://developer.mozilla.org/es/docs/Web/CSS)
[![JavaScript](https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black)](https://developer.mozilla.org/es/docs/Web/JavaScript)
[![UTP](https://img.shields.io/badge/UTP-Ciclo_8-red?style=for-the-badge)](https://www.utp.edu.pe/)
[![Status](https://img.shields.io/badge/Avance-1.0_Completado-success?style=for-the-badge)]()

[![CI Kubernetes](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/actions/workflows/dev-adrian-kubernetes.yml/badge.svg)](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/actions/workflows/dev-adrian-kubernetes.yml)
[![CI Docker](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/actions/workflows/docker-ci.yml/badge.svg)](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/actions/workflows/docker-ci.yml)
[![Pruebas de Autenticacion](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/actions/workflows/dev-adrian-autenticacion.yml/badge.svg)](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/actions/workflows/dev-adrian-autenticacion.yml)
[![Validacion](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/actions/workflows/dev-jair-validacion.yml/badge.svg)](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/actions/workflows/dev-jair-validacion.yml)

<br>


---

</div>

Para configurar la base de datos, el acceso por correo y la migración del navegador, consulta [FerreMax con Supabase](INSTRUCCIONES.md).

## 📌 Tabla de Contenidos
1. [¿Qué hace el proyecto?](#-1-qué-hace-el-proyecto)
2. [¿Por qué el proyecto es útil?](#-2-por-qué-el-proyecto-es-útil)
3. [¿Cómo comenzar con el proyecto?](#-3-cómo-comenzar-con-el-proyecto)
4. [Estructura del Proyecto y Tecnologías](#-4-estructura-del-proyecto-y-tecnologías)
5. [¿Dónde pueden recibir ayuda los usuarios?](#-5-dónde-pueden-recibir-ayuda-los-usuarios)
6. [Equipo de Desarrollo y Contribuidores](#-6-equipo-de-desarrollo-y-contribuidores)
7. [GitHub Gists Destacados](#-7-github-gists-destacados)

---

## 🚀 1. ¿Qué hace el proyecto?

**FerreMax** es una aplicación web interactiva para una ferretería. Permite explorar herramientas y materiales de construcción, filtrar productos, consultar ofertas y preparar una lista de productos para cotizar por WhatsApp.

### ✨ Funcionalidades Principales:
* **Carrusel Interactivo (Hero Slider):** Slider cinematográfico a pantalla completa con autoplay, barra de progreso sincronizada, pausa al colocar el cursor y transiciones suaves.
* **Catálogo Dinámico con Búsqueda & Filtros:** Filtrado instantáneo por categorías (*Herramientas, Construcción, Electricidad, Plomería, Pintura y Seguridad*) y barra de búsqueda por nombre o descripción.
* **Módulo de Ofertas:** Visualización dinámica de promociones con cálculo automático de descuentos, precios tachados y botón para generar nuevas combinaciones.
* **Próximos Productos:** Sección de herramientas y suministros que pronto estarán disponibles, con consulta por WhatsApp.
* **Navegación y marca responsivas:** El encabezado presenta el logo FerreMax en formato horizontal y adapta el menú a pantallas pequeñas. El orden es Inicio, Categorías, Catálogo, Nosotros y Contacto; el menú Catálogo agrupa el catálogo completo, ofertas, próximos productos y el acceso a reseñas y devoluciones.
* **Carrito de Compras Persistente (Drawer Lateral):**
  * Contador dinámico en la barra superior.
  * Almacenamiento en Supabase con sesión iniciada y en el dispositivo para invitados.
  * Controles interactivos para aumentar (`+`), reducir (`-`) o eliminar ítems; al retirar un producto se pide confirmación y aparece una carita triste como aviso.
  * Cálculo del total en soles (`S/.`).
  * **Consulta por WhatsApp:** Genera un mensaje estructurado con los productos seleccionados para confirmar disponibilidad y entrega.
* **Página de Contacto:** Formulario con selector de categoría de consulta, confirmación interactiva y datos de atención.
* **Reseñas y calificaciones:** Los usuarios con sesión iniciada pueden puntuar de 0 a 5 estrellas, reseñar productos y adjuntar una imagen. El administrador puede responder o eliminar reseñas desde el panel. El catálogo muestra promedios, popularidad y productos destacados a partir de las reseñas guardadas.
* **Catálogo ampliado:** Incluye 30 herramientas y materiales nuevos, búsqueda por etiquetas y categorías administrables desde el panel.
* **Checkout simulado:** Presenta el flujo de compra y muestra confeti al completarlo; no procesa cargos, transferencias ni comprobantes tributarios.
* **Pedidos y despacho:** El cliente puede confirmar un pedido para envío o retiro, ver su historial y consultar el estado. El administrador recibe sus datos de entrega y puede actualizar el pedido desde el panel.
* **Devoluciones:** El formulario recibe el ID del producto, el motivo, el usuario y el teléfono. El panel permite consultar las solicitudes guardadas en Supabase y registrar su atención.
* **Inicio de Sesión con Roles (Usuario / Administrador):**
  * Página `Login.html` con pestañas para **iniciar sesión** y **crear cuenta** (los registros nuevos son de tipo *cliente*).
  * Supabase Auth gestiona el correo, las contraseñas y la confirmación de las nuevas cuentas.
  * Menú de usuario en el header con nombre, rol y opción de cerrar sesión.
  * **Panel de Administración** (`Admin.html`), protegido solo para administradores: resumen del negocio, alta/edición/eliminación de productos del catálogo y gestión de roles de usuarios.
  * Con `config.js` vacío se habilita el modo local y sus cuentas de demostración.
* **Diseño 100% Responsivo:** Adaptación completa a dispositivos móviles mediante menú hamburguesa y navegación táctil accesible.

---

## 💡 2. ¿Por qué el proyecto es útil?

Encontrar rápidamente herramientas y materiales para una reparación u obra puede ser complicado cuando los productos están dispersos o no se sabe a quién consultar.

**FerreMax resuelve esto ofreciendo:**
* **Consulta directa:** Conecta la lista del carrito con **WhatsApp**, para confirmar disponibilidad y coordinar la compra.
* **Catálogo práctico:** Organiza herramientas, materiales de obra, electricidad, plomería, pintura y seguridad en categorías fáciles de explorar.
* **Diseño industrial:** Utiliza una paleta de grafito, acero y naranja de seguridad, con una interfaz responsiva para encontrar productos desde cualquier dispositivo.
* **Rendimiento Ultraligero:** Construido en **Vanilla JavaScript** y **CSS nativo**, sin dependencias ni librerías pesadas, garantizando tiempos de carga casi instantáneos en cualquier conexión móvil.
* **Persistencia compartida:** Supabase guarda el catálogo y las operaciones del negocio. El modo local permite acceder a los datos históricos para respaldarlos.

---

## 💻 3. ¿Cómo comenzar con el proyecto?

### Prerrequisitos
No requiere Node.js, gestores de paquetes ni configuraciones de compilación. Solo necesitas:
* Un navegador web moderno (Google Chrome, Microsoft Edge, Brave, Mozilla Firefox).
* Un editor de código como **VS Code** (opcional, si deseas revisar el código).

### Paso a paso para ejecutarlo localmente:

1. **Clonar el repositorio:**
   ```bash
   git clone https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO.git
   ```

2. **Ingresar a la carpeta del proyecto:**
   ```bash
   cd PROYECTO-HERRAMIENTAS-DESARROLLO
   ```

3. **Abrir la aplicación:**
   * Abre la carpeta en VS Code, haz clic derecho sobre `index.html` y selecciona **"Open with Live Server"**.
   * Para activar Supabase, ejecuta el SQL y completa `config.js` según la [guía de instalación](INSTRUCCIONES.md).

---

## 📁 4. Estructura del Proyecto y Tecnologías

```text
PROYECTO-HERRAMIENTAS-DESARROLLO/
├── index.html              # Inicio: destacados, categorías y presentación de la ferretería
├── Catalogo.html           # Catálogo con filtros y búsqueda en vivo
├── Ofertas_Catalogo.html   # Productos con descuentos dinámicos
├── Proximos_Agregados.html # Próximos productos
├── Contacto.html           # Centro de Atención, Formulario y Canales Oficiales
├── Resenas.html            # Reseñas de productos
├── Devoluciones.html       # Formulario de solicitud de devolución
├── styles.css              # Estilos globales: paleta industrial y diseño responsivo
├── Login.html              # Inicio de sesión y registro de clientes
├── Admin.html              # Panel de administración (solo rol administrador)
├── auth.js                 # Módulo de sesión: usuarios, roles y menú de usuario
├── login.js                # Lógica de la página de Login
├── admin.js                # Gestión de productos y usuarios del panel admin
├── resenas.js              # Publicación y visualización de reseñas
├── rating-utils.js         # Promedios y etiquetas de calificación por producto
├── devoluciones.js         # Formulario de devoluciones
├── config.js               # URL y clave publicable de Supabase
├── supabase-data.js        # Acceso a datos e importación del navegador
├── database.sql            # Esquema SQL, permisos y datos iniciales
├── INSTRUCCIONES.md        # Instalación y migración a Supabase
├── tests/auth.test.js      # Pruebas automáticas del login (GitHub Actions)
├── tests/reviews.test.js   # Pruebas automáticas de reseñas
├── tests/ratings.test.js   # Pruebas automáticas de promedios y etiquetas
├── tests/returns.test.js   # Pruebas automáticas de devoluciones
├── script.js               # Slider, filtros, carrito, LocalStorage y WhatsApp
└── README.md               # Documentación General del Proyecto
```

### 🛠️ Stack Tecnológico:
* **HTML5:** Semántica estricta (`<header>`, `<nav>`, `<main>`, `<article>`, `<aside>`, `<footer>`) y optimización SEO con metadatos OpenGraph y favicon SVG.
* **CSS3 Moderno:** Custom Properties (variables), Flexbox, CSS Grid, Glassmorphism, transiciones fluidas y animaciones con `@keyframes`.
* **JavaScript (ES6+):** Programación funcional y modular, manipulación del DOM, eventos táctiles/teclado, API de `localStorage` e integración con la API pública de WhatsApp (`https://wa.me/`).

---

## 📞 5. ¿Dónde pueden recibir ayuda los usuarios?

Si tienes consultas sobre el código, deseas reportar una incidencia o consultar por un producto:

* **WhatsApp Directo:** [+51 984 110 884](https://wa.me/51984110884)
* **Página de Contacto:** [Formulario Web de Consultas](Contacto.html)
* **Reporte de Problemas / Bugs:** Puedes abrir un issue directamente en la pestaña [Issues](https://github.com/Jynsane/PROYECTO-HERRAMIENTAS-DESARROLLO/issues) de este repositorio.
* **Horario de Atención:** Lunes a Sábado: 9:00 AM – 8:00 PM (Lima, Perú).

---

## 👥 6. Equipo de Desarrollo y Contribuidores

Proyecto desarrollado para el curso de **Herramientas de Desarrollo** — **Universidad Tecnológica del Perú (UTP)**:

| Contribuidor | Rol / Responsabilidad Principal | Rama Principal |
| :--- | :--- | :--- |
| **Jair Adrian Garcia Callupe** ([@Jynsane](https://github.com/Jynsane)) | Carrito de compras, filtros de catálogo, unificación responsive e integración WhatsApp | `dev-jair` |
| **Adrian Altuna Riveros** | Sección Nosotros y servicios de la ferretería, inicio de sesión con roles (usuario / administrador), panel de administración, revisión y configuración de los workflows de GitHub Actions (Docker y Kubernetes) | `dev-adrian` |
| **See Ahn Kaarlo Polo Sanchez** | Vistas de Catálogo base, ofertas y próximos agregados | `dev-see` |
| **Miguel Angel Nolasco Bautista** ([@Klivers](https://github.com/Klivers)) | Módulo de Contacto, integración con API de WhatsApp y automatización en GitHub Actions | `dev-klivers` |

---
## 🛠️ 7. Instalación y Ejecución Local (Docker)
Para desplegar la web de la ferretería localmente usando contenedores:
1. Asegúrate de tener instalado Docker Desktop.
2. Clona el repositorio en tu máquina local.
3. Abre una terminal en la raíz del proyecto y ejecuta el siguiente comando:
   `docker-compose up -d --build`
4. La página estará disponible en tu navegador en el puerto configurado.

## 🤖 8. Integración Continua (GitHub Actions)

Cada vez que se sube un cambio o se abre un Pull Request hacia `main`, GitHub ejecuta automáticamente estos workflows:

| Workflow | Archivo | ¿Qué verifica? |
| :--- | :--- | :--- |
| **Validacion de Ferreteria** | `dev-jair-validacion.yml` | Que existan las páginas, estilos, scripts y archivos de Docker y Kubernetes |
| **Compatibilidad JavaScript** | `dev-jair-compatibilidad.yml` | Sintaxis de todos los archivos `.js` en Node 20 y 22 |
| **Pruebas de Autenticacion** | `dev-adrian-autenticacion.yml` | Pruebas del login con roles, páginas protegidas y enlaces internos |
| **CI Docker Ferreteria** | `docker-ci.yml` | Construye la imagen, levanta el contenedor y comprueba que la página responda |
| **CI Kubernetes** | `dev-adrian-kubernetes.yml` | Valida `k8s.yml`, despliega el Pod y el Service en un clúster de prueba (kind) y prueba la web |
| **Publicacion Ferreteria** | `Dev-see-publicacion.yml` | Publica la web en GitHub Pages cuando la validación pasa en `main` |
| **Respaldo de Ferreteria** | `dev-klivers-respaldo.yml` | Genera un respaldo ZIP del proyecto como artefacto |

**Flujo de trabajo del equipo:** cada integrante trabaja en su rama `dev-<nombre>`, abre un Pull Request hacia `main` y solo se hace el merge cuando los workflows están en verde.

## 📌 9. GitHub Gists Destacados

Fragmentos modulares de código documentados y publicados para revisión académica:

### Vista de Contacto (Contacto.html)
* Implementación de formulario de cotización.
* Integración dinámica con la API de WhatsApp.
* Automatización CI configurada con GitHub Actions.
1. 🛒 [**Módulo de Carrito de Compras & Checkout WhatsApp en JAVASCRIPT**](https://gist.github.com/Jynsane/5c8e6f5ac08e92b03fabc8c421e06cfb)
2. 📖 [**Catalogo de productos en HTML**](https://gist.github.com/Seeth77/370a18e9e54732dcfaf08b0e815b2a20)
3. 📚 [**Proximos agregados en el catalogo en HTML**](https://gist.github.com/Seeth77/b53caa15356503071c7dfc4e9abbf4d5)
4. 🔍 [**Sistema de Búsqueda y Filtrado Reactivo por Categorías en JAVASCRIPT**](https://gist.github.com/Jynsane/55f05d7e697485d1ed48a0fc00edfc96)
5. 📲 [**Generador de Enlace WhatsApp para Pedidos en JAVASCRIPT**](https://gist.github.com/Klivers/a33cbd82454ec44981e70040dff430a0)
6. ✉️ [**Validación de Formulario de Contacto en JAVASCRIPT**](https://gist.github.com/Klivers/e1077c5e66c9c0e0dccfb9e73e4c531d)
  6. ✉️ [**Tarjeta de valor reutilizable - sección Nosotros**](https://gist.github.com/adrianaltuna8/04f270cda016ca2208219cb20c46df46)
<div align="center">
  <p>&copy; 2026 FerreMax. Proyecto Académico UTP — Todos los derechos reservados.</p>
</div>
