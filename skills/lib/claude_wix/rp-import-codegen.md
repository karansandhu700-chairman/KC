---
name: rp-import-codegen
description: Generates migration readers, transforms, setup plans, and thin Wix write specs from schema and mapping artifacts. Use when producing runnable extract/import code under the migration project.
---

# rp-import-codegen

Generate source readers, transforms, setup/import entrypoints, and thin Wix write specs from approved migration artifacts.

The mapping step owns every semantic decision. Implement the recorded operation, transform,
reference policy, custom storage and temporary handling; do not choose an alternative or
invent a missing default. Report the exact unanswered decision/output to mapping and emit
no affected write behavior. A missing helper for a complete decision is implementation work.
Validate generated output against mapper-authored examples before execution.
The field-mapping example runner returns `mappingQuestions` with the source entity and
exact missing contract elements. Return them to mapping before generating affected writes;
independent complete decisions may still be exercised. Never fill these questions in code.

Vendor `lib/operation-assessments.js`, `lib/setup-producers.js` and `lib/mapping-recovery.js`
with their shared dependencies. Preserve pinned assessment/source/membership evidence and
the mapping gap ledger. The dependency gate and immediate transport check enforce withheld
fields and measured record holds. New mapping decisions use the mapper's
`references/knowledge-and-recovery.md` contract. Reuse the normal builder-held inventory
for record holds; preserve deferred source/intended dispositions without omission waivers.

For repairs, generate code only after mapping and approval are revised. Use
`mapping-recovery.repair({projectDir,gapId,sourceId,targetId,mappingPlanDigest,outputId,
expected,readTarget,writeTarget,verify,runId,taskId,siteId})` for each affected output.
`expected` comes from the mapped pure builder. The helper obtains the last verified field
state from the source/target-bound attempt journal; before the first repair the withheld
field must still be absent or already match the expected result. Caller-supplied baselines
cannot authorize overwriting an edit.
Use the normal capability-bound, readiness-gated writer for `writeTarget` and the ordinary
read-back comparison for `verify`. This helper validates current mapping/source/crosswalk
identity, reads before update, journals before transport and records verified output evidence.
When the update supports a revision/precondition, bind it to the current read; a conflict
keeps the gap open and returns to reconciliation instead of overwriting a concurrent edit.
For a record hold, the ordinary importer handles create/reconciliation first; this helper
only verifies the existing target and never issues another create. Several correction paths
require verified evidence for every path before a record's gap closes. Rebuild completion
and handoff after repair; do not close gaps by deleting projections.

## Purpose

This skill turns the schema, mapping, and setup decisions into implementation files under the active migration project.

## Required inputs

- `migrations/<project>/source-schema.json`
- `migrations/<project>/mapping/mapping-plan.json`
- `migrations/<project>/setup/setup-plan.json`
- `migrations/<project>/setup/setup-requirements.json` when setup affects write paths

Prefer the machine-readable artifacts above. Markdown review files are secondary renderings
for humans, not the primary codegen contract.

## Dependency readiness contract

Copy `lib/dependency-readiness.js`, `lib/import-task-runner.js` and their shared dependencies into
the generated runtime (`src/lib`, with `src/resources` for `rp-target-wix/lib`).
Bind the execution manifest to the approved mapping plan with `mappingPlanDigest`.
Each import task declares canonical `entityRefs`, the domain knowledge's `dependencyRefs`,
and matching `dependencyEdges`. Every edge has exactly one producer: an import task,
all bound setup step IDs, or an approved census disposition. Run `validateManifestForProject(projectDir)` after writing the candidate manifest; it loads the real census adapter and calls `bindDependencyProducers`. Validate the complete graph;
missing, unreviewed, multiply bound or cyclic dependencies stop codegen.

Declare `sourceBindings: [{ ref, sourceEntity, keyField, keyPrefix, manifestPath, extractPath }]`
on tasks so the runtime can bind source keys to the complete extract and its manifest. Bind every contributing source separately, including multiple census/source populations targeting one ref; the pass records each manifest, extract and declared read plan without overwriting another source. Stamp attempts with the owning task ID and crosswalks with that binding’s source entity and raw source ID. Use the canonical target `domain/entity` on attempt/crosswalk rows; the gate also recognizes the existing singular, dotted and hyphenated forms for the same ref. A key outside that ref’s current source population, a key from another entity in a combined task, or mismatched evidence identity cannot resolve.
Use `dependencySourceBindings` for excluded source-key associations. Preserve the reviewed
mapping's census links rather than guessing associations from names. Setup-produced edges
always use `task-complete`; use `per-record` only where target knowledge explicitly permits
it for an import or excluded import dependency.

**Dependencies with no separate producer.** Copy `lib/dependency-proofs.js` with
the readiness library. Also vendor `lib/target-import-support.js`, `lib/config-env.js`, `lib/wix-auth.js`, `lib/import-interruption.js`, `lib/egress-proxy.js` and
the selected target knowledge with their relative module layout: reconciliation and the
shared Wix client read them.
Declare `writeOperations: { "<entityRef>": "<operation>" }` on every
import task whose approved mapping row resolved an operation with a reviewed contract (product
`createStoresProduct`, member `createMember`, order `importOrder`); the contract scopes its
refs (Import Order carries no `ecom/shipping-option` or `ecom/delivery-profile` reference) and
its approved `dependencyProofs`. Do not hand-derive edges: write the tasks, call
`deriveDependencyEdges(projectDir, manifest)` and copy each task's `dependencyRefs`,
`dependencyEdges` and `dependsOn`, then validate as above. Producers may also be
`no-producer` (with each proof's `operationContractDigest`), `secondary-output` (a member
task's verified contacts satisfying a per-record contact reference when no contact import
exists), `child-output` (a product task's verified variants satisfying a per-record
`stores/product-variant` reference; it requires `writeOperations` on the product task) or
`inherited` (a transitive ref carried by an intermediate dependency, or a child ref whose parent
has no child producer; never written directly). `pending-setup` from the mapping preflight must become a real setup step here, unless an import
task in this manifest writes that entity: then the import owns it and no setup step may list it
(`setup_step_claims_import_entity`). A dependency on an entity the same task writes gets no edge.
A task is never its own producer: validation refuses `task_depends_on_self`,
`dependency_edge_self_producer` and `task_depends_on_cycle`. Regenerate the edges; never hand-edit
`dependsOn`.
- Payloads must not write a proof's guarded paths; the gate and transport refuse them
  (`dependency-proof-contradicted`).
