
# Monkeyline Pro — Tienda estática + PWA

## Qué incluye
- Home, Colecciones (con búsqueda/filtros/orden), Producto (detalle con tallas), Carrito, Nosotros, Contacto, Blog y Políticas.
- Carrito y Favoritos (localStorage), Drawer, PWA (manifest + service worker).
- data/products.json para que edites catálogo sin tocar HTML.
- SEO básico + estructura ordenada.

## Cómo subir (iPad — Netlify Drop)
1. Abre Safari: https://app.netlify.com/drop
2. Toca "Choose files" y selecciona **todo el contenido** de la carpeta `tienda`.
3. Espera 5–10s → tendrás tu URL pública (https).
4. Edita en `index.html`, `robots.txt` y `sitemap.xml` tu dominio si lo tienes.

## Edición de productos
- Abre `data/products.json` y modifica / agrega objetos con:
  - id, title, price, compare_at, category, tags, sizes, images, stock, rating, reviews.

## Notas
- Checkout es demostración; para pagos reales puedes integrar puertas de pago (Stripe, Wompi, etc.) más adelante.
