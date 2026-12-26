# Kanso Studio — Minimalist Product Website

A modern, responsive product-based storefront built with **HTML5, CSS3, and vanilla JavaScript** (no frameworks or build step required). Designed with a clean, editorial aesthetic inspired by Apple and Aesop.

## Assessment Requirements Checklist

- [x] **Homepage with navigation bar and hero section** (`index.html`)
- [x] **At least 8 products with images, names, and prices** (11 curated products across 4 categories)
- [x] **Product details section and dedicated page** (Featured Spotlight section on `index.html`, Quick-View modal, and dynamic `product.html?id=<slug>`)
- [x] **Category navigation** (Header links, interactive category strip, filter pills, live search, and sorting)
- [x] **Professional multi-column footer** (Brand bio, social icons, shop/care/studio links, legal row)
- [x] **Fully responsive across mobile, tablet, and desktop** (`css/responsive.css` with 4→3→2→1 fluid grids & mobile slide-out drawer)
- [x] **Hover effects, animations, and interactive elements** (Image zoom, sticky frosted header, scroll-reveal observer, accordions, finish swatches, wishlist toggle, slide-out shopping bag with `localStorage` persistence, toast notifications, newsletter validation)
- [x] **Proper folder structure & README** (Clean separation of markup, styles, scripts, and local assets)

## Project Structure

```text
kanso-store/
├── index.html              # Homepage: nav, hero, categories, catalog, spotlight, newsletter, footer
├── product.html            # Dedicated product details page (reads ?id=<product-id>)
├── css/
│   ├── styles.css          # Design tokens, layout, components, animations
│   └── responsive.css      # Tablet and mobile breakpoints
├── js/
│   ├── products.js         # Single source of truth for the 11-product catalog
│   ├── app.js              # Shared cart/wishlist state, filtering, search, modals, drawer
│   └── product.js          # Dynamic controller for product.html
├── assets/
│   └── images/             # Cohesive studio product & hero photography
├── vercel.json             # Optional Vercel static deployment config
├── .gitignore
└── README.md
```

## Key Implementation Decisions (for Evaluation)

1. **Single Source of Truth (`js/products.js`)**: All 11 products live in one structured array. Both the catalog grid on `index.html` and the dynamic detail page `product.html?id=...` read from this file, eliminating duplicated HTML and making catalog updates effortless.
2. **Design System via CSS Custom Properties (`css/styles.css`)**: Colors, typography, spacing, and motion curves are defined as `:root` tokens so the warm alabaster/stone/charcoal palette remains consistent and easy to theme.
3. **Progressive & Accessible Motion**: Scroll reveals use `IntersectionObserver` for smooth, low-cost entrance animations, and `@media (prefers-reduced-motion: reduce)` disables non-essential motion for accessibility.
4. **Zero-Dependency State Persistence**: Cart items and wishlist selections persist across page reloads and between `index.html` and `product.html` using `localStorage` wrapped in safe `try/catch` helpers.
5. **Local Static Assets**: All hero and product images are stored inside `assets/images/` with relative paths so the site loads reliably with zero broken external image URLs.

## Running Locally

Because there is no build step, you can simply open `index.html` in a browser—or run a quick local static server:

```bash
# Option 1: Python
python -m http.server 8000

# Option 2: VS Code
Use the "Live Server" extension on index.html
```

## Deploying to GitHub & Vercel

1. **Push to GitHub**:
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Kanso Studio product website"
   git branch -M main
   git remote add origin https://github.com/<your-username>/kanso-store.git
   git push -u origin main
   ```
2. **Deploy on Vercel**:
   - Go to [vercel.com](https://vercel.com) → **Add New Project** → Import your GitHub repository.
   - Framework Preset: **Other** (static HTML/CSS/JS, no build command needed).
   - Output Directory: `./` (root).
   - Click **Deploy**.
