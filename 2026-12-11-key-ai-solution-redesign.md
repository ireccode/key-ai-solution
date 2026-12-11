# Key AI Solution Homepage Redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use `superpowers:executing-plans` to implement this plan task by task. Follow test-driven development. Steps use checkbox syntax for tracking.

**Goal:** Deliver a locally previewable Scroll-Craft redesign of the existing Key AI Solution homepage that preserves its copy, calculator, six-step enquiry form and integrations.

**Architecture:** Keep the existing static HTML, CSS and vanilla JavaScript project as the site root. Copy the Scroll-Craft engine unchanged into the site, theme it with the approved Key AI tokens, and add page-local industry state and scene choreography. Store the Scroll-Craft brief, fingerprint registry, screenshots and changelog in the workspace resolved from this project.

**Tech Stack:** HTML, CSS, vanilla JavaScript, Node.js built-in test runner, Scroll-Craft engine, installed Chrome and `playwright-core` for local browser verification.

**Spec:** `docs/superpowers/specs/2026-12-11-key-ai-solution-redesign-design.md` (approved by the user for planning on 2026-12-11).

## Global Constraints

- Keep the site static and in vanilla HTML, CSS and JavaScript. Do not add a framework or build pipeline.

- Use Node 18 or newer. The current device has Node 25.9.0 and Chrome; verify the preflight again before implementation.

- Keep the Scroll-Craft engine unchanged. Page-specific signature behavior belongs in page-local code driven by the act's rendered progress.

- Preserve all existing homepage copy, testimonials, FAQs, metadata, routes, footer links, analytics tags, Cal.com links, Automations link and LeadConnector chat widget.

- Use only the user-provided hero pack in `assets/hero/`; retain all JPEG originals. Add new delivery derivatives under new filenames.

- Keep the approved palette: `#130c1c`, `#663399`, `#f0c22e` and `#1b1522`. Use Archivo for display and Inter for body, no additional font family.

- Keep body text between 45 and 75ch, use a 4px-based spacing scale, measure contrast on rendered composites, and meet WCAG AA: 4.5:1 body text, 3:1 large text and controls/focus indicators.

- Preserve the current calculator defaults, slider ranges, efficiency factors, annual plan cost and formula. No invented statistics, capabilities or testimonials.

- Preserve the six-step contact form and its endpoint. Use synthetic test inputs only and never submit a form or send contact data.

- Support `#property`, `#automotive` and `#construction`; unknown or non-industry hashes display the neutral state without breaking the destination anchor.

- Respect `prefers-reduced-motion`, keyboard navigation, pointer-fine-only response and mobile composition. No pointer capture, pointer lock, scroll cue, visible act counter, identical feature-card grid, `transition: all`, animated layout dimensions or visible em dash.

- Target mobile Lighthouse performance of 85 or higher. Report the measured result or state clearly why it could not be measured.

- Keep all work on this computer and branch `feat/key-ai-site-redesign`. Do not stage, commit, push, sync to Manus, publish, or connect hosting. Do not alter the pre-existing `.DS_Store` or user-added `assets/` contents.

## Review Focus

- Direct load, refresh, browser back/forward and unknown URL hashes must select the correct industry or neutral state without losing a normal section anchor. Test: `stateFromHash_handles_industry_home_and_unknown_hashes` and browser history checks.

- A delayed or failed alternate hero asset must not flash a partial scene or hide the last complete state. Test: browser test `variant_swap_keeps_complete_scene_until_next_asset_is_ready` with a blocked image route.

- At 390 x 844 and 360 x 640, the portrait composition, full headline, controls and footer must remain reachable without horizontal overflow. Test: `phone_layout_has_no_horizontal_overflow_and_keeps_controls_visible`.

- Reduced-motion and JavaScript-disabled visitors must retain visible content and a safe form fallback; keyboard focus must never land on an invisible control. Test: `reduced_motion_and_no_script_keep_content_and_safe_form` and the browser keyboard pass.

- Calculator boundary values must preserve the existing math, and form verification must never send real data or put form fields in a GET URL. Test: `calculateSavings_preserves_current_defaults_and_formula`, range min/max checks, and `form_flow_never_posts_during_local_verification`.

## File Map

**Create:**

- `js/industry-content.js`: frozen state copy, CTA destinations and hero asset map for neutral, Property Management, Automotive and Construction.

- `js/industry-switcher.js`: hash parsing/application, accessible segmented control, history handling and complete-scene crossfade.

