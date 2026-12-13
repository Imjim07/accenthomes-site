# Accent Homes rebuild — Phase 0 plan

Status: **draft for Yeh's approval** · Phase 0 (audit and plan, no application code) · 2026-11-11

> **Blocker:** `DESIGN.md` is not in the repo (or anywhere on the Desktop). This plan covers architecture, data and booking logic, which don't depend on it. Phase 1 (visual foundation) cannot start until it is added. Every visual decision below says "per DESIGN.md" and has not been checked against it.
>
> The reference build has been cloned to `../deliotte-hotel` (Next 15.3, plain CSS, Poppins, tokens in `app/globals.css`, ~1,400 lines in total).

---

## 1. Current architecture (as found)

| Layer | What exists today |
|---|---|
| Public site | `accent-main/index.html`: one 7,465-line vanilla HTML/JS file with 10 languages, Firebase compat SDK v9, Paystack inline (live public key hard-coded), uploaded to Cloudflare Pages by hand. `index-redesign*.html` are uncommitted experiments. |
| Admin | `accent-main/accent-admin.html`: 3,215 lines. Firebase Auth plus an `admin` custom claim. Writes listings, blocks, settings and gallery **directly from the browser** (Firestore rules allow it for admins). Cloudinary **unsigned** upload preset (`df5uashml`, folder `accent-homes/listings`). |
| Backend | `functions/index.js`: Cloud Functions Gen 1, Node 20, project **`lekki-haven-b573c`**. It has 13 HTTP functions, a Firestore trigger (`notifyEnquiry`) and a scheduled function (`sendCheckoutEmails`, 09:00 UTC daily). |
| Email | **Resend**, already sending from `noreply@accenthomesltd.com`, so the domain is presumably verified there. |
| Payments | Paystack. The **browser** opens the transaction with a client-made ref `AH-<Date.now()>` and amount. The server only verifies *after* payment (`createBooking`). No webhook. No hold. |
| Earlier rewrite | `accent-nextjs/`: untracked. Next **16**, **Pages Router**, **Tailwind**, framer-motion. It contradicts the fixed decisions, so I'll treat it as a reference only (see Q3). It contains a `.env.local` (gitignored). |

### ⚠️ Spark plan vs reality
The brief says the Firebase project is on **Spark (no Cloud Functions)**. But this project deploys HTTP, Firestore-trigger and scheduled Cloud Functions, and all of those **require Blaze**. Either the project is on Blaze today, or it was downgraded and the functions are no longer running. **This needs confirming (Q1).** The plan below works on either plan: everything moves to Next.js/Workers and nothing new depends on Cloud Functions.

### Current Firestore data model

| Collection | Shape (relevant fields) | Notes |
|---|---|---|
| `listings/{autoId}` | `name, location, bedrooms (string!), priceNight, priceMonth, cautionDeposit, cautionLarge, maxGuests, description, photos[] (string or {url,label}), image, amenities[] (string or {icon,label,description}), available: bool, status: 'available'/'booked'/'unavailable'` | Money is in **naira** (not kobo). No slug. |
| `listings/{id}/blocks/{autoId}` | `startDate, endDate (YYYY-MM-DD), reason, createdBy, createdAt` | Admin-blocked ranges. |
| `listings/{id}/booked_ranges/{bookingId}` | `checkIn, checkOut` | Public, no-PII copy of confirmed bookings for the calendar. |
| `bookings/{autoId}` | `aptId, aptName, location, checkIn, checkOut, guests, nights, rent, caution, total (naira), guestName, guestEmail, guestEmail_canon, guestPhone/phone (inconsistent), paystackRef, linkedUid, guestUid, status ('confirmed'/'cancelled'/'pending'), createdAt, cancelledAt`; backfills also have `adminBackfill, adminUid, adminBackfillNotes, computedTotalAtBackfill` | The guest-facing "reference" is either the Paystack ref or the first 8 chars of the doc ID. |
| `incomplete_payments` | Copy of the pending payload, written by the browser after payment | Rules let **anyone** create documents here. |
| `pending_bookings`, `booking_rate_limits`, `email_otps`, `view_rate_limits` | OTP / rate-limit state | Not used by the new design. |
| `guestProfiles/{uid}` | Profile, `phoneVerified`, … | Guest accounts are being dropped. |
| `settings/{siteConfig, siteStats, maintenance, hostCard}` | Address, email, view counts, maintenance flag | |
| `inquiries`, `testimonials`, `gallery`, `neighbourhood`, `lagos_interest` | Content | `testimonials` are unverified (see §4.4). |
| `security_logs`, `admin_audit_log`, `ipLogs` | Logs | |
| `admins/{uid}` | Exists in rules (console-managed) | Alongside the `admin` custom claim. |

