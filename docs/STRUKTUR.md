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
│   ├── schema.prisma        # Category, Occasion, Product, ProductVariant, Order, OrderItem, User (PostgreSQL)
│   └── seed.js              # Exempelkategorier, 3 produkter + admin-användare
├── public/                  # Statiska filer, PWA-output (workbox), manifest.json
├── src/
│   ├── app/                 # App Router: sidor + API
│   │   ├── admin/           # Skyddad admin-yta (login, översikt, produkter)
│   │   ├── api/admin/       # Admin produkt-CRUD (kräver ADMIN-session)
│   │   ├── api/auth/        # Auth.js handlers
│   │   ├── api/categories/  # GET /api/categories
│   │   ├── api/occasions/   # GET /api/occasions
│   │   ├── api/products/    # GET /api/products och GET /api/products/[slug]
│   │   ├── bestall/         # Wizard: tillfälle → variant → varukorg
│   │   ├── kassa/           # Gästkassa + tacksida
│   │   ├── produkter/       # Produktlista med varukorg
│   │   ├── layout.tsx       # Root: ShopChrome (butikschrome / admin utan rail)
│   │   ├── page.tsx         # Startsida
│   │   └── globals.css      # Design tokens / Tailwind
│   ├── components/          # ProductCard, ProductGrid, CartSummary, SiteHeader, CategoryNavRail, admin/*
│   ├── middleware.ts        # Skyddar /admin (Auth.js)
│   └── lib/
│       ├── api-contract/    # DTO-typer + validering (t.ex. types.ts, order.ts, product.ts)
│       ├── auth.ts          # Auth.js + Credentials (Node)
│       ├── auth.config.ts   # Edge-säker auth-config till middleware
│       ├── core/
│       │   ├── repositories/ # Product + Category repositories + Prisma-implementationer
│       │   ├── services/     # ProductService, CategoryService + factory (index.ts)
│       │   └── types/        # Domänmodell (t.ex. ProductWithCategory)
│       ├── cart-context.tsx  # Client-side varukorg (React Context)
│       ├── db.ts             # Prisma singleton
│       ├── demo-products.ts  # Fallback när DB saknas eller är tom
│       └── demo-categories.ts # Fallback för kategorimeny om /api/categories saknar DB
├── tests/
│   ├── e2e/                 # Playwright (startsida, länkar, API)
│   └── unit/                # Vitest (ProductService, OrderService, order-API-validering m.m.)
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
| **`User`** | Admin (och framtida kundkonto). `role` = `CUSTOMER` \| `ADMIN`; admin loggar in med e-post + `passwordHash` via Auth.js. |

**Skilj på:** *kategori* (vad för slags vara det är) vs *variant* (hur just den sälbara raden ser ut).

## Varukorg och beställning (nuläge)

- **Varukorg:** `CartProvider` i `layout.tsx`. Tillstånd endast i minnet (ingen localStorage/DB). Varukorgsrader använder ännu i huvudsak **`ProductDto`** utan variant-id – koppling till `ProductVariant` kommer med wizard/kassa-arbete.
- **Kassa:** Formulär samlar kunduppgifter; **persistens av order i DB** sker när `POST /api/orders` och kassan är kopplade (backlogg EA-002–EA-003).
- **Databas:** `Order`, `OrderItem`, `ProductVariant` finns i schemat; kör `npm run db:push` när PostgreSQL är igång så tabellerna skapas.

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
| `tests/e2e/home.spec.ts` | Startsida, API products/categories, höger sidopanel på stor skärm |
| `tests/unit/product.api.test.ts`, `admin*.test.ts` | Admin produktvalidering, auth-helper, admin-API |
| `tests/e2e/admin.spec.ts` | Admin-login, navigation, skapa/ta bort produkt |

Kör: `npm run test` respektive `npm run test:e2e` (kräver `npx playwright install` första gången). Playwright startar dev-server på **port 3030** som standard (se `playwright.config.ts`) så den inte krockar med manuell `npm run dev` på 3000.

## Miljövariabler

- `DATABASE_URL` – PostgreSQL-anslutningssträng (se `.env.example`).
- `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` – admin-inloggning (Epic B).

---

## Var du står och väg framåt (checklista)

**Redan på plats:** startsida, produktlista med demo/DB-data och **filter via `?kategori=`**, **kategorimeny** (API + hamburger + vänster sidopanel på stor skärm), varukorg, gästkassa med tacksida och betalning (PayPal/Swish), repository-mönster för produkter och kategorier, GET `/api/products` och GET `/api/categories`, Prisma-modeller för order + produktvarianter (kör `db:push` mot Postgres), beställningswizard `/bestall`, order- och kategori-tester, PWA med ikoner, lokal Mailpit (`EA-019`), auth-förstudie (`docs/AUTH-FORSTUDIE.md`), grundläggande E2E.

**Naturliga nästa steg (prioritera efter behov):**

1. **Order i drift** – `POST /api/orders`, repository som skriver `Order`/`OrderItem`; koppla kassan till API:t (backlogg EA-002–EA-003).
2. **Betalning & leverans** – t.ex. Stripe/Klarna, fraktval (kan vara senare fas).
3. **Produktdetaljsida** – route `app/produkter/[slug]/page.tsx` + `GET /api/products/[slug]` (tjänsten har redan `getProductBySlug`).
4. **Wizard på `/bestall`** – steg-för-steg enligt backlogg EA-008–EA-014.
5. **PWA-ikoner** – `public/icon-192.png` och `public/icon-512.png` (klara, EA-009; se rot-README).
6. **Kundauth (valfritt)** – admin finns (Epic B ADM-001–003); kundkonto/orderhistorik enligt `docs/AUTH-FORSTUDIE.md` (EA-011).

Uppdatera denna fil när nya mappar eller lager tillkommer.