- `js/orchestrator-line.js`: page-specific SVG drawing, fine-pointer node response and compact rendered-state reporting for the verifier.

- `js/calculator-math.js`: pure, Node-testable calculation function with the existing factors and plan cost.

- `js/scrollcraft.js` and `css/scrollcraft.css`: byte-for-byte copies of the approved Scroll-Craft engine files.

- `tests/industry-content.test.cjs`, `tests/calculator-math.test.cjs`, and `tests/browser-smoke.test.cjs`: Node built-in unit tests and local Playwright acceptance tests.

- `<resolved workspace>/builds/key-ai-solution-redesign/BRIEF.md`: the eight-topic brief, verbatim user requirements, authored decisions, approved feeling curve, peak, signature move and authored quiet lead-in.

- `<resolved workspace>/builds/key-ai-solution-redesign/changelog.md` and screenshot/report outputs: final verification evidence and short change record.

**Modify:**

- `index.html`: split-stage semantic structure, accessible divider navigation, industry controls and benefits, scene layers, Orchestrator card, existing content in approved order, original form and footer, script/style links, metadata and safe no-script form state.

- `css/styles.css`: token theme, split-stage composition, scene and act layout, responsive layouts, reduced-motion state, focus treatment and non-grid feature presentation.

- `css/contact-form.css`: form hierarchy, progress announcement, focus/validation states, touch targets and responsive six-step layout.

- `css/calculator.css`: accessible native range styling and responsive results layout.

- `css/booking.css`: preserve the booking dropdown while adding keyboard and touch states.

- `js/main.js`: accessible mobile menu, divider navigation, anchor handling and booking-menu behavior without duplicate event handlers.

- `js/calculator.js`: wire semantic range inputs to the pure math function without changing calculations.

- `js/contact-form.js`: retain fields, step flow, validation and endpoint; enable submission only after handlers initialize and prevent a no-script GET fallback.

- `assets/hero/`: add only optimized WebP derivatives, preserving the supplied JPEGs and exact source names.

---

## Blocking Prerequisites

Before any production markup or behavior changes, resolve the doctor failure by either obtaining explicit user authorization to install a full local FFmpeg build, or obtaining the user's explicit still-image-only exception. If the exception is chosen, record that the doctor remains red; do not report a clean preflight. The site itself uses stills only. The harness can still write PNG frames and JSON without FFmpeg, but the contact sheet must be assembled through a documented local browser method if FFmpeg remains unavailable. Do not silently bypass the gate.

For WebP derivatives, use an already-installed local encoder or a documented local Chrome canvas conversion. Do not install a separate encoder without authorization. If neither route is available, pause image conversion and report the specific blocker rather than silently substituting unoptimized assets.

`playwright-core` is also absent. Before browser verification, obtain permission for a local-only installation that resolves from the project root, or stop and report the blocker. Do not create or modify a package manifest without authorization. Confirm the exact Scroll-Craft workspace with `node <skill>/scripts/workspace.mjs --json`; do not reuse the earlier `/tmp/scrollcraft-keyai` preflight workspace for the build registry.

## Task 1: Establish the local build record and engine

**Files:**

- Create: `<resolved workspace>/builds/key-ai-solution-redesign/BRIEF.md`

- Create: `scrollcraft/FINGERPRINTS.md` only through `node <skill>/scripts/workspace.mjs --ensure`

- Create: `js/scrollcraft.js`, `css/scrollcraft.css`

**Interfaces:**

- Consumes: approved design spec and user brief.

- Produces: a complete Scroll-Craft brief, an inspected fingerprint registry, and the unmodified engine files linked by `index.html` in a later task.

- [ ] **Step 1: Resolve and inspect the local workspace before editing markup.** Run `node <skill>/scripts/workspace.mjs --ensure --json` from the project root. Expected: workspace resolves to `/Users/irec/Documents/projects/key-ai-solution/scrollcraft`; registry is seeded if absent. Read every registry row.

- [ ] **Step 2: Run the fingerprint gate against each existing row.** Compare grammar, nav, hero device, act sequence, close and signature move. Expected: at least four of six dimensions differ from every row, or revise the plan and rerun the comparison without altering old rows.

- [ ] **Step 3: Write the eight-topic `BRIEF.md` from supplied words and labeled authored calls.** Include the seven approved feeling lines, tell-someone sentence, peak in Act 4, the explicit quiet lead-in, photo/still-image choice and all required destinations. Expected: the document distinguishes user requirements from authored choices and records no invented claims.