### Bugs and risks in the current system that the rebuild fixes
1. **A whole apartment becomes unbookable after any one booking.** `createBooking` sets `listings/{id}.status='booked', available=false` and later rejects every booking while that flag is set. It is only cleared on cancellation. Availability really lives at listing level, not per night.
2. **Same-day turnover is blocked.** The overlap test uses `checkOut >= checkIn`, so a guest can't check in on the day another checks out. (Q8)
3. **Pay first, reserve after.** Two guests can both pay for the same nights. The loser gets an automatic refund attempt, which can fail silently.
4. The browser sets the Paystack amount. The server verifies it afterwards, which is correct, but the guest is charged before that check.
5. `incomplete_payments` can be spammed by anyone.
6. Business facts (address, phone, check-in times, T&C) are hard-coded in email HTML.
7. CORS is `*` on all functions.

---

## 2. Proposed architecture

```
Browser ──► Cloudflare Worker (Next.js 15 via @opennextjs/cloudflare)
              ├─ RSC pages (public, ISR-style caching for listings)
              ├─ Server actions / route handlers
              │     ├─ Firestore REST API  (service-account JWT signed with jose)
              │     ├─ Paystack REST       (secret key, server only)
              │     ├─ Resend REST         (email)
              │     └─ Cloudinary          (signed uploads for admin)
              ├─ /api/paystack/webhook     (HMAC-SHA512 verified)
              └─ scheduled() handler       (Cron Triggers → jobs)
Firebase Auth (client SDK, admin login only) → ID token → httpOnly session cookie
```

- **App location:** a new `web/` directory at the repo root (Q3). The old `accent-main/` and `functions/` stay untouched and live until cut-over.
- **Rendering:** RSC by default. Client components only for the date picker, checkout form, menu, gallery and admin forms.
- **Styling:** tokens in `app/globals.css` (from the reference, adjusted per DESIGN.md) + CSS Modules. No Tailwind.
- **Server-only modules** (`server-only` import guard): `lib/firestore`, `lib/paystack`, `lib/email`, `lib/auth`, `lib/pricing`, `lib/availability`.
- **Validation:** hand-written type guards. No zod unless you approve it (§7 lists the dependencies).

### Verification 1: does `firebase-admin` run on Workers with `nodejs_compat`?
**Finding: don't rely on it.** `firebase-admin`'s Firestore client is `@google-cloud/firestore`, which speaks **gRPC** over HTTP/2 via `@grpc/grpc-js`. Workers can't open the raw sockets it needs, even with `nodejs_compat`. Its package size (~10 MB+) also threatens the Worker bundle limit (3 MiB on the free plan, 10 MiB on paid). Community packages that make Firebase work on Workers all do it by **replacing** the SDK with the REST API, which confirms the problem. Auth's `verifyIdToken` might load, but there's no point pulling in the SDK just for that.

