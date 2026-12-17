# Förstudie: inloggning och orderhistorik (EA-011)

**Status:** klar som förstudie (ingen auth-kod i denna ticket).  
**Beslut 2026-12-13:** kundkonto / kundinloggning **implementeras inte** tills vidare (kanske aldrig). Gästkassa + orderbekräftelse via e-post räcker. Motivering: undvik kontoansvar om kundkonton skulle kapats. Dokumentet behålls som historik om behovet skulle återkomma.  
**Omfattning (förstudien):** kundkonto + egen orderhistorik. Admin-inloggning hör till Epic B (`ADM-001`) och hålls separat.

## Nuvarande läge

- Kassan är **gästflöde**: namn, e-post, adress (telefon valfritt) sparas på `Order`.
- Det finns **ingen** `User`/`Account`-modell, ingen session och ingen skyddad kundyta.
- Orderbekräftelse går till `customerEmail` (Mailpit lokalt / SMTP).
- Ordernummer syns på tacksida; återbesök har ingen självservice att lista tidigare köp.

Gästkassan ska **fortsätta fungera** även om kundkonto införs senare (konto är tillval, inte krav för köp).

## Målbild (kund)

1. Skapa konto / logga in (e-postbaserat).
2. Se **mina ordrar** (status, rader, totalsumma, betalningsmetod).
3. Ev. koppla en gästorder till kontot i efterhand (samma e-post + verifiering).
4. Utloggning och grundläggande kontosäkerhet.

Utanför Epic A-kärnan (kan vänta): sparade adresser, favoriter, returer, lösenordsbyte-UI mer än minimum.

## Alternativ (leverantör)

| Alternativ | Fördelar | Nackdelar | Passar oss? |
|------------|----------|-----------|-------------|
| **Auth.js (NextAuth v5)** | Öppen källkod, App Router, Prisma-adapter, credentials + OAuth/magic link, kontroll i eget DB | Mer eget underhåll (session, CSRF, e-postflöden) | **Ja – rekommenderat** |
| **Clerk** | Snabb UI, bra DX | Extern SaaS, kostnad vid skala, data utanför vår Postgres | Möjligt om tid kritisk; sämre fit med “liten alltid-på-server” |
| **Supabase Auth** | Generös free tier | Extra stack utöver befintlig Prisma/Postgres | Overkill för en butik |
| **Egen JWT + bcrypt** | Maximal kontroll | Hög risk (säkerhet, återställning, session) | **Nej** |

### Rekommendation

**Auth.js (Auth.js / NextAuth v5) med Prisma-adapter** och i första hand **magic link (e-post)** eller e-post + lösenord.

- Samma Postgres som ordrar → enkel koppling `User` ↔ `Order`.
- Ingen ny SaaS-beroende inför Epic C-hosting.
- Magic link återanvänder befintlig mailväg (`SMTP_*` / Mailpit).
- OAuth (Google m.m.) kan läggas till senare utan att byta modell.

Admin (`ADM-001`) bör använda **separat** roll/guard (t.ex. `role: ADMIN`) eller egen provider-konfiguration – inte samma “kund inloggad”-cookies utan auktoriseringskontroll.

## Datamodell (förslag)

Utöka Prisma (konceptuellt; implementeras i senare ticket):

```prisma
model User {
  id            String    @id @default(cuid())
  email         String    @unique
  name          String?
  emailVerified DateTime?
  image         String?
  role          UserRole  @default(CUSTOMER)
  accounts      Account[]
  sessions      Session[]
  orders        Order[]
  createdAt     DateTime  @default(now())
  updatedAt     DateTime  @updatedAt
}

enum UserRole {
  CUSTOMER
  ADMIN
}

// Account + Session enligt Auth.js Prisma-adapter

model Order {
  // ... befintliga fält ...
  userId String?
  user   User?   @relation(fields: [userId], references: [id], onDelete: SetNull)

  @@index([userId])
  @@index([customerEmail])
}
```

- Gästorder: `userId = null`, `customerEmail` som idag.
- Inloggad checkout: sätt `userId` + spegla e-post/namn från session.
- **Claim:** inloggad användare med samma e-post kan knyta äldre gästordrar efter e-postverifiering (undvik att visa ordrar enbart på matchande sträng utan proof).

## API- och lagerkontrakt (förslag)