- [ ] **Step 4: Copy the engine without edits.** Copy the skill's `engine/scrollcraft.js` to `js/scrollcraft.js` and `engine/scrollcraft.css` to `css/scrollcraft.css`. Run `cmp` against each source. Expected: both copies match byte for byte.

- [ ] **Step 5: Re-run `node <skill>/scripts/doctor.mjs` after the authorized setup choice.** Expected: full FFmpeg (>200 filters), project-root-resolving Playwright and Chrome pass if installation was authorized. Under the still-image exception, retain and report the FFmpeg failure explicitly.

## Task 2: Add industry state data and URL behavior

**Files:**

- Create: `js/industry-content.js`

- Create: `js/industry-switcher.js`

- Create: `tests/industry-content.test.cjs`

- Modify: `index.html` script order and industry-control markup

**Interfaces:**

- Consumes: the approved copy table and hero pack names from the spec.

- Produces: `IndustryContent.variants`, `IndustryContent.stateFromHash(hash)`, `IndustryContent.hashForState(state)`, and `initIndustrySwitcher({ root, windowRef })`.

- [ ] **Step 1: Write `tests/industry-content.test.cjs` first.** Assert all four states' exact headlines, benefit strings, CTA labels and URLs; assert `#property`, `#automotive`, `#construction`, `#home`, empty and unknown hashes resolve as specified. Run `node --test tests/industry-content.test.cjs`. Expected: FAIL because the module is absent.

- [ ] **Step 2: Implement the frozen content map and pure hash helpers.** Keep the user-supplied property headline exact and use only sourced benefit themes. Expected: the focused test passes with every destination exact.

- [ ] **Step 3: Add the three real buttons and state application.** Make the buttons keyboard-operable and update `aria-pressed`, the image set, headline, supporting copy, benefits and primary CTA together. Use `history.pushState` for user selections and handle `popstate` on browser back/forward. Keep ordinary anchors such as `#about` intact while rendering the neutral state.

- [ ] **Step 4: Run the unit suite and browser state test.** Expected: direct hash, refresh, click, back, forward and unknown-hash tests all pass; no console error and no CTA points to a different URL than the approved table.

## Task 3: Build the split-stage hero and Orchestrator signature

**Files:**

- Modify: `index.html`, `css/styles.css`

- Create: `js/orchestrator-line.js`

- Create: responsive WebP derivatives under `assets/hero/`

- Modify: `tests/browser-smoke.test.cjs`

**Interfaces:**

- Consumes: `IndustryContent.variants`, copied Scroll-Craft engine and exact supplied hero files.

- Produces: one semantic seven-act page with a real three-plane hero, scene-specific SVG line paths, a semantic Orchestrator card and `initOrchestratorLine({ root, windowRef })`.

- [ ] **Step 1: Add a failing browser test for the complete neutral and industry hero states.** Assert the hero has a background, separately layered subject, foreground SVG line, visible headline and working CTA in the no-hash state and all three hashes. Expected before implementation: FAIL because the new stage is absent.

- [ ] **Step 2: Validate the three supplied image packs and create delivery copies.** Preserve the original JPEGs. Use the authorized local WebP encoder; name each derivative from its exact source stem and include desktop and portrait sources. Expected: the derivative dimensions preserve the source aspect ratios, and opening state loads only the neutral/selected scene while alternatives wait until selected.

- [ ] **Step 3: Implement the split-stage hero and seven-act semantic markup.** Keep both columns substantive until the approved close. Follow the score: flow/parallax, reveal, flow, pin, flow, reveal, flow. Give the product-card peak the longest pinned span (about 3.2 viewport-heights), with the quiet lead-in immediately before it; calculator follows the peak. No other pinned act exceeds it.

- [ ] **Step 4: Prepare genuine subject cutouts from matching composite/background plates only if visual inspection confirms clean edges and shared contact anchors.** Use the source light-line plate to trace or align each scene-specific SVG path. If a clean cutout cannot be made, stop and report rather than shipping duplicate subjects, halos, holes or floating contact points.

- [ ] **Step 5: Implement scroll-driven line drawing and additive pointer response.** Read the peak act's rendered `--sc-p`; update the SVG stroke and a compact `data-sc-verify-state` value that reflects painted line/divider state, not raw progress. Gate node pull to `(hover: hover) and (pointer: fine)`, disable it for reduced motion, and never capture the pointer.

