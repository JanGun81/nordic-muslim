# Backlogg – Östafrikansk Butik

Levande backlogg för iterativ utveckling. Uppdateras löpande.

## Arbetssätt

- Prioritering: `P1` (högst), `P2`, `P3`.
- Status: `todo`, `in progress`, `done`, `blocked`.
- Testförst: varje post ska börja med tester (unit/API/E2E beroende på typ).
- **Nya features → backlogg:** varje ny feature som byggs ska läggas till eller uppdateras i denna fil, även om den inte fanns här från början.
- Branch:
  - `feature/...` för implementation
  - `test/...` för testarbete

## Epics (fyra spår)

Arbetet delas i fyra epics. Kundwebben går först. Admin och skarp drift kommer när huvudfunktionaliteten finns på plats. Epic D är det som ska finnas innan första riktiga försäljningen som svensk webbutik. Epic D-posterna är framtida arbete och startas separat. Detaljer under admin-epic **förfines senare**.

### Epic A – Kundwebb (boutique för besökare)

Mål: komplett kundresa i webbappen – produkter, varukorg, beställning, betalning/leverans i den ordning backloggen anger. Tickets `EA-001` och uppåt hör till denna epic, utom de som står under Epic C eller Epic D.

**Epic A status (2026-12-06):** alla Epic A-poster i denna backlogg är `done` (inkl. EA-009 PWA-ikoner och EA-011 auth-förstudie). Nästa större spår är Epic B (admin) eller Epic C (skarp drift) – startas separat.

### Epic B – Admin (administrera webbappen)

Mål: skyddad yta där du kan sköta sortiment och ev. inlägg utan att röra kod. **Startas efter Epic A:s kärna** (orderflöde m.m. enligt din prioritering). Omfattning och uppdelning i mindre stories refinas löpande.

**Epic B status (2026-12-13):** ADM-001–010 `done`. Epic B admin + nyheter är klar.

| ID | Prioritet | Typ | Beskrivning | Tester först | Status |
|----|-----------|-----|-------------|--------------|--------|
| ADM-001 | P2 | Auth | **Inloggning/session för admin:** Auth.js (NextAuth v5) Credentials + JWT. `User`/`UserRole` i Prisma, `AdminAuthService`, middleware skyddar `/admin` och `/api/admin`. Seed via `ADMIN_EMAIL`/`ADMIN_PASSWORD`. | Unit + E2E | done |
| ADM-002 | P2 | Admin UI | **`/admin`-layout och navigation:** översikt, Produkter, Kategorier, Tillfällen, Logga ut, Till butiken. Login på `/admin/login`. Butikens kategorirail döljs. **Ingen publik Admin-länk** – ytan nås via bokmärkt `/admin`. `robots.txt` + `noindex`. | E2E | done |
| ADM-003 | P2 | CRUD | **Produkt-CRUD:** `create`/`update`/`delete` via repository+service, `POST/PATCH/DELETE /api/admin/products`, formulär under `/admin/produkter`. Tillfällen som kryssrutor från katalog. | API + Unit + E2E | done |
| ADM-004 | P2 | Innehåll | **Nyheter:** `NewsPost` CRUD i admin (`/admin/nyheter`), publik `/nyheter` + detalj, meny-länk, 3 senaste på startsida. Titel/slug/ingress/brödtext/bild/publicerad. Startsidan visar miniatyrbild och en linje mellan nyheterna. | Unit + E2E | done |
| ADM-005 | P2 | Admin UX | **Automatisk slug:** produkt-/kategori-/tillfälle-namn genererar slug (`slugFromName`); slug-fält dolt; förhandsvisning av webbadress. | Unit + E2E | done |
| ADM-006 | P2 | CRUD | **Kategori-CRUD:** admin-API `/api/admin/categories`, sidor `/admin/kategorier`, översiktslänk “Hantera kategorier”. | API + Unit + E2E | done |
| ADM-007 | P2 | CRUD | **Tillfälle-CRUD:** admin-API `/api/admin/occasions`, sidor `/admin/tillfallen`, översiktslänk “Hantera tillfällen”. | API + Unit + E2E | done |
| ADM-008 | P2 | Admin UX | **Bildval:** bibliotek `GET /api/admin/images` (filer under `public/images`), plus uppladdning `POST /api/admin/uploads` → `uploads/`. `accept=image/*`. Manuell URL valfritt. | Unit + E2E | done |
| ADM-009 | P2 | Admin UX | **Antal (lager):** `stockQuantity` på produkt; syns/redigeras i adminlista + formulär; **inte** i publikt API/`ProductDto`. | Unit + E2E | done |
| ADM-010 | P2 | Test | **E2E-städa testdata:** admin-E2E tar bort skapade poster i testet; Playwright `globalTeardown` rensar kvarvarande `E2E `/`e2e-`-prefix i DB. | E2E | done |
| EA-021 | P2 | UX | **Guiden «Hitta din look»:** rubriken ersätter «Steg för steg». Wizarden har ett eget steg **Storlek**. Flera storlekar på plagget visas som val. Bara storlekar i lager går att välja; övriga är utgråade med «slutsåld». | Unit + E2E | done |