- Order line variants (Stores Catalog V3): write `catalogReference.options.variantId` from
  `resolveReference('stores/product-variant', variantKey, 'lineItems[i].catalogReference.options.variantId')`
  beside `catalogItemId` from `resolveReference('stores/product', productKey, ...)` on the same
  line. `variantKey` is the exact `sourceKey` the product import used for that variant expectation.
  The gate reads it from the product's verified receipt and refuses a variant of another product
  (`dependency-identity-pair-mismatch`); an unready or unknown variant defers the order. A
  variation absent from the complete source variation extract requests no variant reference: keep
  the product link, SKU and description lines.
- Order buyers: build `memberCrosswalk` with `order-buyer.js` `gatedMemberCrosswalk({
  resolveReference, memberKeyPrefix, loginEmailFor })`, so `buyerInfo.memberId` resolves
  through the gate; an unready member defers the order, a corroboration mismatch drops the link.
- Member contacts: after Create Member, call `verifyMemberContactIdentity(wix, { memberId,
  contactId, siteId, outcome })` and record its `identity` in the member crosswalk row's
  `secondaryIdentities` (keep `outcome: "unknown"` unless evidence distinguishes new from matched).
- Product media from URLs: never resend the landed product. Observe with
  `observeStoresProductMediaIngest(wix, { productId, expectedItems, initialProduct })`, passing the
  sent `{ url, altText, displayName }` items: it verifies each intended item (a matching count, a
  wrong image or a duplicated media ID does not verify). Policy is pinned: one initial read plus at
  most four, 15s apart, 60s window. Start observations concurrently; do not hold a worker or request
  slot per product while it waits. Record an `unresolved`/`unverifiable` result with
  `recordWithinWriteGap({ grant, taskBinding, sourceStableKey, ref: "media/media-file", targetId,
  code, observation })`; clear it with `resolved: true` and a later `verified` observation for the
  same target and items. Only observations the writer returned are accepted as evidence, and the
  observer only judges unmodified Wix responses for that product and site: pass the create
  response (or a read) itself as `initialProduct`, never a copy or a cached object. Gap records
  are serialized per project and stay recordable with the grant that admitted the write.
- A member-produced contact and a member ID on the same order must belong to the same member;
  the gate and transport refuse a mixed pair (`dependency-identity-pair-mismatch`).