- [ ] **Step 6: Run focused tests and inspect opening, midpoint, line completion and resolved card on desktop, 390 x 844 and 360 x 640.** Expected: all copy remains visible, no partial-scene flash, no horizontal overflow, all scene nodes remain attached and motion-off retains a complete scene.

## Task 4: Restyle the remaining page while preserving content and navigation

**Files:**

- Modify: `index.html`, `css/styles.css`, `css/booking.css`, `js/main.js`

- Modify: `tests/browser-smoke.test.cjs`

**Interfaces:**

- Consumes: the split-stage markup and industry state API from Tasks 2 and 3.

- Produces: all original service, founder, testimonial, FAQ, social, legal, analytics, booking and footer content in the approved order, with stable IDs for current anchors.

- [ ] **Step 1: Add browser assertions before changing source.** Assert the original seven service titles, founder, three testimonial names, FAQ count, canonical/Open Graph values, GTM ID, Cal.com links, Automations destination and chat widget remain present; these preservation assertions should pass against the original page. Also assert the new seven-act wrappers, divider navigation container and their required stable IDs; those structural assertions must fail against the original page. Do not weaken either group to make the test pass.

- [ ] **Step 2: Arrange existing content into the seven approved acts.** Keep calculator after the Orchestrator peak; keep founder, all testimonials and FAQ in the trust act; place the original contact form and footer in the close. Avoid identical icon-heading-copy grids, invented claims and new statistics.

- [ ] **Step 3: Implement divider navigation and accessible booking/mobile controls.** Preserve Home, Features, About, Testimonials, Contact, Automations and Book Now targets. Add `aria-expanded`, `aria-controls`, button types, Escape handling and visible focus states. Ensure touch can open the booking menu and the mobile menu closes after anchor selection.

- [ ] **Step 4: Apply the design tokens and mobile/reduced-motion composition.** Load only Archivo and the existing Inter; keep logo and metadata intact. Use the supplied portrait compositions at phone widths; keep columns readable, controls tappable and body measure within 45 to 75ch.

- [ ] **Step 5: Run browser assertions for anchor targets, keyboard traversal and menu behavior.** Expected: every internal `href` resolves to one element, external URLs are unchanged, focus order follows visual order, and no focusable element is hidden at any sampled act position.

## Task 5: Make the ROI calculator accessible without changing its math

**Files:**

- Create: `js/calculator-math.js`

- Create: `tests/calculator-math.test.cjs`

- Modify: `index.html`, `css/calculator.css`, `js/calculator.js`

**Interfaces:**

- Consumes: existing defaults, maxima, factors and annual cost from `js/calculator.js`.

- Produces: `CalculatorMath.calculateSavings(values)` returning `{ totalHoursSaved, monthlyValue, yearlyValue, roi }`; semantic native range inputs update the existing result elements.

- [ ] **Step 1: Write the failing formula tests.** Assert the existing defaults calculate to 94 hours saved monthly, `$4,700` monthly value, `$56,400` yearly value and `564%` ROI. Assert all-zero inputs produce zero results and maximum inputs respect the current rounding/formula. Run `node --test tests/calculator-math.test.cjs`. Expected: FAIL because the pure module is absent.

- [ ] **Step 2: Implement the pure calculation using the exact existing factors and `$10,000` annual plan cost.** Expected: focused tests pass; do not change ranges, defaults, efficiencies, rounding or cost.

- [ ] **Step 3: Replace non-semantic visual-only slider interaction with labeled `input type="range"` controls.** Keep the existing IDs and visible value labels, add min/max/step and an accessible name/value, and style the native control in `calculator.css`.

- [ ] **Step 4: Wire input events to `calculateSavings` and existing result IDs.** Expected: mouse, touch, arrow keys, Home/End and boundary values update values and results without NaN or formula drift.

- [ ] **Step 5: Run focused Node and browser tests.** Expected: baseline and boundary outputs match the unit tests, controls have accessible names, and the entire calculator remains in natural document flow after the peak.

## Task 6: Preserve the six-step form and block accidental no-script submission

**Files:**

- Modify: `index.html`, `css/contact-form.css`, `js/contact-form.js`

- Modify: `tests/browser-smoke.test.cjs`

**Interfaces:**

- Consumes: the current six-step field names, validation flow and Cloudflare Worker endpoint.

- Produces: unchanged form payload and step order, visible focus/validation, an announced step count, and a safe no-JavaScript state.