## Nuvarande iteration

| ID | Prioritet | Typ | Beskrivning | Tester först | Status |
|----|-----------|-----|-------------|--------------|--------|
| EA-001 | P1 | Backend | Lägg till Prisma-modeller för `Order` och `OrderItem` | Unit + API | done |
| EA-002 | P1 | API | Skapa `POST /api/orders` via service/repository-lager | API + Unit | done |
| EA-003 | P1 | Frontend | Koppla `/kassa` till order-API (ersätt demo-submit) | Unit + E2E | done |
| EA-004 | P1 | E2E | BDD-scenario: lyckad beställning från varukorg till tacksida | Playwright | done |
| EA-017 | P2 | Branding | **Nordic Muslim:** rubrik "Nordic Muslim", sortimentsrad "Baati · Dirac · Macwiis · Khamis · klänningar & mer" i header/metadata/manifest/PWA. Startsida (hero, footer, populära kategorier) och `demo-categories` justerade. README + `docs/CHANGELOG.md`. Kategorirail **vänster** (`lg:pl-56`). E2E `home.spec` följer ny copy. *Nästa steg:* seed/DB-kategorier i linje med nya chips. | E2E + manuell | done |

## Nästa iteration

Fokus efter P1-orderflödet: produktvyer **och** beställningswizarden på `/bestall` (EA-008–EA-015). **EA-016** och **EA-007** (grunden för kategorimeny/filter) är klara – se nedan.

### Wizard `/bestall` – önskat flöde (översikt)

0. **Tomt sortiment (EA-014):** om det **inte finns några produkter alls** (ingen rader i utbudet som wizarden kan bygga på): visa endast meddelandet **"Väntar på fler produkter"** och en **Tillbaka**-knapp som leder till **startsidan** (`/`). Ingen wizard-steglista i det läget.
1. **Steg 1 (EA-008):** arrangemang (t.ex. Vardag, Festligt, Natt, Bön); valbart endast om utbud finns, annars utgråat + t.ex. "Kommer snart".
2. **Steg 2 (EA-012):** val som beror på utbud – data hämtas från **`ProductVariant`** (EA-015): i första hand **stil** om det finns i data, annars **färg**; därefter **storlek**; **material** (eller fler dimensioner) kan läggas till senare. Exakt ordning och hoppade steg styrs av tillgängliga värden per produkt/arrangemang.
3. **Avslut (EA-013):** när sista obligatoriska valet är gjort: **Lägg i varukorg** → wizarden **stängs** / nollställs → användaren tillbaka till **början** (samma ingång som innan wizard, t.ex. tom wizard på `/bestall` eller redirect enligt slutlig UX – förfines).

