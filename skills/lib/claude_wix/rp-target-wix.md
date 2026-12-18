---
name: rp-target-wix
description: Wix target adapter with verified write primitives, shared execution runtimes, and contract tests. Use when vendoring Wix writers, validating API shapes, or Wix provisioning mechanics.
---

# rp-target-wix

Wix **target adapter**. Owns the Wix-side write surface and shared execution runtime that every migration shares —
verified once here so the platform-agnostic stages and per-project codegen never
re-derive (and re-break) it. This is the symmetric counterpart to `rp-source-wordpress`:
that adapter owns *reading* a source platform; this one owns *writing* to Wix.

## Verified variant inventory import

`lib/stores-inventory.js` exports `inventoryForVariant`, `resolveInventoryLocation`, and
`reconcileInventory(wix, rows, {expectedCount, gaps, locationId?})`. Rows carry resolved
`productId`, `variantId`, and `inventory: {inStock:boolean}` OR `{quantity:integer}`.
`expectedCount` must equal rows plus named source gaps. Bulk writes follow complete location-
scoped reads; existing items reconcile or update by revision, then values and availability
are read back. Failure remains partial and the next invocation re-reads before writing.
The existing single-create inventory helpers remain available for narrow probes; imports
use the bulk reconciliation path. `trackQuantity` is derived and must never be sent.
Read `domains/stores/entities/inventory-item.json` and the setup inventory-probe contract.

## When this skill is used

Not a stage in the flow — a reference + shared library consulted by:

- **`rp-import-codegen`** vendors `lib/wix-writers.js` into the project (like the
  `wp-http` transport) plus the shared write/setup runtime modules, and generates thin
  project-specific write specs/transforms that **call these primitives/runtime APIs**.
  Codegen does not re-emit Wix API plumbing.
- **`rp-setup-discovery` / `rp-execute-setup`** consult the "Verified endpoints" and
  "Provisioning" notes for app-install / Wix-Data / collection mechanics.

Because the Wix surface is identical across source platforms, adding a new source
(`rp-source-shopify`, …) requires **no change here**.

## Shared runtime boundary

### App page routing

`app-page-routing-capabilities.json` is the per-family gate for
`lib/app-page-routing.js` and `scripts/internal-link-audit.js route`. The shared
`lib/url-mapper-transport.js` builds writer-side create/update/read requests over an
injected authenticated sender and requires destination inspection. Only the Stores
product URL Mapper payload currently has a recorded request and saved-state read-back
shape. Its writer-side pattern may be configured after Stores installation and before
frontend creation, but it is **not** evidence that the frontend serves that route. The
generated transport supplies the migration credential and writer-side read/write methods;
the public reader's empty mapping is not a valid read-back. Use the recorded request
and read-back fixture in `app-page-routing-capabilities.json`.

Every other discovered app family remains `unverified` until its exact key, page
identifier, variables, supported method, request and read-back fixture are committed to
the capability file and tested. Portfolio and Builder Blog remain unverified. Never infer
one family's adapter from another or use full-site registration. A missing or conflicting
route produces a local route result and an Import Operator item; it does not become a
served route through the URL ledger.

This adapter owns the **shared Wix layer** written once for all migrations.

It should own:

- verified request builders and endpoint primitives
- shared Wix client/auth handling
- shared retry and throttling policy
- generic write execution runtime
- generic setup execution/runtime behavior
- checkpoint helpers
- local crosswalk helpers (`state/crosswalk/crosswalk.ndjson` authority, append-only
  attempt journal, optional CMS mirror seed/upload adapters)
- URL preservation helpers (`state/url-preservation/` base paths, ledger, planned
  redirects, and unresolved route rows) and the SEO Redirects writer
  (`lib/seo-redirects.js`: Bulk Create only, declared APP/WIX_USER identity with Manage SEO Settings, no `forceReplace`,
  durable write intents and List Redirects reconciliation; user-token API create/read-back
  verified, frontend serving and full live acceptance still unverified)
- NDJSON record-stream I/O (`lib/ndjson.js`): streaming read/write, batching by count and by
  cost, cursoring, and append-only producers. Migration data files are record streams, so the
  scan/batch/cursor primitives live here once instead of being re-derived by codegen.
- audit log emission
- compact execution report generation
- contract tests for stable request/runtime behavior

Per-migration code generation should own only:

- field maps
- transforms
- write specs
- setup-plan renderings
- entity ordering
- dependency wiring — populate `WriteSpec.dependencyRefs` from each in-scope entity's
  domain-knowledge `dependsOn` field, not re-derived per project

## Write contract (the verified Wix surface)

### Capability and dependency boundary

`createWixClient` accepts only object-identity capabilities issued by the shared runtime.
An unprivileged client admits registered read builders only; a raw request is not a
trusted read. Import clients require a bound task plus the gate's current per-batch
`readinessGrant` and `sourceStableKey` on every write, including auxiliary writes and
dry-run captures. Every import write must retain the closed writer builder’s object identity and sealed method, URL, body and headers. A raw, copied or modified request is refused even with a valid grant; use the shared marked builders and grant wrappers. Use `writers.bindRecordClient(taskClient, { readinessGrant, sourceStableKey })` for library composites, or `writers.withReadinessGrant(request, { readinessGrant, sourceStableKey })` for individual builders; these preserve trusted builder marks. Before standard product inventory reconciliation, read the current product through that record client and call `registerImportInventoryScope(recordClient, canonicalProduct, targetProduct)`. It requires a same-record successful product write or current site-bound crosswalk, correlates variants by choices, and binds stock to that record, product, variants and read location/item revisions. Standard reviewed quantity/location behavior remains available; quick Shopify retains its separate boolean/default-location scope. A serialized/copied capability, caller phase or stale/foreign-site grant
is refused before transport. Setup and quick mode use their own bounded issuers, never an
import bypass. Disposable probes require the explicit ownership confirmation and are
restricted to the shipped verification callers.

Use `lib/dependency-readiness.js` for producer binding, task evaluation and record-level
reference resolution. Its closed states distinguish complete, empty, partial, setup-passed,
approved/unapproved exclusion and unknown evidence. Setup remains task-complete. The
diagnostic projection is not an input. Keep latest journal outcomes, site-bound pass
evidence and existing contact/product verification as the authority; task ordering alone
cannot grant write permission.

Quick mode loads only its shipped adapter contract and keeps declared dependencies in
contract order. Shopify product capability additionally admits exactly product tags and
bounded inventory work for products created/read through that same client. Inventory still
correlates real product, variant, item and location evidence, preserves partial stock
outcomes, and never receives a raw-transport or probe exception.

`lib/wix-writers.js` exposes pure request builders (`build*Request`) + executors. Shapes
marked **VERIFIED** were validated by a real call against a live site, not just read from
docs. Shapes marked **UNVERIFIED** are docs-schema/MCP-derived bootstrap primitives that
must be surfaced in execution plans until a live contract call promotes them. It also
exports `sendDirectRest` for **dev-probe capabilities only**: its requests carry no request
mark, so an import, setup or quick client refuses them as writes. A native entity this
adapter has no reviewed writer for is written by **guarded raw requests**
(`sendGuardedRawRequest`, below), never by `sendDirectRest`.