**Decision (pending a 30-minute spike in Phase 1 to confirm on `wrangler dev`):**
- **Firestore:** a small typed wrapper over the Firestore REST v1 API (`documents.get/batchGet/runQuery/commit/beginTransaction`). Auth uses an OAuth access token from a service-account JWT signed with **`jose`** (RS256 via WebCrypto). It is cached in module scope for ~55 minutes.
- **ID-token verification:** `jose.jwtVerify` against Google's securetoken JWKS (`https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com`). Checks `iss`, `aud` = project id, `auth_time`, `exp`.
- **Admin session:** after login the client posts its ID token, and the server exchanges it for a **Firebase session cookie** through the Identity Toolkit REST endpoint `projects/{id}:createSessionCookie` (14 days, httpOnly, Secure, SameSite=Lax). Every admin request and server action verifies the cookie (JWKS at `…/publicKeys` for session cookies) **and** checks `admins/{uid}` exists. Re-checking the allowlist means removing someone's access takes effect immediately.

### Verification 2: email provider
**Recommendation: Resend.** It is already integrated. `accenthomesltd.com` is presumably already verified there, so there are no new DNS changes. It is a plain `fetch` API (works on Workers) with a free tier of **3,000 emails/month, 100/day**. At this business's volume (≈4 emails per booking) that covers ~25 bookings a day.
Alternatives: **Cloudflare Email Service** (native Workers binding, but sending needs Workers Paid and was in public beta in 2026) or **Brevo** (300/day free, heavier API). **You choose (Q2).**

### Cloudflare plan note
Workers **Free** gives 10 ms CPU per request and a 3 MiB bundle. Next.js SSR plus RS256 signing will probably exceed both, because Next.js apps built with OpenNext commonly go past the free bundle limit. **Workers Paid ($5/month)** gives 30 s CPU and a 10 MiB bundle. I'll measure in the Phase 1 spike, but please budget for Paid (Q4).

---

## 3. Proposed data model

All money is stored as **integer kobo** in new fields. Dates are `YYYY-MM-DD` strings in **Africa/Lagos** time. Timestamps are Firestore timestamps.

```
apartments/{apartmentId}           # keep existing listing IDs as apartmentId
  slug, name, location, bedrooms:number, maxGuests,
  nightlyRateKobo, cautionKobo, cautionLargeKobo?, cautionLargeAboveGuests?,
  cleaningFeeKobo?, minNights?, description, amenities[{key,label}],
  photos[{publicId, alt, width, height}], active:bool, sortOrder,
  createdAt, updatedAt, legacy:{ priceMonth, image, status, available }

nights/{apartmentId}_{YYYY-MM-DD}  # one doc = one occupied night
  apartmentId, date, kind:'booking'|'block', bookingId?, blockId?,
  holdExpiresAt?   # copied from booking while pending; null once confirmed

bookings/{bookingId}               # bookingId = reference, e.g. AH-7K3Q9P
  reference, apartmentId, apartmentName (snapshot), checkIn, checkOut, nights,
  guests, guest:{name, email, emailLower, phone},
  price:{nightlyRateKobo, nightsSubtotalKobo, cautionKobo, cleaningFeeKobo, totalKobo, currency:'NGN'},
  status:'pending_payment'|'confirmed'|'expired'|'cancelled'|'needs_attention'|'checked_out',
  holdExpiresAt, paystack:{reference, accessCode, transactionId, paidKobo, paidAt, channel},
  guideTokenHash?, guideSentAt?, reviewTokenHash?, reviewTokenExpiresAt?, reviewRequestedAt?, reviewSubmittedAt?,
  confirmationSentAt?, createdAt, updatedAt, source:'web'|'admin'|'migrated',
  legacy?:{ docId, paystackRef, total, rent, caution, ... }   # migrated only

blocks/{blockId}                   # admin-blocked ranges (source of truth for the UI)
  apartmentId, startDate, endDate (exclusive), reason, createdBy, createdAt

reviews/{reviewId}
  bookingId, apartmentId, guestFirstName, rating(1–5), body, stayMonth,
  status:'pending'|'approved'|'rejected', createdAt, moderatedBy?, moderatedAt?

guides/{apartmentId}               # plus guides/_default for shared sections
  directions, checkInSteps[], wifi:{network,password}, houseRules[],
  caretaker:{name, phone, whatsapp}, localPicks[{name, note, phone?, url?}],
  checkOutSteps[], updatedAt, updatedBy

admins/{uid}        email, name, addedAt            # allowlist (already exists)
settings/booking    checkInTime, checkOutTime, minNights, holdMinutes:15,
                    cautionPolicy, cancellationPolicy, currency
settings/contact    phone, whatsapp, email, address
rateLimits/{hash}   count, windowStart          # only if the Workers rate-limit binding isn't used
webhookEvents/{paystackEventId}   receivedAt, type   # idempotency log
```