| ID | Prioritet | Typ | Beskrivning | Tester först | Status |
|----|-----------|-----|-------------|--------------|--------|
| EA-005 | P2 | Frontend | Produktdetaljsida `produkter/[slug]` | Unit + E2E | done |
| EA-016 | P2 | Frontend | **Kategorimeny / navigation (klar):** `GET /api/categories`, `CategoryService` + repository. **Mindre än lg:** hamburger i `SiteHeader` med kategorilänkar. **lg och uppåt:** **vänster** sidopanel (`CategoryNavRail`, varma toner) – `layout.tsx` reserverar `lg:pl-56` (uppdaterat i EA-017). Startsidans "Populära kategorier" länkar till `/produkter?kategori=`. | E2E + Unit | done |
| EA-006 | P2 | API | `GET /api/products/[slug]` med DTO-kontrakt | API + Unit | done |
| EA-007 | P2 | Frontend | **Kategorifilter (klar i grunden):** `ProductGrid` filtrerar på `?kategori=<slug>`; meny driver valet. Ev. komplettering: filterchips/rad på själva produktsidan senare. | E2E + Unit | done |
| EA-008 | P2 | UX | Wizard **steg 1**: tillfällen från `GET /api/occasions` (`Occasion`-katalog). Aktiv endast om kopplat utbud finns; annars utgråat + "Kommer snart". Produkt↔tillfälle via `Product.occasions` (sluggar). Lägg till/ta bort tillfällen i seed/DB. | E2E + Unit | done |
| EA-012 | P2 | UX | Wizard **steg 2**: dynamiska val utifrån **`ProductVariant`** – **stil** om tillgänglig (annars nästa dimension), **färg**, **storlek**, ev. **material**. Endast värden som faktiskt finns i utbud ska vara valbara; övriga utgråade enligt samma princip som steg 1. | E2E + Unit | done |
| EA-013 | P2 | UX | Wizard **avslut**: efter sista valet – lägg konfigurerad rad i **varukorg**, stäng/nollställ wizard, användaren till **början** av flödet. | E2E + Unit | done |
| EA-014 | P2 | UX | `/bestall` vid **helt tomt produktutbud**: visa **"Väntar på fler produkter"** + **Tillbaka** till `/` (startsida). Gäller när API/demo saknar alla produkter. | E2E | done |
| EA-015 | P2 | Backend | **`ProductVariant`**: rader per produkt med valfria fält `style`, `color`, `size`, `material`, `imageUrl` (+ valfri `sku`, eget `priceCents` eller ärvt från `Product`). **`OrderItem.productVariantId`** valfri FK för att låsa köpt variant. API, seed och varukorg kopplade; wizard återstår. | Unit + API | done |

## Senare

| ID | Prioritet | Typ | Beskrivning | Tester först | Status |
|----|-----------|-----|-------------|--------------|--------|
| EA-009 | P3 | PWA | **`public/icon-192.png` och `public/icon-512.png`** (espresso/guld “NM”-ikon, maskable-säker zon). Genereras med `node scripts/generate-pwa-icons.mjs`. Refereras från `manifest.json`. | N/A | done |
| EA-010 | P2 | Payments | PayPal Checkout och Swish Handel i kassan. Order stannar `PENDING` tills capture/callback sätter `PAID`. Kräver `PAYPAL_*` respektive Swish-nummer, certifikat och `APP_URL` på https. | Unit | done |
| EA-011 | P3 | Auth | **Förstudie inloggning/orderhistorik** – se `docs/AUTH-FORSTUDIE.md` (klar). **Beslut 2026-12-13:** kundkonto / kundinloggning byggs **inte** (ev. aldrig) – gästkassa + ordermail räcker; undvik kontoansvar vid intrång. Admin-auth (ADM-001) påverkas inte. | N/A (förstudie) | done |
| EA-019 | P3 | Mail | **Lokal testmail (steg före skarp mailserver).** Mailpit via `docker compose`: SMTP på port 1025, webbinkorg på http://localhost:8025. Butiken pekar dit med `SMTP_HOST`, `SMTP_PORT` och `MAIL_FROM`. Bekräftelsen syns i inkorgen och lämnar inte maskinen. Utan de variablerna sparas texten i `mail-outbox/`. | Manuell | done |

## Medvetna icke-mål

- **Kundkonto / orderhistorik-inloggning:** nej tills vidare (kanske aldrig). Kassan förblir gästflöde. Motivering: minska yta för kontokapning och ansvar om kundkonton komprometteras. Admin-inloggning (Epic B) är separat och behålls.

## Epic C – Skarp drift

Mål: det som krävs när butiken lämnar den lokala testmaskinen. Hör inte till adminytan i Epic B. Swish behöver en publik https-adress som svarar direkt. Ordermailet är en separat tjänst.

