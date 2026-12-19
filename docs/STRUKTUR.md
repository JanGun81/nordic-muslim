# Projektstruktur – Östafrikansk Butik

Denna fil beskriver hur kodbasen är organiserad, vilka lager som gäller och hur data flödar. Den uppdateras när större delar läggs till (t.ex. order-API, auth).

## Teknikstack (nuläge)

| Område | Val |
|--------|-----|
| Ramverk | Next.js 15 (App Router), React 19 |
| Språk | TypeScript |
| Styling | Tailwind CSS (`src/app/globals.css`) |
| Databas | PostgreSQL via Prisma 6 |
| PWA | `next-pwa` (aktiv i produktion, av i utveckling) |
| Tester | Vitest (unit), Playwright (E2E) |

## Arkitektur i tre lager

1. **Presentation (GUI)** – `src/app/`, `src/components/`. Sidor och komponenter. Ingen direkt databasåtkomst.
2. **Mellanlager** – `src/lib/core/services/`, `src/lib/core/repositories/` (gränssnitt). Affärslogik och abstrakt datalager.
3. **Data** – Prisma-schema `prisma/schema.prisma`, singleton `src/lib/db.ts`, implementation `*.prisma.repository.ts`.

**Regel:** API-routes anropar endast tjänster; Prisma används bara i repositories och `db.ts`.

## Katalogöversikt

```
east-african-shop/
├── docs/                    # Denna dokumentation
├── prisma/
│   ├── schema.prisma        # Category, Occasion, Product, ProductVariant, Order, OrderItem, User, NewsPost (PostgreSQL)
│   ├── migrations/          # 0_init m.m. – `prisma migrate deploy` vid `npm start`
│   └── seed.js              # Kategorier, produkter + admin via ADMIN_EMAIL/PASSWORD (engångs, inte vid varje deploy)
├── public/                  # Statiska filer, PWA-output (workbox), manifest.json
├── src/
│   ├── app/                 # App Router: sidor + API
│   │   ├── admin/           # Admin UI: login, översikt, produkt-CRUD (ADM-001–003)
│   │   ├── api/admin/       # Skyddade admin-API:er (produkter, katalog, uploads)
│   │   ├── api/auth/        # Auth.js handlers
│   │   ├── api/categories/  # GET /api/categories
│   │   ├── api/occasions/   # GET /api/occasions
│   │   ├── api/products/    # GET /api/products och GET /api/products/[slug]
│   │   ├── bestall/         # Wizard: tillfälle → variant → varukorg
│   │   ├── kassa/           # Gästkassa + tacksida
│   │   ├── produkter/       # Produktlista med varukorg
│   │   ├── layout.tsx       # Root: CartProvider, lg:pl-56, CategoryNavRail (Suspense)
│   │   ├── page.tsx         # Startsida
│   │   └── globals.css      # Design tokens / Tailwind
│   ├── components/          # ProductCard, ProductGrid, CartSummary, SiteHeader, CategoryNavRail, Admin*
│   ├── middleware.ts        # Skyddar /admin och /api/admin
│   └── lib/
│       ├── auth.ts / auth.config.ts # Auth.js Credentials (admin) + edge-config
│       ├── api-contract/    # DTO-typer + validering (types, order, product)
│       ├── core/
│       │   ├── repositories/ # Product, Category, User + Prisma-implementationer
│       │   ├── services/     # ProductService, AdminAuthService, CategoryService + factory
│       │   └── types/        # Domänmodell (t.ex. ProductWithCategory, User)
│       ├── cart-context.tsx  # Client-side varukorg (React Context)
│       ├── db.ts             # Prisma singleton
│       ├── demo-products.ts  # Fallback när DB saknas eller är tom
│       └── demo-categories.ts # Fallback för kategorimeny om /api/categories saknar DB
├── tests/
│   ├── e2e/                 # Playwright (startsida, admin, wizard, checkout)
│   └── unit/                # Vitest (services, admin API, validering m.m.)
├── next.config.ts           # Bilder (Unsplash), PWA-wrapper
└── package.json
```

## Dataflöde: produkter

1. Klienten (`ProductGrid`) hämtar `GET /api/products`.
2. Routen `src/app/api/products/route.ts` anropar `productService.getAllProducts()`.
3. `ProductService` använder `IProductRepository` (implementation: `PrismaProductRepository`).
4. Repository läser via `prisma` från `src/lib/db.ts`.
5. Svar mappas till `ProductDto` (ISO-datumsträngar) enligt `src/lib/api-contract/types.ts`.

Om databasen saknas eller anrop misslyckas returneras tom lista; `ProductGrid` faller då tillbaka på `demo-products.ts`.

## Dataflöde: tillfällen (wizard)

1. `OrderWizard` hämtar `GET /api/occasions` tillsammans med produkterna.
2. Routen `src/app/api/occasions/route.ts` anropar `occasionService.getAllOccasions()`.
3. `OccasionService` använder `IOccasionRepository` (`PrismaOccasionRepository`).
4. Vid fel/tom DB används `demo-occasions.ts`. Produkter kopplas via sluggar i `Product.occasions`.

## Dataflöde: kategorier (meny)

1. `SiteHeader` (mobil) och `CategoryNavRail` (`lg+`) hämtar `GET /api/categories`.
2. Routen `src/app/api/categories/route.ts` anropar `categoryService.getAllCategories()`.
3. `CategoryService` använder `ICategoryRepository` (`PrismaCategoryRepository`).
4. Vid fel/tom DB används `demo-categories.ts` i API-svaret så menyn alltid har innehåll i utveckling.