This resource should also expose shared execution-runtime modules above those primitives,
so generated migrations use one common path for retries, throttling, checkpointing,
reporting, and audit logging.

**Read/return contract for `query*` executors.** Every `query*` executor
(`queryStoresProducts`, `queryStoresCategories`, `queryContacts`, `queryCoupons`,
`queryOrders`) **unwraps the response to the entity array and returns one page**, discarding
`pagingMetadata`. Two failure modes follow, both of which have shipped:

- **The return value IS the array.** Reading `.products` / `.categories` off it a second time
  gives `undefined` → `[]`. A dedupe index or existing-entity safety net then comes back
  empty *without erroring*, which is indistinguishable from a fresh site — so the import
  duplicates what is already there, and a setup verification reports 0 categories on a site
  with 25.
- **These executors cannot be cursor-paged**, because the cursor is in the metadata they
  discarded. Use a `queryAll*` primitive where one exists — `queryAllStoresCategories`,
  `queryAllStoresProducts`, `queryAllDataItems` — otherwise send
  `wix.send(build<X>Request(body))` and read `pagingMetadata.cursors.next` off the raw
  response.

Every sweep used for dedupe must **throw on a partial result rather than return it**. "Empty
net" and "empty store" look identical to the caller, and the caller assumes the second.

## Domain entity suitability knowledge

Target entity suitability lives in `domains/`, not in a large prose table in this skill.
Use the deterministic reader as the normal access path:

```bash
node scripts/domain-knowledge.js list-domains
node scripts/domain-knowledge.js list-entities --domain stores
node scripts/domain-knowledge.js read-entity --ref stores/product
node scripts/domain-knowledge.js resolve-source --source-system woocommerce --source-entity product
node scripts/domain-knowledge.js resolve-source --route /wc/v3/products
node scripts/domain-knowledge.js list-flagged --flag IMPORT_UNRELIABLE
node scripts/domain-knowledge.js summarize-entities --refs stores/product,ecom/order
```

`domains/index.json` is generated from domain/entity files and checked in. After editing
domain knowledge, run:

```bash
node scripts/domain-knowledge-validate.js --write-index
```