- Product media ids: the `media/media-file` edge is per-record. Resolve each
  `media.itemsInfo.items[n].id` with `resolveReference`, placing each resolved id at the next
  free index; never read media ids from the crosswalk (an id the gate did not resolve counts only
  when it is exactly one ready media record's target; otherwise the gate drops it and records it).
  A product never waits for an image: one that is not ready yet, held, or failed resolves to
  `undefined` (`dependencyFailureActions: omit`); skip it. The gate records each pair in
  `execution/dependency-readiness.json` `omittedReferences` (`pending`, `held`, or the reason it
  cannot land). Media patch pass, after the media task's last wave and again after any media
  `--failed-only`: call `omittedReady({ taskBinding })`; gate each listed product again with its
  full gallery; send `patchStoresProductMediaVerified(recordClient, { productId, items })`; when it
  returns `landed: true`, call `recordOmissionsResolved({ grant, taskBinding, sourceStableKey,
  readBack: result.product, targetId: productId })`. Rows still open for a landed product become
  `dependency-omitted-after-failure` cutover items, except where the entity declares
  `dependencyFailureCutoverItems` (the site share image): its writer already reports the gap as
  that cutover item, so no media patch pass runs for it.
- Interleave per-record producers with their dependents (media and products): vendor
  `lib/dependency-waves.js` and call `planDependencyWaves({ dependents: [{ sourceStableKey,
  needs }], producerKeys, waveSize })`. For each wave, write its `producerKeys` through the
  producer task, then its `dependentKeys` through the dependent task; media no product names
  come last. Call `finishTaskPass` for each task once, after its last wave (a full pass that
  finished in this run is final for readiness). Then resume the dependent task's deferred
  records once. Products sending URL galleries name no media (`needs: []`) and start at once.
  On a fixture of about 400 products and 1,000 media files, products finish in about half the
  time with media ids, and in about a tenth with URL galleries.

Every import task builds on the site's regional setup step: `evaluateTask` holds a money-bearing or wall-clock
task (stores, ecom, gift cards, pricing plans, bookings, events) whose currency or time zone was kept, is unknown
or spans several base currencies, as a blocked `site/locale` row. Nothing extra is needed in generated
code: skip a held task, never retry it in the same run, and let the others proceed. Never create a write client
for a held task.

Use approved excluded dependencies as disposition producers, without generating an import
task for a missing writer. Product tag edges use the declared per-record mode and exact
`tags.publicTags.tagIds[]` reference path. Preserve the approved source membership and use
`resolveReference` for populated tag references, including excluded tags: its approved omit
rule returns no ID and the payload must omit that path. Never pass an undefined array item,
invent an ID, remove the manifest edge, or turn a held tag task into a completed task. Products
whose complete source record has no tags need no tag lookup; unknown or incomplete source
evidence is not an empty tag population. Keep the exact mapping gap and missing behavior in
the existing completion and Migration review handoff after supported product writes.

### Per-record tasks: call the shared runner (required)

Generated code holds only store-specific mapping. For a task that writes one record per
request, call `lib/import-task-runner.js` `runRecordTask` and supply only:

- `build(record, resolvers)`: the reviewed pure builder. It returns the gate payload, or the
  decided hold `{ status: 'held', holds: [{ decisionId, code }] }`.
- `send(recordClient, payload, record)`: the reviewed writer call. It returns
  `{ targetId, revision?, findings?, crosswalkExtra? }`.
- `reconcile(recordClient, payload, record)` when the target can be searched: `{ targetId }` for
  exactly one match, `null` when there is none, `undefined` when it cannot tell. The runner has
  a reader for `stores/category`.

The runner never holds or refuses a record that would otherwise import. It defers only decided
builder holds. A child whose parent did not land is written without the link. An earlier create
with an unknown outcome is adopted when exactly one match is found. Otherwise it is created, and a
possible duplicate is recorded when the lookup could not rule the earlier create out. Each such
loss is a finding on the record's journal row and a `dependency-reference-gap` cutover item.

```js
// Vendored with the shared runtime, like dependency-readiness.js.
const { runRecordTask } = require('../lib/import-task-runner.js');
const taskBinding = bindTask({ runCapability, taskId: 'stores/category' });
const result = await runRecordTask({ taskBinding, wix: taskClient, sourceSystem: 'woocommerce',
  build: (record, resolvers) => buildStoresCategory(record, resolvers).category,
  send: async (recordClient, category) => ({ targetId: (await writers.createStoresCategory(recordClient, category)).id }) });
```

The runner reads the task's source binding and extract, and then for every store:

- it skips records already crosswalked;
- it evaluates and gates each batch, then binds each record client before writing a `started` row;
- it defers decided holds (the gate defers them as `builder-held` with their reasons);
- it orders a same-entity tree parents first, and fills the parent id (see "Same-entity
  hierarchies");
- it looks up an earlier attempt whose outcome is unknown before sending, and adopts a single match;
- it writes a terminal journal row for every attempted record, plus the crosswalk row;
- it calls `finishTaskPass` when the pass is not stopped.

Do not re-implement any of these in generated code. Keep a hand-written loop only for a
writer the runner does not cover: bulk writers, composite flows (orders, members, products
with variants) and quota-held secondary writes. That loop still follows the gate contract below.
A transform that must decline a record with a named reason returns
`{ deferred: true, reason }`; the gate records it in `execution/dependency-readiness.json`
`referenceGaps` (a cutover item), never in `mapping/review/mapping-gaps.json`.

Import the gate's `startImportRun`, `bindTask`, `evaluateTask`, `gateBatch` and
`finishTaskPass`. For EAV extracts, source bindings additionally name the existing project-relative `readPlanPath`; the gate reuses the shipped EAV completeness and file-digest validator rather than treating a missing snapshot total as empty. Create one import run, bind each task, and create its Wix client from the
returned capability. Immediately before every batch, including each selective/resume
path, evaluate the task and pass the source-keyed records through `gateBatch`.
Each `gateBatch` input is `{ sourceStableKey, transform: async ({ resolveReference, resolveTaskReference, resolveSetupReference }) => payload }` (or `{ sourceStableKey, payload }` when it needs no target references). Transforms receive `resolveReference(ref, sourceStableKey, path)` for per-record edges and `resolveTaskReference(ref, sourceStableKey, path)` for task-complete import edges after a complete or finished-partial current producer pass (empty producers cannot resolve a key). A finished partial producer releases unrelated records; only a record naming a parent that cannot land ends `dependency-parent-final` without a write and becomes a cutover task. A producer whose only missing keys are approved builder holds is `complete-with-holds`, and a reference to a held key follows the same per-record final/hold handling. They also receive `resolveSetupReference(ref, sourceStableKey, path)` after setup passes, and `resolveSameTaskReference(ref, sourceStableKey, path)` for a parent the same task writes (see "Same-entity hierarchies"). They do not read a crosswalk or choose target IDs themselves. Use concrete indexed paths for repeated order fields. Send only
the returned `send` payloads, with each request's `sourceStableKey` and that batch's
`readinessGrant`. Use `writers.bindRecordClient(taskClient, { readinessGrant: grant, sourceStableKey })` for existing writer composites, or `writers.withReadinessGrant(request, { readinessGrant: grant, sourceStableKey })` for individual builders. These retain trusted read/auxiliary marks. A valid grant never authorizes a raw or altered writer request; object-spreading a marked request loses its authority. Principal payloads still match every resolved reference. Closed product patch builders bind the current record’s product and compare references under each changed top-level field; omitted fields retain the existing product state. Only the closed media/payment/extended-field auxiliary builders omit those principal paths. For standard product stock, get the current product through the bound record client, call `registerImportInventoryScope(recordClient, canonicalProduct, targetProduct)`, and pass that record client to `storesInventory.reconcileInventory`. The same-record principal write or current site-bound crosswalk establishes product ownership; exact variant-choice matches, requested stock and actual location/item reads bound the composite. This preserves standard quantity/location mappings without expanding quick Shopify’s separate exception. Persist/report the returned deferrals without substituting empty IDs.
The gate appends its own deferred attempt rows; do not append a duplicate deferred outcome. The runner appends started and terminal rows for attempted sends and persists confirmed crosswalks through the shared writers. Call `finishTaskPass` with the actual selection mode only after the pass finishes. Selective
work never establishes a full/empty pass. The append-only `state/readiness/task-passes.ndjson`
is evidence; `execution/dependency-readiness.json` is a diagnostic projection, not authority. Prerequisite deferrals remain current recovery work after admission, `started`, uncertain outcomes or failed retries. Only a current-site confirmed `imported`/`skipped_already_imported` outcome for the same task/key clears that lineage; admission is not completion. The runtime updates this task-scoped recovery index from journal deltas, and completion uses the same reducer.

`--describe` must include `dependencyReadiness.tasks` with each task's ID and exact
`{ ref, mode }` edges. Run `import-contract-verify` against the manifest; it also refuses an
emitted edge mode that differs from current domain knowledge (`dependency_edge_mode_mismatch`), so
a stale manifest/descriptor pair is regenerated, never matched to itself. One exception keeps
shipped manifests valid: an emitted `task-complete` edge that target knowledge lists in
`legacyTaskCompleteEdges` (it became `per-record` later; it waits for more, never less) is
accepted and checked as it was when emitted. Generated importers
must obtain capabilities only through the dependency gate: no setup/quick/probe issuer,
caller-supplied phase, raw request escape, or direct execution-capability import. Site reconciliation uses `reconcileSiteEvidence({ taskBinding, readBack })`; reuse the existing unresolved-write reader/comparison against the recorded write. The callback returns `{ result, matchesRecordedWrite }` with the actual unchanged marked-read response from this site's registered client; a boolean or hand-built response never restamps evidence. Tasks with
no dependencies still require their task capability and batch grant. For source orders call `orderShippingReadiness` from `lib/order-reference-readiness.js` with the bundled, verified `selectOrderReferenceMapping()` conclusion and the reviewed source delivery/pickup mapping as its `{ logistics }` option. Preserve source tax amounts/breakdown separately; omission of a target tax-group ID never permits losing source tax values. A missing or inconclusive conclusion returns a deferred reference-fidelity result; preserve it through `gateBatch` so the journal and existing mapping-gap ledger expose the affected records. No stored API response or accepted source ID proves dashboard fidelity. Always carry source currency explicitly: Import Order may store an empty currency rather than applying the documented site default. Keep the existing
read-back gate below: readiness does not replace write verification or authorize resends.

### Adopt-only tasks (mapping `writeMode: "adopt-only-no-writes"`)

When the approved mapping adopts what a quick pass already created (`kind: "adopt-existing"`,
`writeMode: "adopt-only-no-writes"`, e.g. products and categories after a quick pass), emit a task
for that ref with `adoptOnly: true`. It reads and verifies; it never writes (the writer refuses
`ADOPT_ONLY_TASK_WRITE_REFUSED`), so it declares no write-only dependencies: `dependencyRefs` and
`dependencyEdges` are empty and no producer is needed for brand, product customization, tags or
media. A task depending on it names the adopted ref and stops there. The flag is honoured only
when the mapping plan marks every ref of the task adopt-only; otherwise validation reports
`dependency_adopt_only_unapproved:<task>` and the creating-task rules apply. The reverse is
refused too: a task owning a ref the plan marks adopt-only but emitted without the flag fails
with `dependency_adopt_only_unmarked:<task>`, so emit the flag for every such task. A target
whose rows mix adopt-only and creating modes fails with `dependency_adopt_only_mixed`. The mapper
preflight, `deriveDependencyEdges` and the runtime gate read the same plan rows through one
resolver, so they draw the same edges. Never set the flag to skip a dependency of a task that
creates records.

Declare its `sourceBindings` as usual with `keyPrefix` `<sourceEntity>:` and a `keyField` whose
value is the plain source id (a gid is `lib/crosswalk-adoption.js` `normalizeSourceId`'s id tail).
The importer's first step seeds the standard crosswalk from the quick crosswalk, either by
`node skills/wix-replatform/scripts/crosswalk-adopt.js --project-dir <project>` (add `--dry-run`
to only count) or by calling `adoptCrosswalk` from the vendored `lib/crosswalk-adoption.js`
with `deriveBindings(projectDir, { contract })`. It appends the missing rows, never overwrites,
and reports conflicts (a different existing target, one Wix id claimed by two source ids) without
writing them; membership and tag sections are not seeded. A seeded row is a claim, not a result:
the task then reads each adopted record by id (slug marker for products), appends the
`skipped_already_imported` attempt row for the keys that match, and leaves the rest unready and
reported. Variant ids are not in the quick crosswalk; read them from the Wix product when a
dependent task builds its payload.

## Generated read-back gate contract

**Builder-only step (before mapping approval).** When `rp-mapper` asks for it, generate only
the pure `buildWrite(record)` module (for example `src/import/build-write.<entity>.cjs`) from
the draft decisions' transforms: record in, request body out. Generate no reader, setup or
import executor, descriptor, manifest, Wix client, capability, network or file write in this
step; `read-back-gate.js inventory` refuses a builder that references them, and
`import-contract-verify` refuses a project with no generated importer. The live importer is
generated only after the named approval.
The builder, like every generated transform, never reads crosswalks, `local-state` or
`data/source-extract`; references come through gate-owned resolvers. The readiness scan skips
only the file's header comment (before any code), so put provenance notes naming the source file
there; a comment after code is scanned as text like the code around it.

The builder must honor each output's `appliesWhen` exactly. Write the output when the predicate
holds on the source record and its sources are populated. Leave it out entirely when the
predicate is false: no placeholder, empty object or default value. An empty array such as
default-variant `choices: []` counts as absent. Never infer applicability from lookup `cases`
prose. If the decided transform needs a condition that no `appliesWhen` states, return it to
`rp-mapper`. `validate` reports `Builder omits an applicable output` / `Builder emits a
non-applicable output` with the output and record count. The gate refuses such a canary before
writing (`builder-missing-intended-field` / `builder-emitted-inapplicable-field`), and refuses to
compare such a sample.

A record the decided transform cannot write is held, not written partially: return
`{ status: 'held', holds: [{ decisionId, code }], … }` with one named reason per hold (a hold
without a reason is refused, `builder_hold_invalid`; `decisionId` must be a decision of that
entity in the plan, `builder_hold_unknown_decision`). `inventory` keeps the held record in source
coverage, lists it with its reasons (`records[].held`, `heldRecords`) and leaves it out of output
applicability and the canary universe; the held set is part of the inventory digest, so approval
binds it. The read-back gate refuses a held body (`builder-held-record`). The dependency gate
defers a held payload as `builder-held` with its `decisionId:code` reasons and never sends it.
`runRecordTask` relies on that, so generated code neither catches nor re-journals holds.

For `order`, `member`, `contact` and `product`, reuse that reviewed pure `buildWrite(record)`
module unchanged (the read-back inventory pins its SHA-256; a change makes it stale) and the
entity decision's copied `readBackContract`. Generate no new omission policy or
comparison rules. Each mapping row retains its exact `sourcePaths[]`, canonical `writePath` and
`readPath` or `unverifiableReason`, with `fieldDispositions[].mappingRef` pointing to that row.
Copy the bundled read-back libraries with the shared runtime; importing a CLI must not execute
an extract or write. Other entities call `declaration(entity, { verificationKind, reason })`
from `lib/read-back-gate.js` and retain that explicit coverage declaration in their manifest.
`verificationKind` is one of `contact`, `product` or `none` (`VERIFICATION_KINDS` in
`lib/entity-verification.js`). Members, orders and other entities with their own verification
flow declare `none`. The completion report refuses any other value at the end of the import;
`import-contract-verify` refuses the same values at codegen, with the file and line. The manifest
validator and the declaration do not check the value.
Persist it with `recordDeclaration(projectDir, runId, entity, { verificationKind, reason })`
from `lib/read-back-summary.js`; the existing gate artifact then supplies completion and CLI
coverage reporting. A non-gated declaration never replaces gated-domain or earlier gate evidence.

Write every gated entity (`order`, `member`, `contact`, `product`: an entity decision with a
`readBackContract`) through `runGatedEntity` from `lib/read-back-gate.js`. Do not
construct `ReadBackGate` or call `prepare`, `executeCanaries`, `verifySample` or
`reconcileInterval` yourself; `import-contract-verify` warns (never refuses) when no generated code
calls `runGatedEntity`.

```js
const { runGatedEntity } = require(path.join(toolkitRoot, 'lib/read-back-gate.js'));
const gate = await runGatedEntity({
  projectDir, runId, siteId, wix, entity: 'product', records,      // source records, any order
  buildWrite,                       // the reviewed pure builder, unchanged
  write: async (record, expected) => …,   // one record: the confirmed write, or { deferred: true, reason }
  writeBatch: async batch => …,     // optional bulk writer: [{ sourceId, targetId, findings }]
  sourceKeyOf: id => `product:${id}`,     // the journal's sourceStableKey for a source id
  marker, variants, read, lookup, repair, sourceSiteHost,           // entity options, as before
});
// gate.status: 'passed', or the gate's stop status; gate.written: the writeBatch/write outcomes.
```

`runGatedEntity` is the shared write wrapper: while it invokes `write` or `writeBatch`, it
tracks non-read calls through the supplied `wix.send`. If a generated writer throws before any
mutating request is sent, the wrapper annotates an otherwise-unclassified error with
`requestSent: false` before the gate handles it. Throw the original coded error (for example
`REFERENCE_UNDECLARED`) and do not guess or overwrite `requestSent`; an exception after a
mutating send remains uncertain and must retain the gate's read-back protection.

It loads `execution/read-back-inventory/<entity>.json`, prepares the gate, reconciles a suspect
interval carried from an earlier run, and settles a canary an earlier run sent that the target
rejected with a readable 4xx (written again, never looked up as uncertain). It then runs the
canaries and writes the remaining records in stable source order, in batches of at most 200. It
samples every 200th and the last landed record, and a failed sample stops new batches until
`reconcileInterval` clears it. A missing inventory or a failed preparation stops the entity
before any write. The `write` callback returns the confirmed write, or exactly
`{ deferred: true, reason }` when it declines before sending anything (for example, `gateBatch`
deferred the record), with no other keys. Never return a deferral after a request may have been
sent; a deferral that carries an id or any other key is treated as a possible write. The gate
records a deferral as not sent, stops with `canary-write-deferred`, and writes the record again
on the next resume.
The inventory is built by the streaming `scripts/read-back-gate.js inventory` command using the
same builder; a missing extract means the check was not run. Validation requires the reviewed
mapping, decision, resolution and inventory bindings. Missing, stale or incomplete field
accounting holds the entity. Populated omissions require the existing identified mapping
approval user action, including all four current references; 1-click cannot approve them.
The deterministic canary schedule covers every populated intended write path, with a default
ceiling of ten records; raising it to at most thirty requires the recorded user decision.
Canaries run serially, stop at the first failed or unknown verification, and are excluded from
the later writes. A run that sends no write for a gated entity records `not-run-no-writes`; it
adds no new stop when an earlier run holds that entity's gate result.

Pass the loaded write-verification state to completion instead of carrying each writer's report:
`createCompletionReport({ …, verificationState: await require(path.join(toolkitRoot,
'lib/write-verification-state.js')).load(projectDir, siteId) })`. A `verification[entity]` the
caller passes still takes precedence.

An uncertain send is reconciled through the gate's existing identity lookup before any retry.
Every lookup page and by-ID read must use the gate's budgeted read proxy (`reads.wix`), including
product catalog sweeps and contact candidate reads; a failed or truncated lookup is unknown,
never permission to send again. A product `read` hook that joins variant stock (Get Product V3
returns none) calls `storesInventory.resolveInventoryLocation(wix)` and `readInventory(wix, …)`
with the `wix` it is given; Query Inventory Items and its location query are registered bounded
reads. Preserve the gate and write-verification evidence across
resumes. Never rewrite an imported order. Contact, product and member repairs use the gate's
single-attempt-per-contract rule, unchanged revision marker and existing update path; a member
repair writes its contact with that contact's current revision. Never overwrite a record edited
since import.

When `ensureMember` removes a phone through its approved phone-collision guard, compare against
the request actually sent and preserve the writer's `guard-dropped` paths in the gate summary.
Canaries record it automatically. For bulk writes, return each record's `findings` array from
`writeBatch` (or `write`); `runGatedEntity` passes it to the gate, which persists only the
recognized collision finding. Samples and `reconcileInterval` then exempt only that record's
guarded phone path. A missing target phone is never treated as a guard.
Do not turn that guard into `notMigrated`, an observed Wix loss or a fabricated placeholder
phone. Pending product-media processing is unknown until bounded settlement resolves; it cannot
be classified as a permanent dropped field or used to approve an omission. A media item has
landed when it carries its own id: `image.id`, or `video.id` with `mediaType: VIDEO`
(`storesProductMediaItemLanded`); a landed video is never re-sent.

**Product videos.** When `execution/product-videos.json` has `attach[]` rows, the
product task attaches them after the product's verified create, under that record's grant:
`writers.attachStoresProductVideos(wix, { productId, videos })`, with `videos` from
`lib/product-videos.js` `videosWithRecordedFiles(projectDir, row)` (Wix Media import as VIDEO, wait
for READY, then the file id after the kept images; a gallery that has not settled is `deferred`; a
re-run skips videos already on the product and never imports a recorded file twice). Record every result with `lib/product-videos.js`
`recordProductVideoOutcome(projectDir, { productSourceId, productId, result })`; the completion
report derives `product-video-not-attached` and `product-video-manual` from the plan and those
outcomes. Never author those actions yourself, and never send a video as a `{ url }` image item.

Never author `read-back-*` operator actions (a generated `recordStop` pushing
`read-back-sample-failed` into memory): `writeCompletionReport` drops every caller action whose
code starts with `read-back-` and derives them from `execution/read-back-gate.json`, which
`verifySample`/`stop()` already persist. A stopped run reaches that writer through the shared
interruption wrapper (see "Stops and interruption" below).

Completion must retain `execution/read-back-gate.json`. Call the existing completion-report
writer so its read-back producer supplies actual per-entity statuses, path counts, pending
settlements, observed losses, approved omissions and merchant acknowledgements, plus recovery
operator actions. Do not infer a pass from a successful HTTP write or emit a separate success
summary. A held, not-run or unknown gate keeps the run incomplete, and missing acknowledgement
for an approved omission remains a pre-launch task. The toolkit creates that acknowledgement
request itself; a large approved set is listed in a sha256-pinned
`execution/review/read-back-omissions-<entity>-<requestId>.json` that the bounded prompt points
to, so never shorten, rebuild or re-create the request in project code. A later run's `prepare` takes over another
run's unprepared entry (the completion `gate-not-run` placeholder); only its own verification
clears it. Held records stay in `readBack` and the `read-back-held-records` operator action.

## Source read contract

Generating a correct reader requires platform-specific knowledge — auth model,
pagination, rate limits, and REST quirks. That knowledge lives in the matching **source
adapter** skill, not here, so this skill never names a platform. Resolve the adapter from
the `platform` field in `source-schema.json` via the naming convention `rp-source-<platform>`
(e.g. `platform: "wordpress"` → `rp-source-wordpress`) and read its "Read contract"
section. The operational facts should already be recorded in `source-profile.md`; use the
adapter to fill any gaps rather than guessing. `rp-execute-import` runs the reader you
generate and stays platform-agnostic — so the platform specifics must be baked into this
generated code, not deferred to execution.

Adding a new source platform therefore requires no change to this skill: a new
`rp-source-<platform>` adapter is enough.

### Reading plugin-provided entities

Entities that came from a source plugin carry extra `sourceMeta` the generated reader must
respect. These are read mechanics, not mapping decisions:

- **`origin: "embedded"`** — the records live inside a property of a parent record
  (`propertyPath`) on an already-fetched route (`embeddedIn`). Extract them from the parent
  fetch. Do **not** issue a second request per parent; some of these plugins have no route of
  their own at all.
- **`requiresParent`** — a sub-collection route parameterized by the parent id
  (`.../{id}/notes`). Read the parent first and iterate; order this after the parent entity in
  the dependency graph.
- **`channel: "plugin-rest-child"`** — a sub-resource on a CORE collection this plugin does
  not itself profile (e.g. WooCommerce orders), so it cannot use `requiresParent` (which
  points at another entity declared in the same profile). `route` carries a `{parentId}`
  template (`/wc/v3/orders/{parentId}/notes`); `parentRoute` names the collection route to
  iterate for real parent ids. Unlike discovery's `sampleChildEntities` (which checks only a
  representative few parents), the generated reader must iterate **every** parent record from
  `parentRoute` and fetch its child route — that full iteration is what actually migrates the
  data; the discovery-time sample only confirmed the shape is real.
- **`context`** — when the adapter says view and edit contexts return different data, request
  the one the entity declares. Requesting only one context can silently halve the result set.
- **Per-plugin credentials** — some plugin APIs use their own key system rather than the
  platform credential. Load them from project-local config like any other secret, and fail
  loudly with the missing key name rather than falling back to unauthenticated reads.
- **`recognized: false`** (derived entity) — no plugin-specific read contract exists; read it as an ordinary
  `wp/v2`-style collection using the shared transport. Do not invent plugin-specific handling
  for it.
- **`requestMethod`/`requestBody`** — the entity's real read path is not a plain GET
  collection; it is a declared non-GET method with a JSON body template. The
  generated reader must issue that exact method/body, not fall back to a GET.
  - A body value of the form `"$SAMPLED_IDS:<route>"` names another route whose record count is
    UNKNOWN and possibly unbounded (e.g. an entire product catalog) — never resolve it against
    one fixed id list fetched in a single request, at discovery time or at execution time,
    because `<route>` may hold far more ids than fit in one page or one request body. The
    generated reader must instead: (1) paginate `<route>` to exhaustion (every page, not a
    capped sample); (2) split the collected ids into bounded batches (mirror
    `lib/sampled-ids-batch.js`'s default of 50 ids per batch — do not send an unbounded id list
    in one request); (3) issue one request per batch against this entity's own route, with the
    placeholder resolved to just that batch's ids; (4) normalize each batch's RAW, unmodified
    response (envelope resolution, then `responseFragmentGroupSize` reassembly below — never
    pre-coerce a non-array raw response to an empty list before normalizing it, since an
    enveloped response is legitimately an object, not an array, until unwrapped) and merge the
    batches, deduplicating by `recordKeyField` (default `id`) — the same record can otherwise
    appear once per batch it happened to match; (5) stop and record the run as an explicit
    failure/deferred outcome on the first page or batch that cannot be read OR whose normalized
    result is not a valid array shape (a batch that doesn't match the declared envelope/fragment
    contract must defer the whole entity, not be counted as a legitimate empty batch — that
    would produce an exact-looking but false zero) — never emit a partial/undercounted or
    falsely-exact result as if it were complete. `rp-source-wordpress/lib/sampled-ids-batch.js`
    implements this exact algorithm (`collectAllIds`, `queryInBatches`) for `wp-discovery.js`
    itself; a generated reader for another platform must reproduce the same five steps, not
    invent a different policy.
- **`responseFragmentGroupSize`** — the response arrives as N separate flat single-key array
  entries per logical record instead of one object (a plugin bug some source APIs have). The
  generated reader must chunk the raw array into groups of N and merge each group with
  `Object.assign` into one record before any mapping/transform runs or any count is emitted —
  per batch when combined with a `$SAMPLED_IDS` requestBody above, mirroring
  `wp-discovery.js`'s `inspectEntity`/`normalizeResponseRecords` handling of the same field.

### `structure-bridge-plugin` entities (`channel: "db-only"`)

**New bound entities use the project-local plan contract in
`rp-source-wordpress/PLUGIN-READ-PLANS.md`.** Carry `sourceMeta.extractionPlan` literally
from canonical discovery through mapping. A profile is optional; absent/invalid plans
remain typed deferrals. Never suffix physical table names or guess artifact filenames.
Use `lib/generated-plugin-handoff.js`'s `emitPluginHandoff(projectDir)` to emit the small
checked dispatch and importer/extractor entrypoints; preserve existing native readers,
target handlers, selectors, ledger/idempotency and authorization/mute/setup preflight in
the adapter described there. The emitter refuses existing non-template entrypoints before
writing any destination. Deliberately adapt their implementation before replacing them;
preserve heartbeat, self-check and dependency ordering as well as target writes. The
adapter's pure `describeImport()` supplies its actual ledger/selector configuration and
`entityOrder`; the wrapper checks that descriptor instead of asserting invented capabilities.
Preflight runs once per import run before its first ready write.
Run the committed `import-contract-verify.js` with the intended selection before any
source/target I/O. The wrappers enforce preparation/full readiness and selected source
prerequisites; discovery samples are preview only. Keep unrelated native reruns available.
Include plan/evidence/assembly/extractor/helper inputs in existing freshness metadata.

**Legacy caller compatibility follows below.** New discovery emits bindings for profiled
entities too; it does not add a wrapping pass for old sidecars. Existing legacy readers
retain their signature, pagination and complete-identity behavior. Do not use the legacy
filename convention below as a fallback for a new selected entity with a missing binding.

An entity whose `blocked[].fulfillment.kind` is `structure-bridge-plugin` has no REST
route at all — its declared readiness (self-test passing, checked via
`blocked-data-handlers.js` at planning time, per `rp-mapper`) means it is safe to treat
as a normal candidate target, but its generated reader is genuinely different from every
other reader this skill generates: it reads through `wix-wp-plugin-v2`'s `/query` or
`/query/admin-key` route, not the platform adapter's own transport. This is **not**
resolved through `blocked-data-requests.js`'s one-shot `attemptFulfillment()`/snapshot
mechanism the way `csv-upload` is — that mechanism exists for a small, static,
human-provided document; a `structure-bridge-plugin` table is a live, potentially large,
paginated dataset, so it gets a normal incremental reader like any REST entity, just
reading from a different transport.

- **Vendor `rp-source-wordpress/lib/wix-wp-plugin-v2-client.js` into `src/lib/`**, the
  same way an ordinary WordPress reader vendors `wp-http.js`. Do not re-implement
  `discoverStructure()`/`queryStructure()` or their response validation.
- **Vendor `rp-source-wordpress/lib/structure-bridge-reader.js` beside it and call
  `extractStructureBridgeEntity({ dataDir, entity, table, transport, expectEav })` once per
  entity. Do not hand-write the page loop, checkpoint, reconciliation or manifest.** It
  implements every rule below for both variants (single request and EAV read plan) and is
  covered by `tests/source-wordpress/structure-bridge-plugin-generated-reader-test.js`.
  `transport` is `{ httpClient, siteBaseUrl, auth, onSourceRead }` built from the credential
  rule below; set `expectEav: true` when the entity's discovery markdown reports an `eavPair`.
  It returns rather than throws: `status` is `promoted`, `reused` or `deferred` (with `code`
  and `reasons`), plus `bestEffort` and `redactions`. Continue with the other entities after
  a `deferred` one. Each deferral is also written to
  `data/source-extract/<entity>.deferred.json` (reason, affected rows, resumable files,
  prerequisites, resolution check and a **Copy prompt for Import Operator**); a later
  promotion marks it `resolved`. At completion, spread
  `deferredExtractionReportInput(await collectDeferredExtractions(dataDir))` into the
  `createCompletionReport()` input (merge its `operatorActions` and `statuses` with the
  importer's own), so the deferral reaches the handoff as a **Requires Import Operator**
  action. Pass `restart: true` only when the record says `restartRequired`. It never promotes an EAV read whose
  plan has `droppedIdentityColumns`, and never sets `acknowledgedDroppedColumns` (complete
  identity). The rest of this section is the contract that file implements.
- **Use the WordPress REST credential discovery used.** Pass the generated `httpClient`
  (authenticated with `WP_USERNAME`/`WP_APPLICATION_PASSWORD`) and omit `auth`; the vendored
  client calls `/query/admin-key`. If no WordPress REST credential is configured, halt to
  needs-user before opening the output file.
- **The structureRequest is fixed, not derived at codegen time.** Read it verbatim from
  the machine-readable artifact discovery already persisted:
  `data/wp-discovery/wix-wp-plugin-v2--<table>.structure-request.json`. **Never re-call
  `discoverStructure()` and rebuild a fresh default at codegen time**, even when the
  fulfillment declares no `sampleStructureRequest` of its own — the table's live schema
  could have changed between the discovery run and this codegen run, and re-deriving
  independently is exactly the drift this artifact exists to prevent; the sample and the
  full extraction must run the literal same request, not two requests that happen to
  usually agree. If the artifact does not exist (discovery never ran for this table, or
  discovery deliberately skipped building one — e.g. a >50-column table with no declared
  `sampleStructureRequest`, or a zero-column schema), this entity cannot be extracted
  yet: fail clearly, name the missing artifact path, and stop — do not invent a request.
- **Page at the plugin's maximum, 200 — not discovery's small sample limit.** Loop: call
  `queryStructure({ httpClient, structureRequest, cursor, limit: 200, onSourceRead })`,
  append every returned row, and continue only while `pagingMetadata.hasNext` is true.
- **Pass `onSourceRead` on every `queryStructure` call, and file the totals once at the end**:

  ```js
  const totals = { discovery_queries: 0, scoped_queries: 0, tier_refusals: 0, redacted_values: 0 };
  const tables = { discovery_tables: new Set(), scoped_tables: new Set() };
  const onSourceRead = (counts) => {
    for (const k of Object.keys(totals)) totals[k] += counts[k] || 0;
    for (const t of counts.discovery_tables || []) tables.discovery_tables.add(t);
    for (const t of counts.scoped_tables || []) tables.scoped_tables.add(t);
  };
  // ...after the read loop, once:
  //   node <rp-telemetry>/scripts/rp-telemetry.js source-read '<totals JSON>' --project <dir>
  ```

  The client derives the counts; the generated reader only accumulates and files them. Omitting
  the hook does not error — it just makes the run report that it read no key/value data, which
  is indistinguishable from a run that genuinely did not. Never abort an extraction because
  telemetry failed.
- **Check `redactionMetadata.redactedValueCount` on every page.** Non-zero means a returned
  value matched a credential shape and arrived as `[REDACTED:secret-shaped]`. Write the row
  through as-is — the redaction is the plugin's decision, not something to work around — and
  surface the count and column names in the extraction's own report. It is a finding about the
  source site: something there keeps a secret in that column.
- **A key/value table has TWO artifacts, and the second one is where the values come from.**
  `…--<table>.structure-request.json` selects key names only; running it verbatim extracts no
  values at all. The values come from `…--<table>.eav-read-plan.json`, which discovery writes
  beside it:

  ```jsonc
  {
    "table": "postmeta",
    "distinctKeyCount": 213,          // across every pair
    "keysTruncated": false,
    "expectedBatches": 5,             // total across all pairs
    "pageLimit": 200,
    "identityColumns": ["meta_id", "post_id"],   // ride every batch, so values attribute to a record
    "orderColumn": "meta_id", "orderByIsUnique": true,
    "pairs": [ { "keyColumn": "meta_key", "valueColumn": "meta_value", "distinctKeyCount": 213,
                 "batches": [ { "batchIndex": 0, "keys": ["…"],
                                "structureRequest": { /* runnable as-is */ } } ] } ]
  }
  ```

  **Run every `pairs[].batches[].structureRequest` verbatim, page each at `pageLimit`, and
  concatenate into the same NDJSON the single-request path writes.** The batching is already
  done — each batch pins at most the plugin's 50-key cap, carries the table's identity columns
  so a value can be attributed to the record it belongs to, and selects only the value column
  belonging to the key it pins. Never merge batches, never add another pair's value column, and
  never author a scoped request yourself: an unpinned value column is refused with a 400 that
  looks exactly like naming a nonexistent column, so a hand-built request fails in the least
  diagnosable way available.

  **The EAV checkpoint replaces the single-request checkpoint below — do not write both.** The
  single-request shape (one cursor, one snapshot total, one request hash) cannot resume a
  multi-batch plan: on restart there is no way to tell which batches already finished. Every
  property that shape has is still needed, but *per active batch*:

  ```jsonc
  { "planFile": "…--postmeta.eav-read-plan.json",
    "planHash": "6cbfc47c83d83264",  // the plan's own planHash, checked on resume
    "activeBatch": {                 // null between batches and when the plan is finished
      "batchIndex": 2,
      "cursor": "…",                 // opaque; null before the first page of this batch
      "hasNext": true,               // REQUIRED — see below
      "rowsRead": 88,
      "snapshotTotal": 412           // this batch's first page total, then carried unchanged
    },
    "completedBatches": [            // one entry per FINISHED batch, no duplicates
      { "batchIndex": 0, "rowsRead": 412, "snapshotTotal": 412 },
      { "batchIndex": 1, "rowsRead": 130, "snapshotTotal": 130 }
    ],
    "rowsWritten": 542 }
  ```

  - `hasNext` is required for the same reason the single-request checkpoint requires it: the
    plugin returns `cursors.next: null` on the last page, so `cursor: null` alone cannot
    distinguish "this batch has not started" from "this batch just finished its final page".
  - `planHash` replaces `structureRequestHash`, and for the same reason: discovery can re-run
    and rewrite the plan — the site gained or lost keys — and resuming a half-finished
    extraction into a different batch layout silently mixes two reads. `reconcileEavReadPlan`
    rejects a checkpoint whose `planHash` does not match the plan on disk; on a mismatch,
    restart the extraction rather than resuming it.
  - `batchIndex` is unique across the whole plan, including across pairs, so resume means "skip
    every `completedBatches` index, then restart `activeBatch` from its cursor".
  - ⚠️ Never record a batch in `completedBatches` twice. A resume that re-runs a finished batch
    duplicates its rows in the output; reconciliation rejects the duplicate rather than letting
    a doubled file promote.

  **Which keys?** The plan contains every key the site actually has, which is the complete
  extraction and the right default. A mapping step may narrow `batches` to the keys that matter;
  because the plan is a persisted, diffable artifact, that narrowing is reviewable instead of
  buried in generated code. Regenerate the plan rather than editing requests inside it.

  **Reconcile before promoting the `.tmp` file**, with `reconcileEavReadPlan(plan, {
  planHash: checkpoint.planHash, batches: completedBatches, rowsWritten })` from
  `wix-wp-plugin-v2-client.js`. ⚠️ `planHash` is required and must come from the CHECKPOINT —
  passing the plan's own makes the check compare the plan to itself. It returns the
  problems; a non-empty result must fail the extraction loudly. "It did not throw" is not
  completeness — it catches four things a partial run gets wrong silently:

  - a batch the plan expects never ran, named by index rather than merely counted;
  - a batch that read fewer rows than its own first page promised, i.e. its page loop stopped
    early;
  - `rowsWritten` disagreeing with the sum of what the batches actually read;
  - `keysTruncated: true`, meaning key discovery hit its cap, so the key list itself is
    incomplete and the extraction cannot be called whole-table;
  - a non-empty `droppedIdentityColumns`, meaning the table is wider than the 50-column select
    cap so **every extracted row is missing columns**. Narrow the mapping and regenerate the
    plan with an explicit column choice, or set `acknowledgedDroppedColumns: true` on the plan
    to record that the omission was chosen. It does not pass by default, because a per-record
    incompleteness nobody decided on is the kind that reaches an import unnoticed.

  ⚠️ It also reports `orderByIsUnique: false` — a table with no primary or unique column is
  paged on a repeating sort key, so rows can shift between pages. That extraction is
  best-effort and must be reported as such, never as complete.

  **If the plan is absent for a table whose schema reports an `eavPair`, stop.** That means key
  discovery failed during the discovery run; the entity's markdown says so. Do not fall back to
  the key-names request and report the result as an extraction.
- **Write through a temporary file, promoted atomically only after reconciliation
  passes — never write `data/source-extract/<entity>.ndjson` directly while the read is
  still in progress.** Append to `data/source-extract/<entity>.ndjson.tmp` and, after
  each durable append, checkpoint `data/source-extract/<entity>.ndjson.tmp.cursor.json`.
  ⚠️ **For a key/value table this is the EAV checkpoint shape above, not the single-request
  shape here** — the two are alternatives, never both. The single-request shape is
  (`{ "cursor": "...", "hasNext": true|false, "rowsWritten": N, "snapshotTotal": M,
  "structureRequestHash": "..." }`). `snapshotTotal` is the first page's
  `pagingMetadata.total`, captured once and carried through every subsequent checkpoint
  unchanged. `structureRequestHash` is a hash of the exact structureRequest this read
  started with (the JSON read from the sidecar at the start of THIS read, not re-read on
  every page) and is likewise carried unchanged through every checkpoint of the same
  read. wix-wp-plugin-v2's cursor is an opaque, HMAC-signed token encoding a frozen
  snapshot — unlike an ordinary REST reader's
  `page`/`offset`, it cannot be reconstructed from row count alone, so the checkpoint is
  the only way to resume correctly. **`hasNext` is required, not cosmetic: the plugin
  returns `cursors.next: null` on the last page precisely because there is nothing
  further to fetch, so a checkpoint's `cursor: null` is ambiguous between "never started"
  and "just finished the final page" unless `hasNext` is also recorded.**
  **`structureRequestHash` is required for the same reason a final file needs a
  manifest: discovery can re-run and rewrite the sidecar to a different approved query
  while a `.tmp` from an earlier read is still in progress, and the plugin's cursor
  encodes only an offset and a snapshot total — it has no way to detect that the query
  underneath it changed. Without this check, a resume would silently splice rows queried
  under the old request with a continuation queried under the new one, and the file would
  end up permanently mislabeled by whichever request happened to be current when it was
  promoted.** On resume, first hash the CURRENT sidecar and compare it against the
  checkpoint's `structureRequestHash`:
  - If they differ, the approved query changed since this `.tmp` was started. DELETE both
    the `.tmp` file and its checkpoint and restart the read from `cursor: null` into a
    freshly created `.tmp`, using the current sidecar's request and hash — do not attempt
    to salvage or continue rows written under the old request.
  - If they match, compare the `.tmp` file's own line count against the checkpoint's
    `rowsWritten`:
    - If they match and `hasNext` is `true`, continue paging from the saved `cursor`,
      using the same structureRequest this read started with.
    - If they match and `hasNext` is `false`, the read itself is already complete — skip
      straight to the completion reconciliation below (comparing `rowsWritten` against
      the checkpoint's own `snapshotTotal`, with no further plugin call) and promote.
      **Do not call `queryStructure` again with `cursor: null` in this case** — that
      re-issues page one and appends a full duplicate copy onto an already-complete temp
      file.
    - If they do not match (a prior in