**Epic C status (2026-12-19):** Railway-builden gick förbi `npm install` (EA-023) men föll vid prerender mot privat Postgres (EA-034). Nästa driftsteg är testdeploy på Railway (EA-020) med Railways publika https-URL. Produktionshost och egen domän är ett senare beslut (EA-022). EA-018 Brevo är fortfarande `todo`.

| ID | Prioritet | Typ | Beskrivning | Tester först | Status |
|----|-----------|-----|-------------|--------------|--------|
| EA-020 | P2 | Drift | **Railway-testdeploy.** **Beslut 2026-12-19:** publicera butiken på railway.com för test. Railway ger en publik https-URL; egen domän krävs inte ännu. Produktionshost väljs inte i den här posten. Bygget ska först gå igenom enligt EA-023 och EA-034. Efter merge: `DATABASE_URL` (privat host går bra i runtime), `AUTH_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `APP_URL` = Railway-https. `npm start` kör `prisma migrate deploy`. Seed (`npm run db:seed`) är ett engångssteg för katalog + admin – körs inte vid varje deploy. | Manuell | todo |
| EA-023 | P1 | Drift | **Railway-build: ren `npm install` och `npm run build`.** Railpack körde Node 26 + `npm install` och föll på ERESOLVE: `nodemailer@^10` mot next-auth peer `^7.0.7 \|\| ^8.0.5`. `nodemailer` är satt till `^8.0.5` (mailkoden använder samma `createTransport`/`sendMail`). `next build` kräver också giltiga admin-`Link` och att E2E-städfiltret inte är `as const`. Node 26 behövde inte pinnas. Ingen deploy i den här posten. | Manuell (ren install + build) | done |
| EA-034 | P1 | Drift | **Railway-build utan nåbar databas.** `next build` prerenderade `/nyheter` (och andra Prisma-rutter) och föll på `postgres.railway.internal` som bara finns i runtime. Sidor och API som läser databasen sätter `dynamic = "force-dynamic"`. `npm start` kör `prisma migrate deploy` så en tom databas får schema. Seed körs inte automatiskt (skulle skriva över katalog/varianter). | Unit + produktionsbuild mot onåbar `DATABASE_URL` | done |
| EA-022 | P3 | Drift | **Produktionshost och domän (senare beslut).** Inte nuvarande nästa steg. Möjligt val är **UpCloud i Stockholm**, alltid på, Next.js och PostgreSQL på samma server. Minsta vettiga plan är 1 processor och 2 GB minne, cirka 100 kr/månad inklusive moms. 2 processorer och 4 GB ligger runt 180 kr. Svenskt bolag med egna hallar (GleSYS) kostar mer för samma sak, ungefär 250–370 kr. Annan produktionshost kan väljas. Egen domän kan vänta tills dess. | Manuell | todo |
| EA-018 | P3 | Mail | **Brevo för orderbekräftelse i skarpt läge.** Gratis SMTP, 300 mejl per dygn, servrar i EU. Avsändare är butikens egen domän med SPF och DKIM. Test och produktion är två konton eller två avsändare hos samma leverantör. Lokal test är EA-019 (Mailpit), inte den här posten. | Manuell | todo |

## Epic D – Svensk webbutik

Mål: det som ska finnas innan första riktiga försäljningen till konsument i Sverige. Underlaget är checklistan för Nordic Muslim (orientering 2026-12-19, inte juridisk rådgivning). Gästkassa behålls. Kundkonto byggs inte. Hör inte till testdeploy i Epic C. Posterna nedan är `todo` och startas separat, inte i den här backloggändringen.

**Epic D status (2026-12-19):** EA-024–EA-033 är `todo`. Inget av detta är byggt.

| ID | Prioritet | Typ | Beskrivning | Tester först | Status |
|----|-----------|-----|-------------|--------------|--------|
| EA-024 | P1 | Innehåll | **Företagsuppgifter i sidfoten:** namn, organisationsnummer, adress, telefon och e-post lätt tillgängliga. Momsregistreringsnummer visas om butiken är momsregistrerad. Sidfoten visar i dag bara namnet Nordic Muslim och en kort text. | E2E | todo |
| EA-025 | P1 | Checkout | **Pris, frakt och leverans innan betalning:** priset visas som slutpris och det framgår om moms ingår. Frakt och leveranstid syns innan kunden betalar. I början av kassan syns betalsätten och eventuella leveransbegränsningar. Kassans knapp och totalsumma gör det tydligt att köpet innebär betalning. Kunden kan rätta sina uppgifter innan köpet. | E2E | todo |
| EA-026 | P1 | Innehåll | **Köpvillkor som går att spara:** betalning, leverans, ångerrätt (14 dagar), returkostnad, reklamation med gatuadress, och vart kunden kan vända sig vid tvist (till exempel Allmänna reklamationsnämnden). | E2E | todo |
| EA-027 | P1 | UX | **Ångerformulär och ångerfunktion på sajten:** standardformulär för ångerrätt finns tillgängligt. Ångerfunktionen är lätt att hitta (till exempel «ångra avtalet här»), fungerar **utan kundkonto** (order plus e-post räcker om det fungerar i praktiken) och ger ett mottagningsbevis som går att spara, med tidpunkt. Beviset betyder att meddelandet kommit fram, inte att returen redan är godkänd. | E2E | todo |
| EA-028 | P1 | Mail | **Sparbar orderbekräftelse:** kunden får bekräftelse i en form som går att spara, med beställda varor, pris inklusive skatter och avgifter, hur och när leverans sker, och villkoren för betalning. Ångerinformationen följer med om den inte redan getts i sparbar form. Att mejlet når kundens e-post i skarpt läge är EA-018. | Unit + E2E | todo |
| EA-029 | P1 | Innehåll | **Integritetstext som stämmer med gästkassan:** vem som är ansvarig, vilka uppgifter som sparas, varför, hur länge, vilka leverantörer som får del av dem, om uppgifterna lämnar EU/EES, och hur kunden kontaktar butiken. Rättigheterna är tillgång, rättelse, radering där det är möjligt, och klagomål hos IMY. Kunden ska få veta detta i kassan eller via en länk som syns där. En kort sida räcker. | E2E | todo |
| EA-030 | P1 | Backend | **Varaktigt underlag för betald order:** spara datum, ordernummer, kund, adress, rader med sparat varunamn, variant och antal, pris, betalsätt och betalningsreferens. Betalningsdatum sparas, inte bara när ordern skapades. Momsbelopp och fraktbelopp finns med om de tas ut. Betald order raderas inte; rättelse sker genom makulering eller en ny post så spåret finns kvar. Produkt som sålts finns kvar i underlaget även om den tas ur sortimentet. Spår av ånger, retur och återbetalning sparas så den ursprungliga försäljningen finns kvar. | Unit + API | todo |
| EA-031 | P1 | Admin | **Enkel orderlista i admin:** Jan kan hitta och läsa en order utan att gå in i databasen för hand. Underlaget kan tas fram under sparatiden. Det är en lista över ordrar, inte ett kundregister. | E2E | todo |
| EA-032 | P1 | Innehåll | **Fiberinnehåll på produktsidan:** fibersammansättningen syns för kunden före köpet. Plaggen är märkta på svenska. | E2E | todo |
| EA-033 | P1 | Drift | **Sparande och backup av orderunderlag:** databas och bokföringsunderlag har en bestämd plats och en backup som går att läsa under sparatiden. Platsen är förenlig med bokföringslagens krav på förvaring. | Manuell | todo |

### Kan vänta

Hör inte till första riktiga försäljningen. Kundkonto ligger redan under medvetna icke-mål och läggs inte till här.

- Nyhetsbrev och reklamutskick.
- Statistik- och reklamkakor. Då behövs också samtycke.
- Egen domän och slutlig produktionshost, så länge testdrift inte tar emot riktiga betalningar och riktiga kundordrar. När riktiga ordrar börjar sparas måste plats, backup och sparatid vara lösta (EA-033), även om domänen kommer senare (EA-022).
- Automatisk returhantering utöver ångerfunktionen och en rutin för att betala tillbaka.
- Koppling direkt till bokföringsprogram, om redovisningskonsulten tills vidare får underlagen på annat sätt som går att spara och läsa.

## Definition of Done (DoD)

En backloggpost är klar när:

1. Tester har skrivits före implementation.
2. Relevanta tester är gröna lokalt.
3. Kod följer arkitekturreglerna (API -> service -> repository).
4. Dokumentation/backlogg är uppdaterad vid behov.
5. Ändringen är pushad i rätt branch och redo för PR.