- [ ] **Step 1: Add failing browser tests for the six steps and no-submit boundary.** Use synthetic values only; intercept `https://keyaisolution-email-worker.keyaisolution.com/**` and fail if a request is attempted. Assert the form can navigate back and forward through all six steps without submitting. Expected before the change: the no-script safe-state assertion fails.

- [ ] **Step 2: Add a `noscript` contact fallback and keep the submit button disabled in source markup.** Enable it only after `contact-form.js` has installed the handler. Expected: JavaScript-disabled browser cannot send fields as a GET query and sees the fallback contact route.

- [ ] **Step 3: Add step-progress live announcement and visible focus/invalid states without changing field names, payload shaping, validation rules or endpoint.** Expected: changing a step announces “Step N of 6” and focus moves to its heading without trapping focus.

- [ ] **Step 4: Run the six-step browser test with synthetic information, stop at the final step, and assert zero worker requests.** Expected: back/next works, validation remains accurate, no success state is fabricated and request count stays zero.

## Task 7: Final local verification and handoff artifacts

**Files:**

- Create: `<resolved workspace>/builds/key-ai-solution-redesign/lab/desktop/`, `mobile/`, `reduced/`, and `changelog.md`

- Modify if necessary: production files from Tasks 2 through 6; append the fingerprint row only after final verification.

**Interfaces:**

- Consumes: the complete root site and all focused tests.

- Produces: a local preview, browser test results, Scroll-Craft reports/contact sheets, a short changelog and an honest verification summary.

- [ ] **Step 1: Run the complete built-in unit suite.** Run `node --test tests/*.test.cjs`. Expected: all tests pass with no skipped assertions.

- [ ] **Step 2: Serve only on localhost.** Run `node <skill>/scripts/serve.mjs --root . --port 4500`; confirm the response title is Key AI Solution and a known local asset returns 200 before trusting any screenshot run.

- [ ] **Step 3: Run the Scroll-Craft shooter against desktop, 390 x 844 mobile, 360 x 640 compact phone and reduced motion.** Use six or more samples per act. Expected: no dead pinned scroll, no weak cue, no failed asset request, no contrast failure, all three hashes and the neutral state represented. Preserve each `report.json` and screenshot set.

- [ ] **Step 4: Read every contact sheet and inspect the hero opening, midpoint, exit, peak, final screen and phone crop at full size.** Run the cold feel check against `BRIEF.md`; record intended and felt curves and any fix. If FFmpeg exception was used, assemble the sheet locally from captured PNGs and document that the doctor did not pass.

- [ ] **Step 5: Run no-JavaScript, keyboard, reduced-motion, CTA, form-request-interception and calculator checks.** Confirm no real contact request, no false success, no hash regression, and no missing anchors. Record mobile Lighthouse performance; target 85 or higher.

- [ ] **Step 6: Fix findings test-first and rerun affected checks plus the full suite.** Expected: the final report identifies earlier failed runs and the run that supersedes each.

- [ ] **Step 7: Write the short changelog and append the truthful six-dimension fingerprint row.** Do not rewrite old rows. Do not stage, commit or push. Keep the localhost preview server running for the user's requested local review, report its URL, and stop it only if the user asks.

## Plan Self-Review

- **Spec coverage:** Tasks 1 through 7 cover the local branch/workspace, full brief, fingerprint gate, unchanged engine, supplied three-industry assets, hash states, seven-act score, hero layers, node-line interaction, preserved page content, calculator, six-step form, accessibility, motion preferences and verification outputs.

- **Step granularity:** Each task names its files, interfaces, failing test, expected RED result, implementation seam and passing verification. There is no commit step because the user asked to see the local site before any commit or publishing action.

- **Interface consistency:** `IndustryContent` is produced in Task 2 and consumed by Tasks 3 and 4. `CalculatorMath.calculateSavings(values)` is produced and tested in Task 5 before `calculator.js` consumes it. The page-local signature initializer is `initOrchestratorLine({ root, windowRef })` in both the file map and Task 3.

- **Review Focus coverage:** Hash/history in Task 2; delayed assets and mobile layout in Task 3; keyboard/navigation and anchor inventory in Task 4; math boundaries in Task 5; no-script and no-network form behavior in Task 6; final responsive and reduced-motion evidence in Task 7.

- **Scope:** No framework migration, hosting, remote sync, generated video, new service claims, form submission or changes to the user's existing asset originals.