**Authoring or editing any entity file also requires the dependency check**, both
directions: (1) what does *this* entity need to already exist and be crosswalked — record it in
`dependsOn: string[]` (a `domain/entity` ref array; empty is a real, reviewed answer, not the same
as the field being absent); (2) does this entity change what an *already-written* entity's
`dependsOn` should say (e.g. authoring `gift-cards/gift-card` should have prompted revisiting
`ecom/order.json` — it hadn't, until it was caught by hand). `domain-knowledge-validate.js`
checks `dependsOn` refs resolve and the whole graph stays acyclic whenever the field is present, but
it is not yet required on every entity — `node scripts/domain-knowledge-validate.js
--list-missing-deps` prints the live backlog of entities that have never had it authored at all;
that command is the source of truth, not a hand-maintained list.

`domains/SERVICE-PLUGINS.md` covers the escalation ladder for a source capability with no native
Wix primitive: **native primitive first, always**, then a Wix **service plugin** (Wix calls an
endpoint we host and we answer per request), and only then a recorded gap. It carries the cost list,
a worked example — bounded quantity discount bands, implemented live 2026-08-31 — and a catalog of
all 25 service plugins with per-plugin migration relevance. Read it before writing "Wix cannot
express this" into a gap report.

**Operation contracts.** `operationContracts.<operation>` records, per reviewed
write operation, what each `dependsOn` ref means *for that operation*: `conditional`,
`guardedPaths` (payload paths that would carry a reference needing a separate producer; a
`{ path, equals }` guard matches one value, such as the Gift Cards catalog `appId`),
`creatingPaths` plus `withinWrite { completion, outcome, identityOutput, verification }` when
the write itself creates or resolves the dependency, `inapplicable { reason }` when the
entity-level edge does not apply to that operation, `secondaryOutputs` (identities the write
returns that another dependent may use after read-back), `childOutputs` (many child identities
the write creates, each keyed by its own source key and proven by the parent's verified write
receipt: a product's variants; the child entity file names its parent in `childOf`), `auxiliaryOperations`, and
`recovery.reconciliationKeys` for identity recovery after an uncertain write. `evidence` is
prose and excluded from the `operationContractDigest` that mapping proofs bind; every other
field is semantic, so changing it invalidates those proofs. Add an entry only from verified
API evidence; a missing entry or empty `guardedPaths` means "unknown" and keeps the separate
producer requirement. `setupProducible: true` marks an entity setup may produce when no import
task writes it; when an import task writes it, the import owns it and no setup step may claim it.
The flag must match setup: an entity a named setup executor writes (`SETUP_EXECUTOR_ENTITY_REFS`
in `lib/setup-verification.js`) carries it, and a flagged entity has that executor or a `build*`
writer in `WRITE_BUILDERS_BY_ENTITY`.
The selected targets' support rules and reliability flags bind reconciliation freshness.
Member create helpers/builders are aliases of `createMember`.

`writerId` values in entity files must match exported functions from `lib/wix-writers.js`;
use `null` for setup/manual work or native entities with no writer yet. An entity with a
builder in `WRITE_BUILDERS_BY_ENTITY` names it as `writerId` (for example `stores/product-tag`
uses `buildCreateStoresProductTagRequest`). A native entity with `writerId: null` and no such
builder is written by guarded raw requests; its write operation is `sendGuardedRawRequest`. A task's write operation on a native or native-plus-cms entity must be a writer for that
entity (its `writerId`, an operation contract name, alias or auxiliary operation, or a function
listed for it in `WRITE_BUILDERS_BY_ENTITY` or `WRITE_HELPERS_BY_ENTITY`, such as `ensureCoupon`
and `bulkCreateCoupons`), or the raw path when it has none; another entity's writer does
not count, and an entity with a reviewed writer cannot use the raw path
(`scripts/import-contract-verify.js` refuses either with `MISSING_WRITER`). A writer listed in
the entity's own `alternateWrites` counts only when it is exported, `importSafe: true` and
`verification: verified-live`, and the entity is not import-unsafe; otherwise the gate names
the reason and the default writer
(`MISSING_WRITER:<task>:<ref>:alternate-unverified:use bulkUpsertContacts`). List every new
marked builder there; the contract test re-derives the map from the `markRequest` calls.
A reviewed
wrapper that writes only through its entity's writer or builders goes in `WRITE_HELPERS_BY_ENTITY`.

Entity files may also expose `fieldContracts[]` for verified nested write paths. These
are machine-readable contracts for codegen and dry-run validators, not replacements for
the human notes below. For Stores products, `domains/stores/entities/product.json`
records the verified Catalog V3 create contract for `product.subscriptionDetails`,
including required nested paths, allowed recurrence values, read-back behavior, and the
live-validated `subscriptions[].description <= 60` constraint. Generated transforms
should consume that metadata through the vendored `wix-writers.js` exports instead of
copying limits into project-local code.

Live verification helpers must not edit `domains/` directly. When a probe changes a
target write assumption, emit a proposal artifact and let the orchestrator promote it
deliberately:

```bash
node skills/wix-replatform/resources/rp-target-wix/scripts/verify-stores.js stores subscription-create \
  --artifact migrations/<project>/setup/stores-subscription-verification.json \
  --proposal-artifact migrations/<project>/setup/contract-ledger-proposal.json
```

Use `lib/contract-ledger.js` to validate the handoff: a passed verification without a
proposal is incomplete, and a proposal that is neither promoted into `fieldContracts[]`
nor explicitly deferred is stale product knowledge. Codegen should consume
`fieldContracts[]` through `scripts/domain-knowledge.js summarize-entities`, which
includes promoted contracts.

### Dual product descriptions

When a canonical product contains both `shortDescription` and `description`,
`lib/wix-build.js` writes one Stores `plainDescription`: short body, `<hr />`, then long
body. HTML-empty bodies and normalized, case-insensitive `lorem ipsum…` filler are
treated as empty independently, so a real companion body remains. The horizontal-rule
serialization is unverified in a live Wix storefront: canary it and capture a Hebrew/RTL
screenshot before any bulk import or remediation backfill.

| Capability | Endpoint | Notes / traps |
| --- | --- | --- |
| HTML → rich content | `POST /ricos/v1/ricos-document/convert/to-ricos` | VERIFIED. `options.plugins` enum is **UPPERCASE** — the docs example shows lowercase and 400s. |
| Import media from URL | `POST /site-media/v1/files/import` | VERIFIED. **Async**: response is `PENDING`; poll `GET /site-media/v1/files/{id}` for `READY` before referencing. |
| Blog category | `POST /blog/v3/categories` | VERIFIED. body `{ category: { label, slug, description } }`. |
| Blog tag | `POST /blog/v3/tags` | VERIFIED. Body is **top-level `{ label, language }`** — NOT `{ tag: { label, slug } }`; slug is derived. |
| Blog post | `POST /blog/v3/draft-posts` → `…/{id}/publish` | VERIFIED. `memberId` **required** (3rd-party). VERIFIED (2026-08-02): the **site owner's auto-created user-member** satisfies it — it was already present on our API-provisioned test site with zero Members-area interaction (single-site observation), so attribute-to-owner needs no member provisioning. **Resolve it via `listMembers` + `loginEmail` match — never derive it from the account/user GUID** (the observed id equality is a single observation, undocumented). Also VERIFIED (2026-08-02): author is **re-assignable after publish** — `PATCH /blog/v3/draft-posts/{id}` `{ draftPost: { memberId } }` then republish updates the published post's author (post id == draft id; republish fires non-suppressed events — do author-upgrade passes inside the notification-mute window). Visible custom cover media requires **both** `heroImage.id` and `media: { displayed:true, custom:true, wixMedia:{ image:{ id }}}`. `heroImage.id` alone leaves the cover hidden. |
| Blog posts (bulk) | `POST /blog/v3/bulk/draft-posts/create` | UNVERIFIED bootstrap (public docs + wix/skills `wix-manage` recipe, 2026-07-21). Max **20 posts/call**; `bulkCreateDraftPosts` chunks larger inputs. Prefer over per-post creates for N ≥ 2 (single create runs ~25–30s/call per the recipe). Publish is still per-post — a bulk `publish` flag is unverified. Surface in the execution plan until the live contract call promotes it. |
| CMS item | `POST /wix-data/v2/items` | VERIFIED. `{ dataCollectionId, dataItem: { data } }`. Requires Wix Data enabled (else `WDE0110`). |
| Members | `GET`/`POST /members/v1/members` | VERIFIED. dedup by `loginEmail` (gated PII; use a fallback member when absent). VERIFIED (2026-08-02, single-site observation): the target-site member list can already contain **auto-created user-members** for the owner/contributing Wix users (`status: APPROVED`; resolve by `loginEmail`, never by deriving from the account GUID — the observed id equality is undocumented) — never dedupe or count these against source-site members; `DELETE /members/v1/members/{id}` works for cleaning up importer-created members. Throughput: **no bulk create; documented ≥1s spacing** (10k ≈ 3h serial floor — plan + resume via crosswalk). Create sends **no email** and does **not** fire the signup automations trigger (source-confirmed) — silent by default. **Activation policy (decided 2026-08-03): passwords are never imported, and passwordless members complete the standard forgot-password flow (confirmed).** Delivery = post-import **label-wave automation**: owner creates one dashboard automation (trigger `label added`, e.g. `migrated-2026` → owner-branded email: "Log in → Forgot password"); importer applies the label per contact with `assignContactLabels` (`crm/contact-label`), paced for rate control and re-targeting; enable only after the import window. **Never mass-send** `send-set-password-email` (3h single-use link), and never fetch/store per-member reset links — they are credential-equivalent secrets and the no-link flow needs none. |
| Stores product (BULK — the scale path) | `POST /stores/v3/bulk/products-with-inventory/create` | UNVERIFIED bootstrap. **Use this, not per-product creates, for any catalog above a handful** — 1000 products is 11 calls instead of 1000. Creates up to 100 products with inline options, inline brand/ribbon/infoSections, all variants AND per-variant inventory items in one request. **Five caps apply simultaneously and exceeding ANY ONE rejects the whole request:** products ≤100, `variantsInfo.variants` ≤1000 total, `options` ≤100 total, `modifiers` ≤100 total, `infoSections` ≤100 total. With 2 options per product the options cap binds at **50** products, not 100 — so batch with `lib/ndjson.js` → `readBatchesByLimits` using the exported `BULK_PRODUCT_LIMITS` + `storesProductBulkCost`, never on record count alone. **TRAP: bulk is NOT atomic** — a `200` can carry per-item failures in `results[].itemMetadata.success`; never infer success from the HTTP status. **TRAP: correlate results by `itemMetadata.originalIndex`**, not response position. **TRAP: `bulkActionMetadata.undetailedFailures`** counts failures whose detail the server dropped; ignoring it silently loses records. `returnEntity:false` (default) still returns `itemMetadata.id`, which is all a crosswalk needs — pass `true` only for a contract probe that must inspect the created entity. `bulkCreateStoresProductsWithInventory` handles normalization, correlation and the unaccounted-item check, returning `{ results, succeeded, failed, undetailedFailures, unaccounted }`. Normalization is purely local — HTML descriptions travel as `plainDescription` for Wix to convert server-side — so a batch is **one** HTTP call. It used to convert one description per product first, which made a 100-product batch 101 calls and reliably tripped the Ricos endpoint's 403 throttle. |
| Stores product | `POST /stores/v3/products`, `POST /stores/v3/products/query`, `PATCH /stores/v3/products/{id}`, `GET /stores/v3/products/{id}`, `GET /stores/v3/products/slug/{slug}` | VERIFIED (2026-07-05; media patch verified live). `buildCreateStoresProductRequest` runs `normalizeStoresProductV3`, which bakes in the create traps: PHYSICAL requires `physicalProperties:{}`; simple/V1-ish top-level `price`, `sku`, and physical properties are moved into a single V3 variant; option/variant choice names clamped to 50 (identical truncation both places); variant `optionChoiceNames.renderType` defaulted to `TEXT_CHOICES`; `compareAtPrice` dropped unless strictly > `actualPrice`; variant `price` must be a **money object** (`{ actualPrice: { amount: "14.95" } }`) — a bare string/number 400s "Expected an object" (verified 2026-07-19), so the normalizer coerces scalar prices. **Read-back (verified 2026-10-21):** variant choices sent as `optionChoiceNames` read back as `optionChoiceIds`, resolved to names through the product's `options[]`; the empty product-level `physicalProperties` reads back with a derived `shippingWeightRange`. Both verifiers (`lib/write-verification.js`, `lib/read-back-comparison.js`) compare through that view; variant weights are still compared exactly. **Descriptions:** a string `description` is HTML and is moved to **`plainDescription`** by `normalizeStoresProductV3`; Wix converts that to rich content server-side, so the product path never calls the Ricos endpoint (`description` proper is a Ricos document *object* — HTML there is a type error). **TRAP: `plainDescription` is silently ignored when `description` is also set** — a 200 with an empty description — so the normalizer throws when both are present. **TRAP: hard cap of 16,000 characters** (the old Ricos path chunked at 28k and merged, so it was effectively unbounded); over-long bodies throw rather than truncate, and need an info section or an explicit `mapping-gaps.json` entry. For product media, prefer `media.itemsInfo.items[]` with external `url` values when the source URLs are publicly reachable: the Stores product API ingests them in the background, avoiding the slower, heavily-throttled Media Manager pre-import path. Use pre-imported Wix media ids only when the target flow requires them. **Upsert lookups:** `getStoresProduct(wix, id)` and `getStoresProductBySlug(wix, slug)` return the product or throw 404 — callers should catch and treat as `null` for "not found". **Catalog sweeps:** `queryStoresProducts` returns **one page** unwrapped to the array with the cursor discarded, so a crosswalk-recovery or name-match safety net must use **`queryAllStoresProducts(wix)`**, which follows the cursor and throws rather than returning a partial index. **Slugs:** sanitizing is owned by `lib/wix-build.js` (`toWixSlug`, applied automatically via the `coerce: 'slug'` rule on `product.slug`), not by this module and deliberately not by `normalizeStoresProductV3` — the writer passes the caller's slug through unchanged so URL preservation can record the original next to the derived `plannedTargetSlug`. It matters because Wix rejects anything outside `[a-z0-9-]` and slug validation precedes application, so one bad slug (Shopify mints `ph-5_5` from a "pH 5.5" title) 400s the entire bulk batch rather than just that product. **General patch:** `patchStoresProduct(wix, { productId, revision, ...fields })` applies `normalizeStoresProductV3`, so a string `description` moves to `plainDescription` here too; `revision` from the existing product is required. UNVERIFIED for get-by-id, get-by-slug, and general-field patch (endpoint VERIFIED; arbitrary-field patching and slug lookup not yet live-tested). **Variable products / variant matrices:** Wix Stores V3 requires server-assigned `optionChoiceId` GUIDs before a variant matrix can be built — those IDs do not exist until after the initial `createStoresProduct` call returns. A single-pass import therefore cannot create a full variant matrix in one call. The two-pass approach: (1) create the product with options declared (but no variants), (2) create each option choice via `POST /stores/v3/products/{id}/options/{optionId}/choices` to obtain server-assigned choice IDs, (3) create variants via `POST /stores/v3/products/{id}/variants`. When the two-pass flow is out of scope (e.g. public-data single-pass run), import as a single-variant product at the base price, record the fidelity loss in `mapping-gaps.json`, surface it in the execution-plan report, and ensure the generated product detail page renders `productOptions` when non-empty so the storefront is ready once options are added. |
| Stores category | `POST /categories/v1/categories`, `POST /categories/v1/categories/query` | VERIFIED (2026-07-05) for create. Body `{ category, treeReference }` — `treeReference` is **top-level** (sibling of `category`, `{appNamespace:"@wix/stores"}`); nesting it 400s "treeReference must not be empty". Empty optional strings such as `description: ""` are omitted. **Query:** same top-level `treeReference` trap applies. `queryStoresCategories(wix)` returns **one page (100 max)** unwrapped to the array — it does **not** return all categories, and the unwrap discards the cursor so it cannot be paged. Any dedupe/upsert index must use **`queryAllStoresCategories(wix)`**, which follows `pagingMetadata.cursors.next` and throws rather than returning a partial index. A site with more than 100 categories reads back only 100 through the single-page call, which would duplicate the missing ones. UNVERIFIED for query (not yet live-tested). |
| Events category | `POST /events/v1/categories`, `POST /events/v1/categories/query` | VERIFIED (2026-10-27). `createEventCategory` sends `{ category: { name, states:["MANUAL"] } }`. **TRAP: names are not unique** (a second create with the same name succeeds). **TRAP: Query returns zero rows unless `paging` is sent, and ignores `name`/`states` filters** — `findEventCategoriesByName` lists all with paging and matches in code. |
| Events event | `POST /events/v3/events`, `GET /events/v3/events/{id}`, `POST /events/v1/bulk/categories/events` | VERIFIED (2026-10-27). `createEvent({ event, draft })` — `draft` is required and comes from the source status; past dates are accepted. **TRAP: `event.categories` is silently dropped on create** — assign with `assignEventToCategories({ eventId, categoryIds })` (one event, all its categories; the client checks both ids against the record's grant). **TRAP: Query Events never returns drafts** — a draft whose create response was lost is held, not resent; published events are adopted by `adoptPublishedEvent` (title + start date, then read by id: that read lets the record assign the adopted event its categories). `initialType` (`RSVP`/`TICKETING`) is immutable. |
| Events ticket definition | `POST /events/v3/ticket-definitions` | VERIFIED (2026-10-27). `createTicketDefinition` — TICKETING events only; name 1–30 chars; free = `NO_FEE` with price 0; a paid ticket's `feeType` comes from the source or the mapping review, never a default. Past events accepted. Use only this alias path, never the canonical host as well. |
| Events RSVP | `POST /events/v2/rsvps`, `POST /events/v2/rsvps/query` | VERIFIED (2026-10-27). `createRsvp` always sets `rsvp.disableNotifications:true` and defaults `options.ignoreResponseStatus` + `ignoreLimits` (a past event needs `ignoreResponseStatus`). Published RSVP events only (draft → 400 `EVENT_NOT_FOUND`). **TRAP: with the overrides a repeated email creates a second RSVP** — dedupe by email per event, and before resending after a lost response use `findRsvpsByEmail` (`email` is not filterable). Each RSVP creates or matches a CRM contact. |
| Wix Forms form | `POST /form-schema-service/v4/forms`, `POST /form-schema-service/v4/forms/query` | VERIFIED (2026-10-26). `createForm({ form, sourceFieldTargets })` — namespace `wix.form_app.form`; every field needs `identifier`, a lowercase GUID id and a layout slot (checked before send). It appends a hidden "Original submission date" field (target `original_submission_date`) because Wix ignores an entry's `createdDate`. **TRAP: a colliding name is renamed** — record `result.name`. A lost create is adopted only by the hidden field id, never by name (the site's "Contact" form is the merchant's). **TRAP: Create Form adds an ACTIVE owner-email automation** for the form; see the next row. Repair: `updateFormSchema({ formId, form, sourceFieldTargets, sourceFormId })` (`PATCH /form-schema-service/v4/forms/{id}`, full schema at the current revision, VERIFIED 2026-10-31) updates a form this import created (it must carry the hidden field id) whose live `formFields` lack a planned input target; `unchanged` when nothing is missing (no write; ownership is not checked), `failed` with `reason: 'form-not-created-by-import'` when a form that needs repair lacks the hidden field id (never written). A repair result never lowers an already-imported crosswalk row. |
| Wix Forms entries | `POST /forms/v4/submissions`, `GET /forms/v4/submissions/{id}`, spam reports `…/form-spam-submission-reports/namespace/query`; Automations V2 query/get/`PATCH /automations-service/v2/automations/{id}`; Get / partial Update Form (`spamFilterProtectionLevel`) | VERIFIED (2026-10-26). Use `importFormEntries` per form: it pauses the form's `wix_form_app-form_submitted` automations and lowers its spam filter to NONE (best-effort, one attempt each; ledger `execution/forms/automation-pause.json`), sends every entry, then reads them back 4 at a time (`sendFormSubmission` / `verifyFormSubmission`; `seen:true`, original date in the hidden field, polled to `CONFIRMED`; `in-spam`/`deleted` recorded, never re-sent; a create whose reply was lost is read back once with `findFormSubmission` over `…/form-submission-service/v4/submissions/namespace/query`, unverified live), and restores both, also on a throw; with no entries left, pass `wix` to restore an earlier run's changes. **TRAP: mute does not stop the owner email** — only the pause does. **TRAP: updating the preinstalled automation returns a new id**; the ledger keeps it. Never call Report Not Spam (it runs the automations). |
| Wix Tag (global) | `POST /tags/v1/tags` | UNVERIFIED bootstrap. Body `{ tag: { name, fqdn } }`. FQDN for Stores V3 products: `"wix.stores.catalog.v3.product"`. Max 100 tags per FQDN. Create tags before products; crosswalk tag IDs into product `tags.publicTags.tagIds[]` at create time. Tags are a native Wix entity — do not route product tags to CMS. |
| Stores inventory | `POST /stores/v3/inventory-items`, `POST /stores/v3/bulk/inventory-items/create`, `POST /stores/v3/bulk/inventory-items/update` | VERIFIED LIVE for single create, bulk create/update, Inventory and default-location Catalog read-back. Imports use `reconcileInventory` with the full expected variant count; persist its report and complete the inventory checkpoint only when `status:complete` and `complete:true`. No-data remains distinct. `buildCreateInventoryItemRequest` requires exactly one explicit `inStock` boolean or `quantity` integer; omitting both now throws instead of sending an unspecified stock policy. `trackQuantity` is validated for compatibility but omitted from requests because it is read-only. |
| Stores category membership | `POST /categories/v1/bulk/categories/add-item` | VERIFIED (2026-07-05). `{ item:{ catalogItemId, appId }, categoryIds[], treeReference }`; `appId` = Wix Stores `215238eb-…`, `catalogItemId` = Wix product id. **`bulkAddItemToCategories(wix, payload)` takes exactly one `{ productId, categoryIds }` object — never extra positional arguments** (a generated call site once passed three, silently dropping the third and sending `undefined` for both fields on every call; see `lib/stores-category-attach.js`). Do not call it inline and trust the resolved promise: use `reconcileCategoryAttachment(wix, rows, opts)`, which calls it with the correct shape, never swallows a write error, and reads every product back (`DIRECT_CATEGORIES_INFO`) before marking a row attached — an ADD is confirmed by "every expected id present", never exact set equality. |
| Contacts | `POST /contacts/v5/contacts`, `POST /contacts/v5/bulk/contacts/upsert`, `POST /contacts/v5/contacts/query`, `GET /contacts/v5/contacts/{id}`, `PATCH /contacts/v5/contacts/{id}` | **GA** (docs verified 2026-08-04 — was Developer Preview when selected on 2026-07-26). Do not fall back to V4 unless a migration explicitly chooses a legacy compatibility path. **The GA contact shape is FLAT** — no `info` wrapper, no `emails.items`/`phones.items` list wrappers: one main `email`/`phone` (contact matching + subscription status live on these) plus `additionalEmails`/`additionalPhones` arrays; `addresses[]` keeps postal fields **nested under `address`**; `company` is `{ name, jobTitle }`. Create and update both take `{ contact, allowDuplicates }`; update requires the current `revision` and has **no fieldMask**. Phone tags: `OTHER`/`MAIN`/`HOME`/`MOBILE`/`WORK`/`FAX` (no `UNTAGGED`). `buildCreateContactRequest`/`buildUpdateContactRequest` accept the flat GA `contact` (legacy `info` payloads convert strictly — non-mechanical keys like `extendedFields`/`labelKeys` throw). Live create/query/update verification is still pending a token with Contacts permissions (2026-07-26 probe got `403`) — keep V5 writers surfaced as UNVERIFIED in execution reports until a live contract test promotes them. **Custom fields (GA):** the V5 contact carries `extendedFields.namespaces.<ns>`; per the V5 contact-object docs, definitions go through the **Data Extension Schema API with FQDN `wix.contacts.*.contact`** (user-defined values under `_user_fields`). The V4 Contacts Extended Fields API (`POST /contacts/v4/extended-fields`, values under `info.extendedFields`) pairs with the V4 surface only — do not mix. CAVEAT: the Data Extension Schema intro's supported-objects table does not list contacts yet (docs inconsistency at GA cutover); verify the DES path live during setup before relying on it. **Labels:** a V4 label is the V5 private tag (`label.tagId` goes in `tags.privateTags.tagIds[]`, verified live 2026-10-27). Write definitions with `findOrCreateContactLabel` (Contact labels row) and put them on contacts with `assignContactLabels` (Labels on a contact row); never send tags in the contact upsert, whose default OVERWRITE replaces a matched contact's tags. |
| Coupons | `POST /stores/v2/coupons`, `POST /stores/v2/coupons/query`, `DELETE /stores/v2/coupons/{id}` | `createCoupon` VERIFIED LIVE (stores/coupon entity, multi-thousand import). **Contract:** use `ensureCoupon({ specification })` — Query Coupons by exact `specification.code` (paced, retried; the write is not readable immediately), zero matches creates, one reconciles, more is ambiguous and creates nothing. The specification comes from `rp-source-wordpress/lib/coupon-discovery.js` `mapCouponToWix`; never hand-roll it (epoch-ms times, explicit `appliesToSubscriptions`, exhausted codes `active: false`). **Redeemability is REFUSED unless it was decided:** `ensureCoupon`, `bulkCreateCoupons` and `normalizeCouponSpecification` all throw before any network call unless the specification carries a boolean `active` and either a positive-integer `usageLimit` or the directive `usageUnlimited: true` (stripped before the body is built; `usageLimit: 0` is rejected by the target, so unlimited has no sentinel number). Both fields are optional on the API and each omission resolves the expensive way -- absent `active` reads as ON, and the target's own usage count starts at zero. CREATE paths only: `updateCouponFields` must keep carrying only the fields being changed. **Scope is enforced by the writer**, so a hand-rolled specification now fails locally instead of on the store: `normalizeCouponSpecification` derives `scope.namespace` from `scope.group.name` (`product`/`collection` -> `stores`, `form` -> `forms`; never a flat constant) and REFUSES an unenumerated group name, a nameless group, a group with no `entityId`, or a namespace/group pair that is not one of the five accepted pairs -- naming the field, the value and the accepted values. A refusal throws; it never drops the scope, because a dropped scope is a storewide coupon. `bulkCreateCoupons` sets refused specifications aside BEFORE it sends, reports each one `coupon-scope-shape-invalid` keyed by code, and writes the rest in one call. A scoped coupon should carry `scopeTarget: {visible}` -- the caller's verdict on the restricted product or collection: `{visible: false}` is refused unsent as `coupon-scope-target-hidden` (never widened to storewide, never parked with `active: false`), and an omitted `scopeTarget` writes but marks the result `coupon-scope-target-visibility-unchecked`. |
| Members | `POST /members/v1/members`, `POST /members/v1/members/query`, `GET /members/v1/members/{id}`, `POST /contacts/v5/contacts/query` | Create VERIFIED LIVE. **Contract:** `ensureMember({ loginEmail, contact, knownMemberId })` (`customer-member.js` builds `contact` from a source customer — `buildMemberContact`, phone via `normalizePhoneE164`, never sent un-converted: Create Member 400s on anything not already E.164). Reconciles by a crosswalk row read back and verified (`member-crosswalk-row-stale` if not), else Query Members by `loginEmail` (one match reconciles, more is ambiguous); before every create that carries a phone, Contacts V5 is queried by that phone and it is DROPPED (`member-phone-collision-dropped`) on a match — Create Member reuses an existing contact with a matching phone even from a DELETED member, and two different customers would otherwise merge into one Wix identity. Persist `loginEmail` on the crosswalk row (`lib/member-crosswalk.js`) or `resolveOrderBuyer` cannot link anything. Create Member ≥1s apart (documented floor). |
| Pricing plans | `POST /pricing-plans/v3/plans`, `POST /pricing-plans/v3/plans/query`, `POST /pricing-plans/v2/plans/{id}/archive` | Create VERIFIED LIVE 2026-08-16 (pricing-plans/plan entity). **Contract:** `ensurePlanDefinition({ plan, idempotencyKey, knownPlanId })` — the reconciliation IDENTITY is the client-minted `pricingVariants[].id` (offer-derived, preserved by Wix), never the name (names are cut to 50 chars and collide). A `knownPlanId` is read back (`GET /pricing-plans/v3/plans/{id}`) and adopted only if it exists, is not archived and carries our variant id, else `plan-crosswalk-row-stale`; then Query Plans by name, filtered to plans carrying our variant id (one reconciles, more is ambiguous, a merchant's same-named plan is ignored); then Create Plan ≥1s apart with `idempotencyKey` in the BODY beside `plan` (a header is ignored). An adopted plan that is ours but no longer inert is reported (`plan-reconciled-not-inert`), not archived. The body comes from `lib/pricing-plan-definition.js` `buildPlanDefinition` and is REFUSED unless `visibility: PRIVATE` and `buyable: false`; the CREATED plan is checked too and archived at once if it came back purchasable (`plan-failed`, cause `created-plan-not-inert`, `archived: true|false` — a FAILED archive is reported as such with `archiveError`, and `tallyPlanWriteOutcomes` counts it on `plans-live-hazard`, which blocks the report). `status: ACTIVE` is required though undocumented. Archive is the V2 call; V3 has none. |
| Pricing plan orders | `POST /pricing-plans/v2/checkout/orders/offline`, `POST /pricing-plans/v2/orders/{id}/pause`, `GET /pricing-plans/v2/orders`, `GET /pricing-plans/v2/orders/{id}` | Create VERIFIED LIVE 2026-08-16 (pricing-plans/plan-order entity). **Contract:** `ensurePlanOrder({ planId, memberId, startDate, paid, paused, knownOrderId })` — one source contract, at most one order: orders cannot be deleted. `startDate` (the source start date) is required and is the match key: a `knownOrderId` is read back and adopted only if it is this member's order for this plan, then List Orders (`buyerIds` + `planIds`) matched on `startDate` (one adopts, more is `plan-order-reconciliation-ambiguous`; a canceled/ended match is `plan-order-existing-not-live`, never re-created), then create (a 429 waits and tries once more). The body is only `planId`, `memberId`, `paid`, `startDate` — never `couponCode` or `submissionId`. Status is read-only: past/present start → ACTIVE, future → PENDING; `paused: true` creates ACTIVE then pauses (a PENDING order cannot be paused: `plan-order-pause-failed`). Canceled/expired source contracts are never written here (CMS history + cutover item). An unreadable reply or 5xx on create lists once and adopts a match, else `plan-order-unknown-outcome` — never resend. Read-back re-reads until `lastPaymentStatus` leaves UNPAID (it settles after the create returns). Any returned `orderId` goes to the crosswalk whatever the outcome. Outcomes are `PLAN_ORDER_OUTCOME` in `lib/plan-order-outcome-registry.js`; the importer records each with `recordPlanOrderOutcome` and the completion report turns them into cutover items. The pause is admitted by the import client only for an order this record already saw with its granted plan and member. |
| eCom order | **`POST /ecom/v1/orders/import`** (historical orders), `POST /ecom/v1/orders/query` | **VERIFIED LIVE** (2026-08-12; re-verified 2026-08-16 with applied discounts, line-item description lines and merchant notes). Import Order is the only import-safe path — see `ecom/order.json`. **Caller-supplied `id` VERIFIED LIVE 2026-09-05:** a never-seen GUID is accepted and kept; a re-send with an existing id silently REPLACES the whole body (attached payments and extendedFields survive); a non-GUID is a 400. `lib/order-history.js` derives the id from the source — do not pick one, and never re-send an existing order. **`POST /ecom/v1/orders` (createOrder) remains BLOCKED for migration**: it decrements inventory, emails the buyer and auto-creates contacts. TRAP: `order.number` must be numeric — a prefixed source number fails the whole call with a bare `400 {"message":"Not a numeric value"}` and no field path. |
| Site notifications mute | `POST /notification-preferences/v1/site-mute/mute`, `POST /notification-preferences/v1/site-mute/unmute`, `GET /notification-preferences/v1/site-mute` | VERIFIED (2026-08-04, full cycle live on a test target: mute → state read → idempotent re-mute → unmute → state restored, all 200). Mutes **all** notifications of the site in context — all recipients, all channels; sendability denied regardless of recipient-level preferences. All three calls return `{ siteMuteState: { muted, reason?, mutedBy: { wixUserId } } }`; executors unwrap to `siteMuteState`. Mute body `{ reason?: string }` (≤500, clamped by the builder) — always pass a project-identifying reason (`RePlatform migration — <project>`) so the mute is auditable. **TRAP: re-mute overwrites `reason`** (last caller wins) — the import preflight's idempotent re-call must pass the same reason as setup. **AUTH TRAP: user tokens only** — the CLI-minted `OauthNG` site token (`WIX_AUTH_TOKEN` from `config/wix.env`) works; an account API key gets a uniform empty-body 403 on all three endpoints. Hard invariant: when mute is in effect (always for `WIX_SITE_STRATEGY=new`; explicit opt-in for existing sites), a failed mute halts the run before any import write — no degraded mode. `unmuteSiteNotifications` is **never called by the flow itself** — explicit owner request only; after an on-request unmute, confirm `muted: false` via `getSiteMuteState`. |
| eCom order merchant notes | `POST /ecom/v1/orders/{orderId}/activities/add` | **VERIFIED LIVE** 2026-08-16 (`ecom/order-merchant-note`). `addOrderMerchantNotes(wix, { orderId, messages })` / `buildAddOrderMerchantNotesRequest`: one order per call, 1-300 `MERCHANT_COMMENT` messages, each 1-5000 chars (the builder throws; truncating or splitting is a mapping decision recorded in the ledger). `orderId` is sent in the body as well as the path so the readiness grant checks it against the record's granted `ecom/order` target (`dependencyReferenceFields`, per-record edge). Returns `activityIds`. Wix stamps `createdDate` and `authorEmail` (the token holder) at call time; carry the source author/date in the message. Not idempotent: after an unknown outcome read the order back and match MERCHANT_COMMENT text before resending. |
| Item SEO tags (Blog posts) | `POST /promote/seo/v1/bulk/item-seo-tags/set` + `GET /promote/seo/v1/item-seo-tags/BLOG_POST/{id}` | **VERIFIED LIVE** 2026-10-27 on an editor site. `setItemSeoTags(wix, { itemType: 'BLOG_POST', entries: [{ itemId, tags?, focusKeywords? }] }, { readinessGrant, sourceStableKeys })` / `buildBulkSetItemSeoTagsRequest`. `BLOG_POST` only (STORES_PRODUCT stays on `product.seoData`). Other item types use guarded raw requests through `PATCH /promote/seo/v1/item-seo-tags/{itemType}/{itemId}`; the raw guard refuses `BLOG_POST` and `STORES_PRODUCT` and any request whose item type it cannot read (`preferredWrite.writerScope`). itemId is the Wix post id (per-record `blog/post` edge, checked per entry). Reads each item, merges (writes replace in full), strips robots and canonical into `exclusions`, sends chunks of 20, reads back: only `verified` (every written tag resolves `TAG_SOURCE_ITEM`) is landed; `unverified-after-success`, `failed`, `failed-whole-call` and `not-landed` are retried. A robots or canonical the item already has is sent back unchanged. |
| SEO patterns | `GET/POST/PATCH /promote/seo/v1/seo-patterns/{pageType}`, `GET .../{pageType}/variables` | **VERIFIED LIVE** 2026-10-27. `ensureSeoPattern(wix, { pageType, tags })`: read, check `{{variables}}` (`invalid-variable` writes nothing), merge over the site's own pattern or the Wix default, create or set (a 409/404 re-reads once, never flips verb blindly), read back. A site-owned pattern is overwritten for the identities the source brings and returned as `previousSitePattern`; `defaultPattern` is always returned. Robots is never written; `PAGE_TYPE_NOT_ON_SITE` → `setup-missing-app`. No `WIX_DATA_PAGE_ITEM`. |
| Site SEO tags | `GET/PATCH /promote/seo/v1/site-seo-tags` | **VERIFIED LIVE** 2026-10-27. `setSiteSeoTags(wix, { tags, shareImage? })`: one verification tag per provider, then the source share image in its own PATCH. `shareImage` is `{ mediaId, sourceUrl }` with `mediaId` resolved per record through the gate (`shareImage.mediaId`); the `og:image` URL is the granted media file's own URL (read by id), and the client refuses any other `og:image`. An image that did not land resolves to nothing (`dependencyFailureActions: omit`), so the tags are still written; it, a not-ready file or a missing read-back returns `shareImage.outcome: not-written` with a `cause`, exclusion `site-og-image-not-written` and operator action `site-share-image-not-written`. An `og:image` tag in `tags` is never sent. The site's own `og:image` is kept unless the source image replaces it. Robots is never written (`site-noindex-refused`); a robots tag the site already has is sent back verbatim, because omitting it from the full-replacement PATCH would make the site indexable. Every call returns the operator action `site-indexing-launch-decision`. All three SEO surfaces need a site with an editor (HtmlWeb) instance: on a Create Project site with no template they fail with HTML 400/500/428 or `Missing HtmlWeb instance` (seo pitfall `needs-an-html-web-site`). |
| Stores brand | `POST /stores/v3/brands`, `POST /stores/v3/brands/query` | **VERIFIED LIVE** 2026-10-27 (`stores/brand`). `createStoresBrand(wix, { brand: { name } })`: one brand per call; the name is unique, so a 409 reuses the one brand with that exact name (`outcome: 'reused'`). Name only; other brand data goes to the CMS fallback. |
| Stores customization | `POST /stores/v3/customizations`, `POST /stores/v3/customizations/query` | **VERIFIED LIVE** 2026-10-27 (`stores/product-customization`). `createStoresCustomization(wix, { customization })`: standalone field names (`freeTextInput`, `customizationRenderType`; the product-side names are refused). Unique by name + type + render type; a 409 reuses the match only when its settings or choices are the same, otherwise `CUSTOMIZATION_NAME_CONFLICT` (name same-named groups apart). Attach to products by id from the product writer, restating the settings. |
| Stores promotion | `POST /stores/v3/promotions`, `GET /stores/v3/promotions/{id}` | **VERIFIED LIVE** 2026-10-27 (`stores/promotion`). A category-page banner, never a discount. `createStoresPromotion(wix, { promotion: { name, enabled, categories }, imageUrl })` imports the image, waits for READY, creates with `media.id` and reads the image back. Outcomes `created`, `reused` (a create whose reply was lost, found once in the same call; or, on a re-run of such a record with `{ readBackFirst: true }`, a promotion with every non-media field sent the same, found before any image import or create — a first attempt never looks, since two source banners may share a name), `image-failed` (nothing created), `image-cleared`. The payload path `promotion.categories[].id` is checked per record. |
| Stores back-in-stock request | `POST /back-in-stock-service/v1/back-in-stock-notification-requests`, `PUT .../{id}/mark-as-notification-sent`, `POST .../query` | **VERIFIED LIVE** 2026-10-27 (`stores/back-in-stock-request`). Needs setup steps `install-wix-back-in-stock` and `start-back-in-stock-collection` (else 428 `BACK_IN_STOCK_COLLECTION_DISABLED`). `createBackInStockRequest(wix, { itemDetails: { name, price }, request, notified, knownRequestId })`: creating sends nothing; `notified: true` marks it sent offline. A 409 duplicate is resolved client-side (Query filters on status only) or `deferred`. A mark whose reply was lost is read back; still unconfirmed it is `mark-unverified` with `requestId` (journal `succeeded_unverified` with that target id). A marked request no longer blocks a duplicate create, so a re-run of a record with a known request id passes `knownRequestId`: the request is read and finished, never created again. A new email creates a contact. |
| Reviews | `POST /reviews/v1/bulk/reviews/create`, `POST /reviews/v1/bulk/reviews/moderate`, `GET /reviews/v1/reviews/{id}?returnPrivateReviews=true`, `PATCH /reviews/v1/reviews/{id}/reply` | **VERIFIED LIVE** 2026-10-27 (`stores/review`). Needs `install-wix-reviews`. `createStoresReviews(wix, { records: [{ sourceStableKey, review }], readinessGrant })`: chunks of 100, each item checked against its own record (`entityId`, `author.contactId`), results by `originalIndex` (`created`, `already-exists`, `failed`, `unknown`). Rating 0-5 (bulk accepts 0). `moderateStoresReviews([{ wix, reviewId, status }])` sends every APPROVED/REJECTED moderation first, then reads them back in shared rounds. Moderate per batch, right after its create and before the task's next `evaluateTask`, with record clients bound to that batch's grant: a grant from an earlier evaluation is refused unsent (`moderation-failed`, `error.requestSent: false`); a review created earlier is moderated by gating its key again in the current batch. A failed chunk never hides earlier chunks' results (`failed` when nothing was sent, else `unknown`). Merchant replies (docs-verified, not yet live): `setStoresReviewReply(recordClient, { reviewId, message })` after create, with the review record's own client; `PATCH /reviews/v1/reviews/{id}/reply` is admitted only for that record's own review, reads before (same reply: `already-present`, nothing sent) and after (`verified` / `unverified`); over 1000 characters is `not-sent` (CMS shadow + ledger). |
| Contact labels | `POST /contacts/v4/labels`, `GET /contacts/v4/labels/{key}` | **VERIFIED LIVE** 2026-10-27 (`crm/label`). `findOrCreateContactLabel(wix, { displayName })` / `buildFindOrCreateContactLabelRequest`: Wix returns the label with that name or creates it (`newLabel`), so a retry or unknown outcome resends the same call; read back by key. Outcomes `label-written` / `label-reconciled-existing` / `label-unverified` / `label-failed`. The crosswalk target is `label.tagId` (5 chars): a V4 label IS the V5 contact private tag. |
| Labels on a contact | `POST /contacts/v5/contacts/{contactId}/update-tags`, `GET /contacts/v5/contacts/{id}?fields=TAGS` | **VERIFIED LIVE** 2026-10-27 (`crm/contact-label`). `assignContactLabels(wix, { contactId, tagIds })` / `buildUpdateContactTagsRequest`: one contact per call, assign-only, `contactId` in the path and the body so the readiness grant checks it and each tag id (per-record `crm/contact` + `crm/label` edges). Wix accepts a tag id that does not exist, so tag ids come only from the grant. Never put tags in the contact upsert: the default OVERWRITE replaces a matched contact's tags. Up to 1000 tag ids per call (the builder throws above that; split in mapping). Outcomes `contact-labels-assigned` / `contact-labels-unverified` / `contact-labels-failed`. |
| Member About | `POST /members/v2/abouts/query`, `POST /members/v2/abouts`, `PATCH /members/v2/abouts/{id}`, `GET /members/v2/abouts/{id}` | **VERIFIED LIVE** 2026-08-16 and 2026-10-27 (`members/member-about`). `upsertMemberAbout(wix, { memberId, content })`: query by memberId, PATCH the one found with its revision, else create; one re-query after a 409 (`ALREADY_EXISTS` / `INVALID_REVISION`); two Abouts for one member are `member-about-ambiguous` (nothing written). `memberAboutContentFromText(bio)` wraps a plain bio as paragraph nodes and returns null for an empty bio (skip it). Wix accepts an About for a member id that does not exist, so `memberAbout.memberId` comes only from the per-record `members/member` grant. Deleting a member leaves its About. **Journal (all three writers):** record `*-written` / `*-updated` / `*-reconciled-existing` / `contact-labels-assigned` as imported with the target id; `*-unverified` as `needs_verification` with the target id (counted unresolved); `*-failed` and `member-about-ambiguous` as failed, so the completion report and cutover handoff count them. A `*-failed` whose `error.requestSent` is `false` was refused by the client before sending: journal it `failed_retryable` with top-level `requestSent: false` and `failure.errorCode` from `error.code`, never as an uncertain write. |
| Direct REST (`sendDirectRest`) | any path | **Dev probes only.** Unmarked requests are refused as writes by import, setup and quick clients (`DEPENDENCY_READINESS_REQUIRED` in an import task). Never generated for an import; a native entity with no writer uses guarded raw requests. |
| Guarded raw requests (`sendGuardedRawRequest`, `buildGuardedRawRequest`, `buildGuardedRawReadRequest`, `verifyGuardedRawCanary`) | the entity's own Wix API, any path the agent picks | **Import tasks only, for a native or native-plus-cms entity with no reviewed writer**. The agent picks method and URL; the client refuses (`RAW_REQUEST_REFUSED:<reason>`) `DELETE` and a POST to a delete path segment (`…/bulk/delete`, `delete-by-filter`; `delete`), any host but `www.wixapis.com` (`host`), a path with `%`, `;` or an empty segment (`path`; paths are compared lower-case), a URL any toolkit builder or another entity's reviewed writer sends (`other-entity:<ref>` or `other-entity:toolkit`, built from the builder source and knowledge; the entity's own knowledge endpoint wins a tie), toolkit-only services (`reserved`: site mute, app install, CMS collections, site properties), and any entity that has a reviewed writer, except the records outside its `preferredWrite.writerScope` (item SEO for item types other than `BLOG_POST`). The client sends a private copy taken when `send` is called, so editing the request afterwards changes nothing. The task-entity and readiness-grant checks of a reviewed writer still run. Every call is journaled in `state/attempts/raw-requests.ndjson`; a call with no outcome is never retried (`RAW_REQUEST_OUTCOME_UNKNOWN`) until `resolveRawRequestOutcome` records the operator's check. Per run, the first record is the canary: until `verifyGuardedRawCanary` passes on a read the client made, any other record is refused (`RAW_REQUEST_CANARY_PENDING`); a mismatch holds the entity for the rest of the run (`RAW_REQUEST_ENTITY_HELD`). `rawRequestSummary(projectDir)` gives the completion-report and cutover rows. |

## Contact fields

Writers send emails and phones exactly as given; nothing replaces them (safe mode was removed;
notifications rely on the site mute). Target domain entity files may define
`contactFields[]` with `{ kind, targetPath, source, notes }` entries naming the request-body
paths that carry an email or phone. The order contact-field rules (`order-history.js`) read
their list from `ecom/order`'s `contactFields[]`.

### Stores subscription validation

`lib/wix-writers.js` exports the Stores subscription contract and deterministic helpers:

- `STORES_SUBSCRIPTION_CONTRACT`
- `normalizeStoresProductSubscriptions`
- `validateStoresProduc