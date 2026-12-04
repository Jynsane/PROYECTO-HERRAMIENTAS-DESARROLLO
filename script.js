/**
 * FerreMax - Ferretería y Construcción
 * Script Principal: Carrusel, Navegación Móvil, Catálogo con Filtros, Carrito de Compras y Contacto
 * Vanilla JavaScript (Sin dependencias externas)
 */

document.addEventListener('DOMContentLoaded', async () => {
  const data = window.FerreData;
  const remote = data.configured;
  const cart = data.cart;
  const cartReady = cart.init().catch(error => {
    console.error(error);
    if (window.FerreAuth.getSession()) alert('No se pudo cargar o importar el carrito: ' + error.message);
  });
  'use strict';

  // ==========================================================================
  // 1. CONFIGURACIÓN GLOBAL Y TELÉFONO DE ATENCIÓN
  // ==========================================================================
  const WHATSAPP_PHONE = '51984110884';
  const fallbackImg = 'https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80';

  // ==========================================================================
  // 2. NAVEGACIÓN MÓVIL Y HEADER STICKY
  // ==========================================================================
  const hamburgerBtn = document.getElementById('hamburgerBtn');
  const navMenu = document.getElementById('navMenu');
  const menuBackdrop = document.getElementById('menuBackdrop');
  const mainHeader = document.getElementById('mainHeader');

  function openMobileMenu() {
    if (!hamburgerBtn || !navMenu) return;
    hamburgerBtn.classList.add('is-active');
    hamburgerBtn.setAttribute('aria-expanded', 'true');
    navMenu.classList.add('is-open');
    if (menuBackdrop) menuBackdrop.classList.add('is-active');
    document.body.style.overflow = 'hidden';
  }

  function closeMobileMenu() {
    if (!hamburgerBtn || !navMenu) return;
    hamburgerBtn.classList.remove('is-active');
    hamburgerBtn.setAttribute('aria-expanded', 'false');
    navMenu.classList.remove('is-open');
    if (menuBackdrop) menuBackdrop.classList.remove('is-active');
    document.body.style.overflow = '';
  }

  if (hamburgerBtn) {
    hamburgerBtn.addEventListener('click', () => {
      const isOpen = navMenu && navMenu.classList.contains('is-open');
      isOpen ? closeMobileMenu() : openMobileMenu();
    });
  }

  if (menuBackdrop) {
    menuBackdrop.addEventListener('click', closeMobileMenu);
  }

  // Cerrar menú móvil al hacer clic en un enlace de navegación
  document.querySelectorAll('.nav-link').forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu && navMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  });

  document.querySelectorAll('.dropdown-link').forEach(link => {
    link.addEventListener('click', () => {
      if (navMenu && navMenu.classList.contains('is-open')) {
        closeMobileMenu();
      }
    });
  });

  // Cerrar con Escape
  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (navMenu && navMenu.classList.contains('is-open')) closeMobileMenu();
      closeCart();
    }
  });

  // Efecto Sticky en Header al hacer scroll
  function handleHeaderScroll() {
    if (!mainHeader) return;
    if (window.scrollY > 40) {
      mainHeader.classList.add('scrolled');
    } else {
      // En páginas secundarias mantenemos scrolled siempre si así lo amerita
      const isIndex = window.location.pathname.endsWith('index.html') || window.location.pathname === '/' || window.location.pathname.endsWith('/');
      if (isIndex) {
        mainHeader.classList.remove('scrolled');
      }
    }
  }

  window.addEventListener('scroll', handleHeaderScroll, { passive: true });
  handleHeaderScroll();

  // ==========================================================================
  // 3. CARRUSEL / HERO SLIDER (Solo en páginas con .hero-slider)
  // ==========================================================================
  const sliderSection = document.querySelector('.hero-slider');
  if (sliderSection) {
    const slides = document.querySelectorAll('.slide');
    const dots = document.querySelectorAll('.slider-dot');
    const prevBtn = document.getElementById('prevSlideBtn');
    const nextBtn = document.getElementById('nextSlideBtn');
    const progressBar = document.getElementById('sliderProgressBar');
    const SLIDE_INTERVAL = 5000;

    let currentIndex = 0;
    const totalSlides = slides.length;
    let autoplayTimer = null;
    let progressAnimation = null;
    let isPaused = false;

    function goToSlide(newIndex) {
      if (totalSlides === 0) return;
      if (newIndex >= totalSlides) newIndex = 0;
      else if (newIndex < 0) newIndex = totalSlides - 1;

      slides[currentIndex]?.classList.remove('active');
      dots[currentIndex]?.classList.remove('active');
      dots[currentIndex]?.setAttribute('aria-selected', 'false');

      currentIndex = newIndex;

      slides[currentIndex]?.classList.add('active');
      dots[currentIndex]?.classList.add('active');
      dots[currentIndex]?.setAttribute('aria-selected', 'true');

      resetAutoplayTimer();
    }

    function nextSlide() { goToSlide(currentIndex + 1); }
    function prevSlide() { goToSlide(currentIndex - 1); }

    function startProgressBar() {
      if (!progressBar) return;
      if (progressAnimation) progressAnimation.cancel();
      progressBar.style.width = '0%';
      progressAnimation = progressBar.animate([
        { width: '0%' },
        { width: '100%' }
      ], {
        duration: SLIDE_INTERVAL,
        easing: 'linear',
        fill: 'forwards'
      });
    }

    function resetAutoplayTimer() {
      clearInterval(autoplayTimer);
      startProgressBar();
      if (!isPaused) {
        autoplayTimer = setInterval(nextSlide, SLIDE_INTERVAL);
      }
    }

    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);

    dots.forEach((dot, index) => {
      dot.addEventListener('click', () => goToSlide(index));
    });

    sliderSection.addEventListener('mouseenter', () => {
      isPaused = true;
      clearInterval(autoplayTimer);
      if (progressAnimation) progressAnimation.pause();
    });

    sliderSection.addEventListener('mouseleave', () => {
      isPaused = false;
      if (progressAnimation) progressAnimation.play();
      autoplayTimer = setInterval(nextSlide, SLIDE_INTERVAL);
    });

    resetAutoplayTimer();
  }

  // ==========================================================================
  // 4. DATOS MAESTROS DE PRODUCTOS
  // ==========================================================================
  const additionalProducts = [
    { id: 13, name: "Taladro inalámbrico 20 V", category: "herramientas", price: 249.90, desc: "Taladro recargable de dos velocidades para perforar y atornillar en proyectos domésticos.", tags: ["inalámbrico", "taladro", "batería"], img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" },
    { id: 14, name: "Sierra caladora 500 W", category: "herramientas", price: 139.90, desc: "Sierra compacta para cortes rectos y curvos en madera y paneles.", tags: ["sierra", "corte", "madera"], img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80" },
    { id: 15, name: "Amoladora angular 4 1/2 pulgadas", category: "herramientas", price: 179.90, desc: "Amoladora eléctrica para cortar, desbastar y pulir con discos compatibles.", tags: ["amoladora", "corte", "metal"], img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80" },
    { id: 16, name: "Set de alicates aislados (3 piezas)", category: "herramientas", price: 64.90, desc: "Juego de alicates universal, de corte y punta larga con mangos aislantes.", tags: ["alicates", "aislados", "electricidad"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
    { id: 17, name: "Llave francesa ajustable 12 pulgadas", category: "herramientas", price: 42.90, desc: "Llave ajustable de apertura amplia para instalaciones y reparaciones.", tags: ["llave", "ajustable", "mecánica"], img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80" },
    { id: 18, name: "Serrucho carpintero 20 pulgadas", category: "herramientas", price: 34.90, desc: "Serrucho manual de hoja templada para cortes en madera.", tags: ["serrucho", "carpintería", "madera"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
    { id: 19, name: "Cincel para concreto 12 pulgadas", category: "herramientas", price: 24.90, desc: "Cincel de acero endurecido para trabajos de albañilería y demolición ligera.", tags: ["cincel", "albañilería", "concreto"], img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80" },
    { id: 20, name: "Pistola de silicona 100 W", category: "herramientas", price: 29.90, desc: "Pistola térmica para aplicar barras adhesivas en trabajos de reparación y manualidades.", tags: ["pistola", "adhesivo", "reparación"], img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" },
    { id: 21, name: "Nivel láser autonivelante", category: "herramientas", price: 119.90, desc: "Proyecta líneas de referencia para alinear instalaciones, muebles y revestimientos.", tags: ["nivel", "láser", "medición"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
    { id: 22, name: "Prensa tipo C de 4 pulgadas", category: "herramientas", price: 27.90, desc: "Prensa metálica para sujetar piezas durante el armado, pegado o perforado.", tags: ["prensa", "sujeción", "taller"], img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80" },
    { id: 23, name: "Juego de brocas para metal (13 piezas)", category: "herramientas", price: 39.90, desc: "Brocas de acero de alta velocidad en medidas variadas para perforar metal.", tags: ["brocas", "metal", "perforación"], img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" },
    { id: 24, name: "Disco diamantado para concreto 7 pulgadas", category: "herramientas", price: 32.90, desc: "Disco de corte para concreto y materiales de construcción compatible con amoladoras.", tags: ["disco", "diamantado", "concreto"], img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80" },
    { id: 25, name: "Rodillo para pintar de 9 pulgadas", category: "pintura", price: 16.90, desc: "Rodillo de fibra para aplicar pintura de manera uniforme en paredes y techos.", tags: ["rodillo", "pintura", "paredes"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
    { id: 26, name: "Brocha angular de 2 pulgadas", category: "pintura", price: 9.90, desc: "Brocha de corte angular para bordes, esquinas y acabados precisos.", tags: ["brocha", "pintura", "acabado"], img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" },
    { id: 27, name: "Pintura esmalte sintético azul (1 galón)", category: "pintura", price: 89.90, desc: "Esmalte de acabado brillante para proteger superficies de metal y madera.", tags: ["esmalte", "azul", "acabado"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
    { id: 28, name: "Bandeja para pintura con rejilla", category: "pintura", price: 12.90, desc: "Bandeja reutilizable para cargar y distribuir pintura en rodillos.", tags: ["bandeja", "pintura", "rodillo"], img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" },
    { id: 29, name: "Espátula flexible de acero 4 pulgadas", category: "pintura", price: 11.90, desc: "Espátula para aplicar masilla, resanar y preparar superficies antes de pintar.", tags: ["espátula", "masilla", "resane"], img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80" },
    { id: 30, name: "Lija para madera grano 120 (paquete)", category: "pintura", price: 8.50, desc: "Hojas abrasivas para alisar madera y preparar superficies para el acabado.", tags: ["lija", "madera", "abrasivo"], img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80" },
    { id: 31, name: "Cinta masking para pintura 1 pulgada", category: "pintura", price: 7.90, desc: "Cinta de enmascarar para proteger bordes y conseguir líneas limpias al pintar.", tags: ["cinta", "enmascarar", "pintura"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
    { id: 32, name: "Sellador acrílico para paredes (1 galón)", category: "pintura", price: 44.90, desc: "Sellador para uniformizar la absorción y mejorar la adherencia de la pintura.", tags: ["sellador", "acrílico", "paredes"], img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" },
    { id: 33, name: "Cable mellizo calibre 14 (10 m)", category: "electricidad", price: 27.90, desc: "Cable flexible para conexiones eléctricas de uso doméstico.", tags: ["cable", "eléctrico", "instalación"], img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80" },
    { id: 34, name: "Interruptor doble para empotrar", category: "electricidad", price: 14.90, desc: "Interruptor de pared para controlar dos circuitos de iluminación.", tags: ["interruptor", "empotrar", "iluminación"], img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" },
    { id: 35, name: "Tomacorriente doble con puesta a tierra", category: "electricidad", price: 18.90, desc: "Tomacorriente empotrable con conexión a tierra para instalaciones residenciales.", tags: ["tomacorriente", "tierra", "instalación"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
    { id: 36, name: "Tubo PVC de agua 1/2 pulgada (3 m)", category: "plomeria", price: 12.50, desc: "Tubo de PVC para instalaciones de agua fría y reparaciones domésticas.", tags: ["PVC", "agua", "tubería"], img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80" },
    { id: 37, name: "Cinta teflón para roscas (12 mm)", category: "plomeria", price: 2.90, desc: "Cinta selladora para ayudar a evitar fugas en conexiones roscadas.", tags: ["teflón", "sellado", "conexiones"], img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80" },
    { id: 38, name: "Llave de paso de bronce 1/2 pulgada", category: "plomeria", price: 22.90, desc: "Válvula de cierre manual para controlar el suministro en instalaciones de agua.", tags: ["llave de paso", "bronce", "válvula"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" },
    { id: 39, name: "Lentes de seguridad transparentes", category: "seguridad", price: 13.90, desc: "Lentes livianos para proteger los ojos del polvo y partículas durante el trabajo.", tags: ["lentes", "protección", "ojos"], img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80" },
    { id: 40, name: "Casco de seguridad ajustable", category: "seguridad", price: 34.90, desc: "Casco con suspensión ajustable para protección en obra y trabajos de mantenimiento.", tags: ["casco", "protección", "obra"], img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80" },
    { id: 41, name: "Mascarilla respirador con filtros", category: "seguridad", price: 49.90, desc: "Respirador reutilizable con filtros reemplazables para trabajos con polvo y pintura.", tags: ["respirador", "filtros", "protección"], img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80" },
    { id: 42, name: "Chaleco reflectante de seguridad", category: "seguridad", price: 22.90, desc: "Chaleco de alta visibilidad para obras, almacenes y actividades nocturnas.", tags: ["chaleco", "reflectante", "visibilidad"], img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80" }
  ];

  const defaultCatalog = [
    {
      id: 1,
      name: "Clavos de acero 2 pulgadas (1 kg)",
      category: "construccion",
      price: 12.90,
      desc: "Clavos resistentes para trabajos de carpintería, reparaciones y construcción.",
      img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 2,
      name: "Martillo de uña 16 oz",
      category: "herramientas",
      price: 28.50,
      desc: "Martillo con mango ergonómico, ideal para clavar y retirar clavos.",
      img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 3,
      name: "Juego de destornilladores (6 piezas)",
      category: "herramientas",
      price: 35.00,
      desc: "Set con puntas planas y Phillips para tareas de instalación y mantenimiento.",
      img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 4,
      name: "Taladro percutor 650 W",
      category: "herramientas",
      price: 189.90,
      desc: "Taladro con función percutora para perforar madera, metal y mampostería.",
      img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 5,
      name: "Tornillos para madera 2 pulgadas (100 unidades)",
      category: "construccion",
      price: 16.90,
      desc: "Tornillos galvanizados con punta fina para fijaciones firmes en madera.",
      img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 6,
      name: "Cinta métrica profesional 5 m",
      category: "herramientas",
      price: 19.90,
      desc: "Cinta retráctil con seguro y gancho metálico para mediciones precisas.",
      img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 7,
      name: "Pintura látex blanca (1 galón)",
      category: "pintura",
      price: 59.90,
      desc: "Pintura para interiores de buen rendimiento y acabado uniforme.",
      img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 8,
      name: "Guantes de seguridad reforzados",
      category: "seguridad",
      price: 18.00,
      desc: "Guantes resistentes para proteger las manos durante trabajos de mantenimiento.",
      img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 9,
      name: "Llave inglesa ajustable 10 pulgadas",
      category: "plomeria",
      price: 32.90,
      desc: "Llave ajustable para apretar y aflojar tuercas y conexiones de plomería.",
      img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 10,
      name: "Cable eléctrico calibre 12 (por metro)",
      category: "electricidad",
      price: 4.50,
      desc: "Cable de cobre para instalaciones eléctricas, disponible por metro.",
      img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 11,
      name: "Cemento de uso general (bolsa 42.5 kg)",
      category: "construccion",
      price: 29.90,
      desc: "Cemento para preparar concreto, mortero y realizar trabajos de albañilería.",
      img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 12,
      name: "Cinta aislante negra",
      category: "electricidad",
      price: 4.90,
      desc: "Cinta aislante flexible para trabajos eléctricos y reparaciones generales.",
      img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80"
    },
    ...additionalProducts
  ];

  const defaultUpcoming = [
    {
      id: 101,
      name: "Sierra circular 7 1/4 pulgadas",
      price: 249.90,
      desc: "Herramienta eléctrica para cortes rectos y precisos en madera y tableros.",
      badge: "Próximamente",
      img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 102,
      name: "Amoladora angular 4 1/2 pulgadas",
      price: 179.90,
      desc: "Equipo compacto para cortar, desbastar y pulir distintos materiales.",
      badge: "Próximamente",
      img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 103,
      name: "Caja de herramientas metálica",
      price: 89.90,
      desc: "Caja resistente con bandeja organizadora para guardar y transportar herramientas.",
      badge: "Nuevo",
      img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 104,
      name: "Nivel de aluminio 24 pulgadas",
      price: 39.90,
      desc: "Nivel con burbujas de precisión para comprobar superficies y alineaciones.",
      badge: "Nuevo",
      img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 105,
      name: "Llave de tubo para plomería",
      price: 54.90,
      desc: "Herramienta de agarre firme para ajustar y aflojar conexiones de tubería.",
      badge: "Próximamente",
      img: "https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 106,
      name: "Reflector LED para exterior 50 W",
      price: 49.90,
      desc: "Iluminación de bajo consumo para patios, talleres y zonas de trabajo.",
      badge: "Nuevo",
      img: "https://images.unsplash.com/photo-1572981779307-38b8cabb2407?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 107,
      name: "Manguera reforzada para jardín (15 m)",
      price: 69.90,
      desc: "Manguera flexible y resistente para riego y limpieza de exteriores.",
      badge: "Próximamente",
      img: "https://images.unsplash.com/photo-1504148455328-c376907d081c?auto=format&fit=crop&w=600&q=80"
    },
    {
      id: 108,
      name: "Set de llaves combinadas (8 piezas)",
      price: 74.90,
      desc: "Juego de llaves métricas para trabajos de ajuste, montaje y reparación.",
      badge: "Próximamente",
      img: "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80"
    }
  ];

  // Persistencia y actualización inteligente del catálogo
  const DEFAULT_CATEGORIES = [
    { id: "herramientas", label: "Herramientas" },
    { id: "construccion", label: "Construcción" },
    { id: "electricidad", label: "Electricidad" },
    { id: "plomeria", label: "Plomería" },
    { id: "pintura", label: "Pintura" },
    { id: "seguridad", label: "Seguridad" }
  ];
  let remoteProducts = [];
  let remoteCategories = [];
  let remoteRatings = [];

  async function refreshCatalog() {
    if (!remote) return;
    [remoteProducts, remoteCategories] = await Promise.all([
      data.products.list('catalogo'), data.categories.list()
    ]);
  }

  let catalogError;
  const catalogReady = document.querySelector('#catalogProductGrid, #offersProductGrid, #reviewProduct, #formProducto')
    ? refreshCatalog().catch(error => { catalogError = error; })
    : Promise.resolve();

  function getCatalogProducts() {
    if (remote) return remoteProducts;
    const raw = localStorage.getItem("ferremax_catalog_v1");
    if (!raw) {
      localStorage.setItem("ferremax_catalog_v1", JSON.stringify(defaultCatalog));
      localStorage.setItem("ferremax_catalog_seed_v2", "true");
      return defaultCatalog;
    }
    try {
      const savedProducts = JSON.parse(raw);
      if (!Array.isArray(savedProducts)) throw new Error("El catálogo guardado no es una lista.");
      if (localStorage.getItem("ferremax_catalog_seed_v2") !== "true") {
        const mergedProducts = savedProducts.slice();
        let nextId = mergedProducts.reduce((max, product) => Math.max(max, Number(product.id) || 0), 0) + 1;
        additionalProducts.forEach(product => {
          if (mergedProducts.some(saved => saved.name === product.name)) return;
          const idInUse = mergedProducts.some(saved => String(saved.id) === String(product.id));
          mergedProducts.push(idInUse ? { ...product, id: nextId++ } : product);
        });
        localStorage.setItem("ferremax_catalog_v1", JSON.stringify(mergedProducts));
        localStorage.setItem("ferremax_catalog_seed_v2", "true");
        return mergedProducts;
      }
      return savedProducts;
    } catch {
      return JSON.parse(JSON.stringify(defaultCatalog));
    }
  }

  function getCatalogCategories() {
    if (remote) return remoteCategories;
    try {
      const raw = localStorage.getItem("ferremax_categories_v1");
      const saved = raw ? JSON.parse(raw) : [];
      return DEFAULT_CATEGORIES.concat(Array.isArray(saved) ? saved : []);
    } catch {
      return DEFAULT_CATEGORIES.slice();
    }
  }

  async function addCatalogCategory(label) {
    const cleanLabel = String(label || "").trim();
    if (!cleanLabel) throw new TypeError("El nombre de la categoría es obligatorio.");
    const categories = getCatalogCategories();
    if (categories.some(category => category.label.toLocaleLowerCase() === cleanLabel.toLocaleLowerCase())) {
      throw new Error("Ya existe una categoría con ese nombre.");
    }
    const id = cleanLabel.normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    if (!id || categories.some(category => category.id === id)) {
      throw new Error("El nombre no genera una categoría válida.");
    }
    if (remote) {
      await data.categories.add({ id, label: cleanLabel });
      await refreshCatalog();
      return;
    }
    const customCategories = categories.filter(category =>
      !DEFAULT_CATEGORIES.some(defaultCategory => defaultCategory.id === category.id)
    );
    customCategories.push({ id, label: cleanLabel });
    localStorage.setItem("ferremax_categories_v1", JSON.stringify(customCategories));
    return { id, label: cleanLabel };
  }

  // Acceso compartido al catálogo para el panel de administración (admin.js)
  window.FerreMaxCatalog = {
    KEY: "ferremax_catalog_v1",
    get: getCatalogProducts,
    getCategories: getCatalogCategories,
    addCategory: addCatalogCategory,
    ready: catalogReady,
    refresh: refreshCatalog,
    getError: () => catalogError,
    async save(product, id) {
      if (remote) {
        await data.products.save(product, id || null);
        await refreshCatalog();
      } else {
        const products = getCatalogProducts();
        const existing = products.find(item => String(item.id) === String(id));
        if (existing) Object.assign(existing, product);
        else products.push({ ...product, id: products.reduce((max, item) => Math.max(max, Number(item.id)), 0) + 1 });
        localStorage.setItem(this.KEY, JSON.stringify(products));
      }
      window.dispatchEvent(new Event('ferremax:catalog-updated'));
    },
    async remove(id) {
      if (remote) {
        await data.products.remove(id);
        await refreshCatalog();
      } else {
        localStorage.setItem(this.KEY, JSON.stringify(getCatalogProducts().filter(item => String(item.id) !== String(id))));
      }
      window.dispatchEvent(new Event('ferremax:catalog-updated'));
    },
    async reset() {
      if (remote) {
        await data.products.reset();
        await refreshCatalog();
        window.dispatchEvent(new Event('ferremax:catalog-updated'));
        return;
      }
      localStorage.setItem("ferremax_catalog_v1", JSON.stringify(defaultCatalog));
      localStorage.setItem("ferremax_catalog_seed_v2", "true");
      localStorage.removeItem("ferremax_categories_v1");
    }
  };
  await cartReady;

  // ==========================================================================
  // 5. SISTEMA DEL CARRITO DE COMPRAS
  // ==========================================================================
  const cartBtn = document.getElementById("cartBtn");
  const cartDrawer = document.getElementById("cartDrawer");
  const cartBackdrop = document.getElementById("cartBackdrop");
  const cartCloseBtn = document.getElementById("cartCloseBtn");
  const cartBadge = document.getElementById("cartBadge");
  const cartItemsList = document.getElementById("cartItemsList");
  const cartTotalPrice = document.getElementById("cartTotalPrice");
  const btnCheckoutCart = document.getElementById("btnCheckoutCart");
  const btnCheckoutWhatsApp = document.getElementById("btnCheckoutWhatsApp");

  const getCart = cart.get;
  const cartError = error => alert('No se pudo actualizar el carrito: ' + error.message);
  window.addEventListener('ferremax:cart-updated', renderCartUI);

  function openCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.add("is-active");
    if (cartBackdrop) cartBackdrop.classList.add("is-active");
    document.body.style.overflow = "hidden";
    renderCartUI();
  }

  function closeCart() {
    if (!cartDrawer) return;
    cartDrawer.classList.remove("is-active");
    if (cartBackdrop) cartBackdrop.classList.remove("is-active");
    document.body.style.overflow = "";
  }

  if (cartBtn) cartBtn.addEventListener("click", openCart);
  if (cartCloseBtn) cartCloseBtn.addEventListener("click", closeCart);
  if (cartBackdrop) cartBackdrop.addEventListener("click", closeCart);

  function addToCart(item) {
    cart.change(items => {
      const existing = items.find(c => c.id === item.id);
      if (existing) existing.quantity += 1;
      else items.push({
        id: item.id, name: item.name, price: parseFloat(item.price),
        img: item.img || fallbackImg, quantity: 1
      });
      return items;
    }).then(openCart).catch(cartError);
  }

  function updateCartQty(id, delta) {
    const item = getCart().find(c => c.id === id);
    if (!item) return;
    if (item.quantity + delta <= 0) {
      removeFromCart(id);
      return;
    }
    cart.change(items => {
      const current = items.find(c => c.id === id);
      if (!current || current.quantity + delta <= 0) return;
      current.quantity += delta;
      return items;
    }).catch(cartError);
  }

  async function removeFromCart(id) {
    const item = getCart().find(product => product.id === id);
    if (!item || !confirm(`¿Seguro que quieres retirar "${item.name}" del carrito?\n😢`)) return;
    try {
      await cart.change(items => items.filter(product => product.id !== id));
    } catch (error) {
      cartError(error);
      return;
    }
    let feedback = document.querySelector(".cart-removal-feedback");
    if (!feedback) {
      feedback = document.createElement("div");
      feedback.className = "cart-removal-feedback";
      feedback.setAttribute("role", "status");
      document.body.appendChild(feedback);
    }
    feedback.textContent = `😢 Se retiró "${item.name}" del carrito.`;
    feedback.classList.add("is-visible");
    clearTimeout(feedback.hideTimer);
    feedback.hideTimer = window.setTimeout(() => feedback.classList.remove("is-visible"), 3200);
  }

  function renderCartUI() {
    const cart = getCart();
    const totalCount = cart.reduce((acc, item) => acc + item.quantity, 0);
    const totalPrice = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    // Actualizar badge
    document.querySelectorAll(".cart-badge").forEach(b => {
      b.textContent = totalCount;
      b.style.display = totalCount > 0 ? "flex" : "none";
    });

    if (cartTotalPrice) {
      cartTotalPrice.textContent = `S/. ${totalPrice.toFixed(2)}`;
    }

    if (!cartItemsList) return;

    if (cart.length === 0) {
      cartItemsList.innerHTML = `
        <div class="cart-empty-state">
          <span>🔧</span>
          <h4>Tu carrito está vacío</h4>
          <p>Explora el catálogo y agrega herramientas y materiales.</p>
        </div>
      `;
      return;
    }

    cartItemsList.innerHTML = cart.map(item => `
      <div class="cart-item-row">
        <img src="${escapeHTML(item.img)}" alt="${escapeHTML(item.name)}" class="cart-item-img">
        <div class="cart-item-info">
          <h4 class="cart-item-name" title="${escapeHTML(item.name)}">${escapeHTML(item.name)}</h4>
          <div class="cart-item-price">S/. ${(item.price * item.quantity).toFixed(2)}</div>
          <div class="cart-item-controls">
            <button class="cart-qty-btn btn-qty-minus" data-id="${item.id}" aria-label="Disminuir">-</button>
            <span class="cart-qty-num">${item.quantity}</span>
            <button class="cart-qty-btn btn-qty-plus" data-id="${item.id}" aria-label="Aumentar">+</button>
            <button class="cart-remove-btn btn-item-remove" data-id="${item.id}" title="Eliminar producto">🗑️</button>
          </div>
        </div>
      </div>
    `).join("");

    // Listeners para los botones dentro del carrito
    cartItemsList.querySelectorAll(".btn-qty-minus").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"));
        updateCartQty(id, -1);
      });
    });

    cartItemsList.querySelectorAll(".btn-qty-plus").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"));
        updateCartQty(id, 1);
      });
    });

    cartItemsList.querySelectorAll(".btn-item-remove").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"));
        removeFromCart(id);
      });
    });
  }

  // 1. Abrir Pasarela de Pago Segura en Pestaña Aparte (Simulada bajo normas)
  if (btnCheckoutCart) {
    if (remote) btnCheckoutCart.querySelector('span').textContent = 'Continuar al pedido';
    btnCheckoutCart.addEventListener("click", () => {
      const cart = getCart();
      if (cart.length === 0) {
        alert("Tu carrito de compras está vacío. Agrega al menos un producto.");
        return;
      }
      // Abrir la pasarela de pago en pestaña aparte
      window.open("pasarela.html", "_blank");
    });
  }

  // 2. Opción alternativa: Pedir / Coordinar por WhatsApp directamente
  if (btnCheckoutWhatsApp) {
    btnCheckoutWhatsApp.addEventListener("click", () => {
      const cart = getCart();
      if (cart.length === 0) {
        alert("Tu carrito de compras está vacío. Agrega al menos un producto.");
        return;
      }

      let message = "🔧 *¡Hola FerreMax! Quiero consultar por estos productos:*%0A%0A";
      let total = 0;

      cart.forEach((item, index) => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        message += `${index + 1}. *${item.name}* x${item.quantity} - S/. ${subtotal.toFixed(2)}%0A`;
      });

      message += `%0A--------------------------------%0A`;
      message += `*Total estimado:* S/. ${total.toFixed(2)}%0A%0A`;
      message += "¿Me confirman la disponibilidad y el tiempo de entrega, por favor?";

      const waUrl = `https://wa.me/${WHATSAPP_PHONE}?text=${message}`;
      window.open(waUrl, "_blank");
    });
  }

  // Inicializar estado del carrito al cargar
  renderCartUI();

  // ==========================================================================
  // 6. RENDER CATÁLOGO GENERAL CON BÚSQUEDA Y FILTROS POR CATEGORÍA
  // ==========================================================================
  const catalogGrid = document.getElementById("catalogProductGrid");
  const searchInput = document.getElementById("catalogSearchInput");
  const btnClearSearch = document.getElementById("btnClearSearch");
  const categoryFiltersContainer = document.getElementById("categoryFilters");

  await catalogReady;
  if (remote && catalogGrid && !catalogError) {
    try {
      remoteRatings = await data.reviews.ratings();
    } catch (error) {
      console.error('No se pudieron cargar las calificaciones.', error);
    }
  }
  let activeCategory = "todos";
  let searchQuery = "";

  function escapeHTML(value) {
    return String(value).replace(/[&<>"']/g, character => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[character]));
  }

  function getProductReviews() {
    if (remote) return remoteRatings;
    try {
      const saved = JSON.parse(localStorage.getItem("ferremax_reviews_v1") || "[]");
      return Array.isArray(saved) ? saved : [];
    } catch {
      return [];
    }
  }

  function renderCategoryFilters() {
    if (!categoryFiltersContainer) return;
    const categories = [{ id: "todos", label: "Todos" }].concat(
      window.FerreMaxCatalog.getCategories()
    );
    categoryFiltersContainer.innerHTML = categories.map(category => `
      <button class="filter-chip ${category.id === activeCategory ? "active" : ""}"
        data-category="${escapeHTML(category.id)}" role="tab" aria-selected="${category.id === activeCategory}">
        ${escapeHTML(category.label)}
      </button>
    `).join("");
  }

  function renderCatalogFiltered() {
    if (catalogError) {
      catalogGrid.textContent = 'No se pudo cargar el catálogo. ' + catalogError.message;
      return;
    }
    if (!catalogGrid) return;
    const allProducts = getCatalogProducts();
    const reviews = getProductReviews();

    const filtered = allProducts.filter(prod => {
      const matchCategory = activeCategory === "todos" || prod.category === activeCategory;
      const term = searchQuery.toLowerCase().trim();
      const matchSearch = !term ||
        String(prod.name).toLowerCase().includes(term) ||
        String(prod.desc || "").toLowerCase().includes(term) ||
        (Array.isArray(prod.tags) && prod.tags.some(tag => String(tag).toLowerCase().includes(term)));

      return matchCategory && matchSearch;
    });

    if (filtered.length === 0) {
      catalogGrid.innerHTML = `
        <div style="grid-column: 1/-1; text-align: center; padding: 60px 20px; color: var(--color-cream-muted);">
          <span style="font-size: 3rem; display: block; margin-bottom: 12px;">🔍</span>
          <h3 style="color: var(--color-cream-light); margin-bottom: 8px;">No se encontraron productos</h3>
          <p>Prueba con otro término de búsqueda o selecciona otra categoría.</p>
        </div>
      `;
      return;
    }

    const categoryLabels = new Map(
      window.FerreMaxCatalog.getCategories().map(category => [category.id, category.label])
    );
    catalogGrid.innerHTML = filtered.map(prod => {
      const rating = window.FerreMaxRatings
        ? window.FerreMaxRatings.summarizeProductRatings(reviews, prod.id)
        : { average: 0, count: 0, badge: "" };
      const ratingSummary = rating.count
        ? `<div class="product-rating" aria-label="${rating.average.toFixed(1)} de 5 estrellas según ${rating.count} reseñas">
            <span class="product-rating-stars">${window.FerreMaxRatings.formatRatingStars(rating.average)}</span>
            <span>⭐ ${rating.average.toFixed(1)}/5 · ${rating.count} ${rating.count === 1 ? "reseña" : "reseñas"}</span>
          </div>`
        : '<div class="product-rating product-rating-empty">Aún sin reseñas</div>';
      const tags = Array.isArray(prod.tags)
        ? prod.tags.map(tag => `<span class="product-tag">${escapeHTML(tag)}</span>`).join("")
        : "";
      const badge = rating.badge
        ? `<span class="product-popularity-badge ${rating.badge === "Destacado" ? "is-featured" : ""}">${rating.badge === "Destacado" ? "✨" : "🔥"} ${rating.badge}</span>`
        : "";
      return `
      <article class="feature-card product-card">
        <div class="product-image-container">
          ${badge}
          <img src="${escapeHTML(prod.img || fallbackImg)}" alt="${escapeHTML(prod.name)}" class="product-img" loading="lazy">
        </div>
        <h3>${escapeHTML(prod.name)}</h3>
        <p>${escapeHTML(prod.desc || "")}</p>
        <div class="product-category-label">${escapeHTML(categoryLabels.get(prod.category) || prod.category || "")}</div>
        ${ratingSummary}
        ${tags ? `<div class="product-tags">${tags}</div>` : ""}
        <div class="product-footer">
          <span class="product-price">S/. ${parseFloat(prod.price).toFixed(2)}</span>
          <div class="product-action-btns">
            <button class="btn-add-cart" data-id="${escapeHTML(prod.id)}" title="Añadir a la canasta">🛒 Agregar</button>
            <a href="https://wa.me/${WHATSAPP_PHONE}?text=Hola%20FerreMax!%20Quiero%20consultar%20por:%20${encodeURIComponent(prod.name)}"
              target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding:6px 14px; font-size:0.85rem;">
              Pedir Directo
            </a>
          </div>
        </div>
      </article>`;
    }).join("");

    // Conectar botones de "Agregar al Carrito"
    catalogGrid.querySelectorAll(".btn-add-cart").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"));
        const prod = allProducts.find(p => p.id === id);
        if (prod) addToCart(prod);
      });
    });
  }

  if (catalogGrid) {
    renderCategoryFilters();
    renderCatalogFiltered();

    // Filtros de categoría
    if (categoryFiltersContainer) {
      categoryFiltersContainer.addEventListener("click", event => {
        const chip = event.target.closest(".filter-chip");
        if (!chip) return;
        activeCategory = chip.getAttribute("data-category") || "todos";
        renderCategoryFilters();
        renderCatalogFiltered();
      });
    }

    window.addEventListener("storage", event => {
      if (event.key === "ferremax_reviews_v1" || event.key === "ferremax_catalog_v1" ||
        event.key === "ferremax_categories_v1") {
        renderCategoryFilters();
        renderCatalogFiltered();
      }
    });
    window.addEventListener("ferremax:reviews-updated", renderCatalogFiltered);
    window.addEventListener("ferremax:catalog-updated", () => {
      renderCategoryFilters();
      renderCatalogFiltered();
    });

    // Búsqueda en vivo
    if (searchInput) {
      searchInput.addEventListener("input", (e) => {
        searchQuery = e.target.value;
        if (btnClearSearch) {
          btnClearSearch.style.display = searchQuery ? "block" : "none";
        }
        renderCatalogFiltered();
      });
    }

    if (btnClearSearch) {
      btnClearSearch.addEventListener("click", () => {
        searchInput.value = "";
        searchQuery = "";
        btnClearSearch.style.display = "none";
        searchInput.focus();
        renderCatalogFiltered();
      });
    }
  }

  // ==========================================================================
  // 7. RENDER OFERTAS ESPECIALES
  // ==========================================================================
  const offersGrid = document.getElementById("offersProductGrid");
  const btnRegenerate = document.getElementById("btnRegenerateDiscounts");

  function renderOffers() {
    if (!offersGrid) return;
    if (catalogError) {
      offersGrid.textContent = 'No se pudieron cargar las ofertas. ' + catalogError.message;
      return;
    }
    const products = getCatalogProducts();

    offersGrid.innerHTML = products.map(prod => {
      const discountPercent = [15, 20, 25, 30][Math.floor(Math.random() * 4)];
      const originalPrice = parseFloat(prod.price);
      const discountedPrice = originalPrice * (1 - discountPercent / 100);

      return `
        <article class="feature-card product-card" style="position:relative;">
          <span class="badge-discount">-${discountPercent}% OFF</span>
          <div class="product-image-container">
            <img src="${escapeHTML(prod.img || fallbackImg)}" alt="${escapeHTML(prod.name)}" class="product-img" loading="lazy">
          </div>
          <h3>${escapeHTML(prod.name)}</h3>
          <p>${escapeHTML(prod.desc)}</p>
          <div class="product-footer">
            <div>
              <span class="old-price">S/. ${originalPrice.toFixed(2)}</span>
              <span class="product-price">S/. ${discountedPrice.toFixed(2)}</span>
            </div>
            <div class="product-action-btns">
              <button class="btn-add-cart btn-add-offer"
                data-id="${prod.id}"
                data-name="${escapeHTML(prod.name)} (-${discountPercent}% OFF)"
                data-price="${discountedPrice.toFixed(2)}"
                data-img="${escapeHTML(prod.img)}"
                title="Añadir oferta a la canasta">🛒 Agregar</button>
              <a href="https://wa.me/${WHATSAPP_PHONE}?text=Hola%20FerreMax!%20Quiero%20consultar%20por%20la%20oferta%20de:%20${encodeURIComponent(prod.name)}%20con%20descuento%20de%20${discountPercent}%25%20(S/.%20${discountedPrice.toFixed(2)})"
                target="_blank" rel="noopener noreferrer" class="btn btn-primary" style="padding:6px 14px; font-size:0.85rem;">
                Aprovechar
              </a>
            </div>
          </div>
        </article>
      `;
    }).join("");

    offersGrid.querySelectorAll(".btn-add-offer").forEach(btn => {
      btn.addEventListener("click", () => {
        const id = parseInt(btn.getAttribute("data-id"));
        const name = btn.getAttribute("data-name");
        const price = parseFloat(btn.getAttribute("data-price"));
        const img = btn.getAttribute("data-img");
        addToCart({ id, name, price, img });
      });
    });
  }

  if (offersGrid) {
    renderOffers();
    if (btnRegenerate) {
      btnRegenerate.addEventListener("click", () => {
        renderOffers();
        btnRegenerate.classList.add("btn-pulsing");
        setTimeout(() => btnRegenerate.classList.remove("btn-pulsing"), 500);
      });
    }
  }

  // ==========================================================================
  // 8. RENDER PRÓXIMOS LANZAMIENTOS
  // ==========================================================================
  const upcomingGrid = document.getElementById("upcomingProductGrid");
  if (upcomingGrid) {
    let upcoming = defaultUpcoming;
    if (remote) {
      try {
        upcoming = await data.products.list('proximo');
      } catch (error) {
        upcoming = [];
        upcomingGrid.textContent = 'No se pudieron cargar los próximos productos. ' + error.message;
      }
    }
    if (upcoming.length) upcomingGrid.innerHTML = upcoming.map(prod => `
      <article class="feature-card product-card" style="position:relative;">
        <span class="badge-discount">${escapeHTML(prod.badge || 'Próximamente')}</span>
        <div class="product-image-container">
          <img src="${escapeHTML(prod.img)}" alt="${escapeHTML(prod.name)}" class="product-img" loading="lazy">
        </div>
        <h3>${escapeHTML(prod.name)}</h3>
        <p>${escapeHTML(prod.desc)}</p>
        <div class="product-footer">
          <span class="product-price" style="font-size:0.95rem;">Precio estimado: S/. ${parseFloat(prod.price).toFixed(2)}</span>
          <a href="https://wa.me/${WHATSAPP_PHONE}?text=Hola%20FerreMax!%20Quiero%20consultar%20cuando%20este%20disponible:%20${encodeURIComponent(prod.name)}"
            target="_blank" rel="noopener noreferrer" class="btn btn-outline" style="padding:6px 14px; font-size:0.85rem;">
            Consultar disponibilidad
          </a>
        </div>
      </article>
    `).join("");
  }

  // ==========================================================================
  // 9. FORMULARIO DE CONTACTO BOUTIQUE
  // ==========================================================================
  const formContactoPage = document.getElementById("formContactoPage");
  const mensajeExito = document.getElementById("mensajeExito");

  if (formContactoPage) {
    formContactoPage.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nombre = document.getElementById("nombre")?.value.trim() || "";
      const telefono = document.getElementById("telefono")?.value.trim() || "";
      const correo = document.getElementById("correo")?.value.trim() || "";
      const motivo = document.getElementById("motivo")?.value || "";
      const mensaje = document.getElementById("mensaje")?.value.trim() || "";
      const submit = formContactoPage.querySelector('button[type="submit"]');
      const errorBox = document.getElementById('contactoError');
      errorBox.hidden = true;
      mensajeExito.style.display = 'none';

      if (remote) {
        submit.disabled = true;
        try {
          await data.forms.contact({ name: nombre, phone: telefono, email: correo, reason: motivo, message: mensaje });
        } catch (error) {
          errorBox.textContent = 'No se pudo guardar la consulta. ' + error.message;
          errorBox.hidden = false;
          return;
        } finally {
          submit.disabled = false;
        }
      }

      if (mensajeExito) {
        mensajeExito.style.display = "block";
        mensajeExito.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }

      formContactoPage.reset();

      // Opción de enviar directamente a WhatsApp tras 1.2 segundos
      setTimeout(() => {
        const confirmSend = confirm("¿Deseas enviar también tu mensaje directamente a nuestro WhatsApp oficial para atención inmediata?");
        if (confirmSend) {
          const waText = `🔧 *Consulta web FerreMax*%0A%0A*Nombre:* ${encodeURIComponent(nombre)}%0A*Teléfono:* ${encodeURIComponent(telefono)}%0A*Correo:* ${encodeURIComponent(correo)}%0A*Motivo:* ${encodeURIComponent(motivo)}%0A*Mensaje:* ${encodeURIComponent(mensaje)}`;
          window.open(`https://wa.me/${WHATSAPP_PHONE}?text=${waText}`, "_blank");
        }
      }, 1200);
    });
  }
});
