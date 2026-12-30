# Savera Botánico — Sitio Web oficial

Sitio web de una página para **Savera Botánico — Shampoo Herbal** (50 ml, sin sulfatos):
cabello fuerte y raíz viva, con extracto de cannabis, romero y mentol.

Diseño premium dark-botanical, responsivo e interactivo, construido con **HTML + CSS + JavaScript
vanilla** — sin frameworks, sin dependencias, carga instantánea.

## ✨ Efectos 3D y movimiento

| Efecto | Descripción |
| --- | --- |
| 🍃 **Visor 360°** | Arrastra el frasco para rotarlo entre sus 4 vistas reales (frente, perfil, lateral, dorso), con rotación automática y atajos por ángulo. |
| 🎯 **Tilt 3D** | El frasco del hero y todas las tarjetas inclinan en profundidad siguiendo el cursor (`rotateX` / `rotateY` con `perspective`). |
| ✨ **Partículas** | Lienzo con polen dorado y verde que flota en el hero (pausado fuera de pantalla). |
| 🌊 **Float & shine** | El frasco flota suavemente con brillo especular recorriendo el vidrio. |
| 📜 **Reveal on scroll** | Secciones que entran con desplazamiento escalonado (IntersectionObserver). |
| 🌊 **Float & shine** | El frasco flota suavemente con brillo especular recorriendo el vidrio. |
| 🌈 **Degradado animado** | El titular "raíz viva" cambia de color con un gradiente en movimiento. |
| 💛 **Botón pulsante** | El CTA principal emite un pulso dorado para atraer la atención. |
| 🔢 **Contadores** | Cifras animadas al entrar en pantalla. |
| 🖱️ **Cursor custom** | Cursor personalizado con anillo que reacciona a elementos interactivos. |
| 🃏 **Marquee** | Banda dorada infinita con pausa al hover. |

## 📁 Estructura

```
savera web/
├── index.html          # Página principal (single page)
├── css/styles.css      # Diseño completo, responsive, dark botanical
├── js/main.js          # Toda la interactividad (vanilla JS)
├── favicon.svg         # Icono SVG de la marca
└── assets/
    ├── pasted-image-1.png  # Vista frontal
    ├── pasted-image-2.png  # Vista 3/4
    ├── pasted-image-3.png  # Vista lateral (instrucciones)
    └── pasted-image-4.png  # Vista posterior (composición)
```

## 🧩 Secciones

1. **Hero** — titular con degradado animado, frasco 3D flotante, chips flotantes
2. **Marquee** — beneficios en movimiento
3. **Producto** — visor 360° arrastrable + especificaciones
4. **Beneficios** — 4 tarjetas con tilt + contadores
5. **Ingredientes** — acordeón interactivo con cada activo
6. **Modo de uso** — 3 pasos + consejo
7. **Galería** — 4 ángulos con parallax y tilt
8. **Banner CTA** — llamada a la acción con fondo dorado
9. **FAQ** — acordeón de 6 preguntas
10. **Contacto** — formulario validado en cliente
11. **Footer** — enlaces + avisos legales

## 🚀 Cómo verlo

Doble clic en `index.html`, o con un servidor local:

```bash
npx serve .
# o
python -m http.server 8000
```

## ⚙️ Personalización

- **Colores:** variables en `css/styles.css` → bloque `:root`
- **Textos:** directamente en `index.html`
- **Velocidad de rotación 360°:** `main.js` → `setInterval(..., 2600)` (ms)

## 📝 Notas

- Imágenes optimizadas para web, con `loading="lazy"` donde corresponde.
- Accesibilidad: navegación por teclado, `aria-*`, foco visible, `prefers-reduced-motion`.
- Contenido de precauciones tomado de la etiqueta real del producto (uso externo, inflamable).

Hecho con cuidado botánico ✦ Colombia