Firestore rules for the new collections: **deny all client access.** All reads and writes go through the server using the service account. The admin portal no longer writes Firestore from the browser.

---

## 4. How each requirement is met

### 4.1 Booking and payment rules (§4 of the brief)

| # | Rule | Implementation |
|---|---|---|
| 1 | Server-side prices | `lib/pricing.ts`: a pure `quote(apartment, settings, checkIn, checkOut, guests)` function. The browser sends only `apartmentId, checkIn, checkOut, guests, guest details`. The quote is computed again when the booking is created and stored on it. The Paystack amount always comes from `booking.price.totalKobo`. Unit-tested. |
| 2 | No double bookings | `createBooking` runs one Firestore **transaction** (REST `beginTransaction` → `batchGet` the N night docs → `commit`). A night is free if its doc is missing, or it is a `booking` whose `holdExpiresAt < now` and whose booking is still `pending_payment`, so expired holds are reclaimed even if the cron is late. The commit writes the booking plus every night with `currentDocument` preconditions (`exists:false`, or `updateTime` = the time read). If anyone else touched a night, the commit fails. **Two concurrent guests: one commit wins, the other gets a 409 "dates just taken".** Blocks write night docs the same way, and admins can't block nights that hold a booking. |
| 3 | 15-minute holds | The booking starts as `pending_payment` with `holdExpiresAt = now+15m`. **Cron every 5 min** queries `status=='pending_payment' && holdExpiresAt < now` and, in a transaction per booking, deletes its nights (only those still pointing at it) and sets `status:'expired'`. Correctness doesn't depend on the cron (see row 2). |
| 4 | Payment confirmation | The server calls Paystack `transaction/initialize` with `reference = bookingId`, `amount = totalKobo`, `currency NGN`, `callback_url = /booking/confirm?ref=…`, `metadata.bookingId`. The guest goes to Paystack checkout (redirect; inline popup optional). Confirmation only via (a) `POST /api/paystack/webhook`, where the signature is HMAC-SHA512 of the **raw body** computed with WebCrypto and compared in constant time, or (b) the server calling `transaction/verify/{ref}` when the guest lands on the callback page. The redirect alone never changes state. |
| 5 | Idempotency | One `confirmPayment(reference, paystackData)` function is used by both paths. Inside a transaction: if the booking is already `confirmed`, do nothing. Check `paid amount == totalKobo` and `currency == 'NGN'`, otherwise mark `needs_attention`. Then `confirmed`, clear `holdExpiresAt` on the nights. Webhook event IDs are logged in `webhookEvents` to drop exact replays early. The confirmation email is sent only by the call that actually changed the state (tracked with `confirmationSentAt`). |
| 6 | Late payment | If the booking is `expired` when payment arrives, try to re-acquire its nights in the same transaction. If they are free, confirm normally. If any are taken, set `needs_attention`, email admins, and **do not touch the nights**. The confirm page shows: "Your payment was received but your dates were released before it completed. Our team will contact you within … to rebook or refund." Refunds stay **manual by admin**: no automatic refund call. |
| 7 | References | `AH-` + 6 characters from a 31-symbol alphabet with no look-alikes (`23456789ABCDEFGHJKMNPQRSTUVWXYZ`), drawn from `crypto.getRandomValues`. That's ~887M combinations. Uniqueness is guaranteed because the reference is the document ID, created with `exists:false` and retried on collision. |
| 8 | Tokens | 32 random bytes, base64url in the link. Only the SHA-256 hash is stored on the booking. Review tokens: single-use (`reviewSubmittedAt` set in the same transaction as creating the review) and expire after 30 days. Guide tokens are valid until 7 days after check-out (Q10). |
| 9 | `/booking` lookup | A server action with the reference and email. It is rate-limited by the **Workers Rate Limiting binding** (e.g. 5 per minute per IP) or a Firestore fallback. "Not found" and "wrong email" give the same response with similar timing (always do the read, compare in constant time). It shows status, dates and apartment, but no payment details. |