## Navigation och layout

- **`SiteHeader`:** gemensamt sidhuvud (accent); **hamburger** under Tailwind-brytpunkt **`lg`** med utfällbar kategorilista.
- **`CategoryNavRail`:** endast **`lg` och större** – fast **högerpanel** i varma toner (inte samma röda som headern), landmark `aria-label="Butiksmenyn"`.
- **`layout.tsx`:** `body` har **`lg:pr-56`** så huvudinnehåll inte skymms av panelen. `CategoryNavRail` ligger i **`Suspense`** p.g.a. `useSearchParams` (aktiv länk för `?kategori=`).
- **`/produkter`:** serverläser `searchParams.kategori` och skickar in i `ProductGrid` för filtrering.

## Datamodell (Prisma – översikt)

| Modell | Syfte |
|--------|--------|
| **`Category`** | Produktkategori i butiken (t.ex. Dirac, Baatis). Varje `Product` har exakt en `categoryId`. |
| **`Occasion`** | Tillfälle i wizarden (t.ex. Vardag, Festligt). Katalog som kan utökas; `Product.occasions` lagrar matching sluggar. |
| **`Product`** | Grundprodukt: namn, slug, pris (öre), kategori, lagerflagga m.m. |
| **`ProductVariant`** | **Variant** av samma produkt för kläd-dimensioner: valfria fält `style`, `color`, `size`, `material`, valfri `sku`, valfritt eget `priceCents` (annars ärvs pris från `Product` i affärslogik). En produkt kan ha **noll eller många** varianter – wizarden (`/bestall`) ska utgå från unika värden i dessa rader när den byggs ut (se `docs/BACKLOG.md`, EA-015). |
| **`Order` / `OrderItem`** | Beställning och orderrader. `OrderItem` har alltid `productId`; **`productVariantId` är valfri** så man kan låsa vilken färg/storlek/stil som köptes. |

**Skilj på:** *kategori* (vad för slags vara det är) vs *variant* (hur just den sälbara raden ser ut).

## Varukorg och beställning (nuläge)

- **Varukorg:** `CartProvider` i `layout.tsx`. Tillstånd endast i minnet (ingen localStorage/DB). Varukorgsrader använder ännu i huvudsak **`ProductDto`** utan variant-id – koppling till `ProductVariant` kommer med wizard/kassa-arbete.
- **Kassa:** Formulär samlar kunduppgifter; **persistens av order i DB** sker när `POST /api/orders` och kassan är kopplade (backlogg EA-002–EA-003).
- **Databas:** `Order`, `OrderItem`, `ProductVariant` finns i schemat. Lokalt: `npm run db:push` eller `npm run db:migrate`. Produktion: `npm start` kör `prisma migrate deploy`. Sidor och API som läser Prisma renderas vid request (`force-dynamic`) så `next build` inte kräver nåbar databas.

## API-kontrakt

Delade typer ligger i `src/lib/api-contract/`. När nya endpoints läggs till: definiera DTO här först, implementera route + tjänst, använd samma typer i klienten.

## Tester

| Plats | Syfte |
|-------|--------|
| `tests/unit/product.service.test.ts` | ProductService mot mockat repository |
| `tests/unit/order.service.test.ts`, `tests/unit/order.api.test.ts` | Orderberäkning och validering av order-payload |
| `tests/unit/category.service.test.ts` | CategoryService mot mockat repository |
| `tests/unit/occasion.service.test.ts` | OccasionService mot mockat repository |
| `tests/unit/wizard.test.ts` | Wizardsteg: tillfälle, varianter, tomt sortiment |
| `tests/e2e/home.spec.ts` | Startsida, API products/categories, vänster sidopanel på stor skärm |
| `tests/e2e/admin.spec.ts` | Admin login, navigation, skapa produkt |
| `tests/unit/admin-auth.service.test.ts` | AdminAuthService credentials |
| `tests/unit/admin.products.route.test.ts` | Admin produkt-API |

Kör: `npm run test` respektive `npm run test:e2e` (kräver `npx playwright install` första gången). Playwright startar dev-server på **port 3030** som standard (se `playwright.config.ts`) så den inte krockar med manuell `npm run dev` på 3000.

## Miljövariabler

- `DATABASE_URL` – PostgreSQL-anslutningssträng (se `.env.example`).
- `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` – admin-inloggning (Epic B).

---

## Var du står och väg framåt (checklista)

**Redan på plats:** kundwebb (Epic A), plus **admin** (ADM-001–003): Auth.js Credentials, `/admin`, produkt-CRUD via `/api/admin/products`.

**Naturliga nästa steg (prioritera efter behov):**

1. **ADM-004** – blogg/sidtexter när scope bestäms.
2. **Kategori-CRUD** i admin (valfritt tillägg till ADM-003).
3. **Kundauth** – enligt `docs/AUTH-FORSTUDIE.md` (separat från admin).
4. **Epic C** – skarp drift, startas separat: **Railway-testdeploy nu** (EA-020, publik https-URL från Railway, ingen egen domän krävs ännu). Bygget ska klara onåbar databas (EA-034). Produktionshost och domän är ett senare beslut (EA-022). Brevo (EA-018) är fortfarande `todo`.

Uppdatera denna fil när nya mappar eller lager tillkommer.