Följ befintlig arkitektur: route → service → repository. Inga Prisma-anrop i routes/komponenter.

| Endpoint (utkast) | Syfte | Auth |
|-------------------|--------|------|
| `GET /api/me/orders` | Lista inloggad kunds ordrar (DTO) | Session krävs |
| `GET /api/me/orders/[id]` | Orderdetalj | Session + ägarskap |
| Auth.js routes (`/api/auth/[...nextauth]`) | Login/logout/callback | Bibliotek |

DTO:er i `src/lib/api-contract/` (t.ex. `CustomerOrderDto` med id, status, totalCents, createdAt, items). Frontend-sida t.ex. `/konto` och `/konto/ordrar`.

Services: `CustomerOrderService` som filtrerar på `userId` (aldrig lita på klientens user-id).

## UX-skiss

- Header: “Logga in” / “Mitt konto” när session finns.
- `/konto`: enkel översikt + länk till ordrar.
- `/konto/ordrar`: lista; klick → detalj (status, rader, belopp).
- Kassa: oförändrad för gäst; om inloggad, förifyll namn/e-post.
- Ingen orderhistorik utan inloggning (undvik “ange ordernummer + e-post”-yta i v1 om magic link finns – den täcker återkomst).

## Säkerhet och integritet

- Session-cookies: `httpOnly`, `secure` i produktion, SameSite enligt Auth.js-defaults.
- Auktorisering på varje `me`-endpoint (ownership check).
- Rate-limit på magic-link-utskick (skydda SMTP och inbox-flood).
- GDPR: konto raderas → anonymisera eller koppla loss ordrar (`userId` null, behåll bokföringsfält enligt policy).
- Hemligheter: `AUTH_SECRET`, SMTP, OAuth-klienter – aldrig i klientbundlar.
- Skilj **kundsession** från **admin**; admin-UI får inte öppnas med enbart kundroll.

## Teststrategi (när implementation startar)

Backloggens “Unit + E2E” gäller **implementationsstories**, inte denna förstudie.

| Lager | Exempel |
|-------|---------|
| Unit | Ownership-regler i `CustomerOrderService`; DTO-validering; “gästorder claim”-regler |
| API | `GET /api/me/orders` → 401 utan session; 200 med fixture-user; ingen läckage mellan users |
| E2E | Logga in (testprovider eller magic-link-stub) → se order skapad under kontot; utloggad får inte `/konto/ordrar` |

Lokal test: Auth.js credentials/test-provider eller mockad session i Playwright; undvik riktiga OAuth-konton i CI.

## Avgränsning mot andra epics

| Ticket | Relativt EA-011 |
|--------|-----------------|
| Epic A gästkassa / betals / mail | Oförändrade; auth är tillägg |
| `ADM-001`–`ADM-003` | Egen admin-yta; kan återanvända Auth.js + `UserRole.ADMIN` |
| `EA-018` / `EA-020` | Produktion-SMTP och hosting behövs för skarpa magic links; lokalt räcker Mailpit (`EA-019`) |

## Föreslagna uppföljningsstories (ej startade här)

1. **AUTH-001** – Prisma `User`/`Account`/`Session` + Auth.js grund (magic link via befintlig mail).
2. **AUTH-002** – `GET /api/me/orders` (+ detalj) via service/repository + DTO.
3. **AUTH-003** – UI `/konto` och `/konto/ordrar`; header-länk.
4. **AUTH-004** – Kassa: förifyll från session; sätt `Order.userId` när inloggad.
5. **AUTH-005** (valfritt) – Claim av historiska gästordrar med samma verifierade e-post.

## Beslut att låsa innan kod

1. Magic link vs e-post+lösenord som primär metod.
2. Om OAuth (Google) ska finnas i v1.
3. Om gästorder-claim ingår i första leveransen.
4. Om admin delar Auth.js med `role` eller får separat lösning i `ADM-001`.

**Förstudiens arbetsantagande:** magic link först, inget OAuth i v1, claim som separat AUTH-005, admin delar Auth.js med `UserRole`.

## Definition of Done för EA-011

- [x] Denna förstudie dokumenterad under `docs/AUTH-FORSTUDIE.md`.
- [x] README och backlogg pekar hit.
- [ ] Implementation av AUTH-001+ – **utanför** EA-011.