### 4.2 Guest flow (no accounts)
`/apartments/[slug]` → date picker (blocked nights come from a server call returning only dates, no PII) → live server quote → `/checkout` form (name, email, phone, guests, accept terms) → server action `createBooking` (hold) → redirect to Paystack → `/booking/confirm?ref=` (server verify, then show the result) → confirmation email with the reference, details and **guide link**.

### 4.3 Guest guide
`/guide/[token]`: hash the token, look up the booking, render `guides/{apartmentId}` merged with `guides/_default`, `noindex`, `Cache-Control: private, no-store`. The **confirmation email includes the link** (brief §2). The **48-hour cron** re-sends it as a pre-arrival reminder.

### 4.4 Reviews
**Daily cron** (≈10:00 WAT): bookings `confirmed` with `checkOut == yesterday` and no `reviewRequestedAt` → generate a token and email the link. `/review/[token]`: rating plus text, creates the review as `pending`. Admin approves or rejects. Apartment pages show the average and the list **only when ≥ 3 reviews are approved**. Existing `testimonials` are unverified, so they **won't** be migrated into `reviews` (Q11).

### 4.5 Admin and owner dashboard
`/admin/login` (Firebase Auth email/password, client SDK only) → session cookie. Middleware redirects unauthenticated users, and **every** server action and route handler calls `requireAdmin()` again (cookie + `admins/{uid}`).
- **Dashboard:** bookings and revenue this month (sum of `price.totalKobo` minus caution? Q12), occupancy % per apartment (confirmed nights ÷ nights in the month, from `nights`), upcoming check-ins (next 14 days), `needs_attention` alerts. All numbers come from one query module so they **match the bookings list exactly**, with a test that cross-checks them.
- **Bookings:** list, filter, detail, cancel (releases nights), mark checked-out, resend email, add a manual booking (replaces "Recover Booking" and uses the same night transaction).
- **Apartments:** CRUD, **signed** Cloudinary uploads (the server signs, the browser uploads directly, so there's no unsigned preset), reorder photos and alt text.
- **Calendar:** month grid per apartment with block/unblock.
- **Settings, guide editor, review moderation.**
- **Audit log:** every admin write is appended to `admin_audit_log`.

### 4.6 Scheduled jobs (Cloudflare Cron Triggers → `scheduled()` handler)
| Cron (UTC) | Job |
|---|---|
| `*/5 * * * *` | Release expired holds |
| `0 * * * *` | Guide link: bookings with check-in in 47–49 h and no `guideSentAt` (hourly with a window, so a missed run doesn't skip anyone) |
| `0 9 * * *` (10:00 WAT) | Review requests for yesterday's check-outs; also sets `checked_out` |

Each job is idempotent (it is guarded by `*SentAt` fields) and protected so it only runs from the scheduled handler. A manual `/api/cron/*` trigger for staging checks a secret.

The existing `sendCheckoutEmails` Cloud Function must be **disabled at cut-over** so guests don't get two emails.

### 4.7 Public pages and SEO (Phase 2)
`/`, `/apartments`, `/apartments/[slug]`, `/about`, `/contact`, `/terms`, `/privacy`. `generateMetadata`, Open Graph images from Cloudinary, `sitemap.ts`, `robots.ts`, JSON-LD `LodgingBusiness` (plus `Apartment`/`Accommodation` per page). Legal text: the current T&C lives in the confirmation email in `functions/index.js`, and the old `accent-nextjs` Terms page is a placeholder. **I need the final legal text (Q9).** Until then it's marked `TODO(content)`.

---

## 5. Migration (`web/scripts/migrate.ts`)
- It runs locally with a service-account key, targeting `FIRESTORE_PROJECT_ID`. It **refuses to run against `lekki-haven-b573c` without `--i-have-approval-for-production`**. First run is against a **staging copy** (export/import production into a staging project, Q5).
- **Read-only on old collections. Never deletes.** It writes new collections with deterministic IDs, so re-running it just updates (upsert).
- `listings/{id}` → `apartments/{id}`: naira × 100 → kobo, `bedrooms` → number, slug generated from the name (stable, stored), photos normalised (public ID parsed from the Cloudinary URL), old fields kept under `legacy`.
- `bookings/{autoId}` → `bookings/{newRef}`: a mapping table `migrationMap/{oldId} → newRef` keeps re-runs stable. `status` mapped (`confirmed` → `confirmed`, or `checked_out` if past; `cancelled` → `cancelled`; `pending` → `needs_attention` for a human to review). `legacy` keeps the original fields and `paystackRef`. The `/booking` lookup also accepts the old Paystack ref (Q13).
- Confirmed **future and current** bookings → `nights` docs. `blocks` → `blocks` + `nights`. **Overlaps found in existing data aren't overwritten.** They go into a conflicts report (`migration-report.json`) for you to resolve.
- `incomplete_payments` → reported in the same report, not migrated.
- `guestProfiles`, `email_otps`, `pending_bookings`, rate-limit and stats collections: left as they are and unused.
- A dry-run mode prints counts and diffs. Afterwards a verification step checks that the night count equals the sum of nights over active bookings and blocks.

---

## 6. Phase plan (unchanged from the brief, with additions)
- **Phase 1** opens with the **Workers spike** (Firestore REST + jose + a deploy to a staging Worker, measuring CPU and bundle size) before the visual work. **Blocked on DESIGN.md.**
- **Phase 3** tests use **Vitest** for pricing, availability, reference generation, signature verification and the idempotent confirm. The double-booking race is tested against the **Firestore emulator**. The E2E test uses **Playwright** with Paystack test cards.
- **Phase 6:** the cut-over checklist includes disabling the old Cloud Functions, tightening the old Firestore rules, rotating the Paystack secret, and switching the Paystack webhook URL.

---

## 7. Dependencies needing approval
Named in the brief: `next@15`, `react`, `@opennextjs/cloudflare`, `jose`, `firebase` (client SDK, admin login page only).
**Proposed additions (please approve or decline each):**
| Package | Why | Alternative |
|---|---|---|
| `wrangler` (dev) | Required by OpenNext for preview and deploy | None |
| `typescript`, `@types/*` (dev) | TS strict | None |
| `vitest` (dev) | Unit tests | Node's built-in `node:test` (works, but clumsier with TS) |
| `@playwright/test` (dev) | E2E booking test in §6 | Manual test script |
| `firebase-tools` (dev) | Firestore emulator for the race test + data export | Use the global CLI |
| `server-only` | Compile-time guard against leaking secrets into client bundles | Convention only |
| `tsx` (dev) | Run the migration script | Compile with tsc first |

No date library (native `Intl` + string dates), no zod, no UI kit, no Tailwind.

---

## 8. Risks
1. **Spark vs Blaze confusion (Q1).** If the project really is on Spark now, the current site's booking endpoint is already down.
2. **Workers limits.** Free-plan CPU and bundle limits are likely to be exceeded (Q4).
3. **Firestore REST transactions** are more code to get right than the SDK. Mitigation: a small, well-tested wrapper, plus emulator tests for races.
4. **Spark quotas** (50k reads / 20k writes / day): fine for this volume, but the admin dashboard must not scan collections on every load. It aggregates per month using cached queries.
5. **Data quality in existing bookings** (overlaps, missing fields, `phone` vs `guestPhone`, `pending` leftovers). The migration reports these instead of guessing.
6. **Two systems running at once** during staging: the old Cloud Functions keep writing `bookings` in the old shape. Plan: freeze, then run the migration one final time at cut-over.
7. **The Paystack live key is hard-coded** in the current HTML. It's a public key so it's not a leak, but the secret should be rotated at cut-over.
8. **Next.js 15 vs 16.** The brief fixes 15. By now 16 is current, and 15 may be close to the end of security backports. OpenNext supports both (Q6).
9. **DESIGN.md missing.** Phase 1 can't be reviewed without it.

---

## 9. Questions for Yeh

**Blocking**
1. **Firebase plan:** is `lekki-haven-b573c` on Spark or Blaze right now? The existing Cloud Functions (including a scheduled one) only run on Blaze.
2. **Email provider:** Resend (recommended, already set up) / Cloudflare Email Service / Brevo?
3. **App location:** OK to create the new app in `web/` and leave `accent-nextjs/` alone (or may I delete it)? It is untracked and uses Pages Router + Tailwind + Next 16.
4. **Cloudflare plan:** OK to budget Workers Paid ($5/month) if the spike shows the free limits are exceeded?
5. **Staging:** is there a separate Firebase project for staging, or shall I document how to create one and import a production export into it?
6. **Next.js version:** stay on 15 as written, or use 16?
7. **DESIGN.md:** please add it to the repo root.

**Business details (section 9 of the brief was not filled in).** I found these in the existing code. Please confirm or correct each, and I won't use any until you do:

| Item | Found in code | Where |
|---|---|---|
| Check-in / check-out | 4:00 PM / 11:00 AM | confirmation email |
| Caution | Per-apartment fixed amount (`cautionDeposit`), a larger amount (`cautionLarge`) when guests > 5, "refunded within 14 business days". **But** the T&C text says "25% security deposit". Which is right? | functions + T&C |
| Cleaning fee | none | |
| Minimum stay | none (1 night) | |
| Cancellation | ≥ 14 days before check-in: full refund. Under 14 days: non-refundable unless approved in writing | T&C |
| Guest rules | Minimum age 25, ID at check-in, max 6 guests per booking | T&C |
| Address | Sunday Okiah Street, Off Church Road, Before Vin Milan Hotel, Marble Hill Road, Asaba | email |
| Phone | 09111700046 (supervisor and manager) | email |
| Emails | `hello@`, `help@`, `noreply@accenthomesltd.com` (which is public?) | email |
| WhatsApp | from a `WHATSAPP` constant in the site | index.html |
| Apartments | read from `listings` in Firestore (I won't copy them by hand) | Firestore |
| Admin users | `admin` custom claim + `admins/{uid}`; who should be on the allowlist? | |

**Product decisions**

8. **Same-day turnover:** may a guest check in on the day another checks out? It is blocked today, and the night model allows it naturally.
9. **Legal pages:** is the T&C in the confirmation email the final text? Is there a privacy policy somewhere?
10. **Guide link lifetime:** until 7 days after check-out OK?
11. **Testimonials:** drop the existing unverified `testimonials` from the new site (reviews will be verified-only)?
12. **Revenue KPI:** should "revenue" exclude the refundable caution deposit? (I'd exclude it.)
13. **Old references:** should `/booking` lookup also accept old Paystack refs (`AH-<timestamp>`) for migrated bookings?
14. **Languages:** the current site has 10 languages and a currency selector. Is the new site English-only?
15. **Features not in the brief:** gallery, neighbourhood guide, Lagos waitlist, inquiries/contact form, maintenance mode, monthly price (`priceMonth`), site stats/visitor logs. Which of these carry over?
16. **Refunds:** keep refunds manual (admin does it in the Paystack dashboard and marks the booking), or add a "refund" button that calls the Paystack refund API?
