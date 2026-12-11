# Ariljaa 1.0 — verified release candidate

## Status (2026-12-11)
Feature development for the free educational web platform is complete for this release scope. RC.7 (`107c551a6d0243812933ffbdf1a411561c7ed17e`) is the verified deployment. Do not label it stable across all devices until the remaining manual checks are completed.

Evidence: https://github.com/bayraaaBMG/Ariljaa/actions/runs/48808012792

## Scope
- 12 chapters, 156 questions, 10 numerical exercises, 6 execution-verified practice tasks.
- Virtual trading terminal, risk sizing, indicators, drawings, local price alerts, CSV history.
- Historical replay and Long/Short synthetic backtest, strategy comparison.
- Private local trading journal with statistics and JSON backup/restore.
- Learning dashboard, 18-topic keyword-based tutor and five calculation examples.
- Six-step illustrated MT4/MT5 guide, quizzes and offline study.
- PWA, SEO and baseline HTTP security headers.

## Verified RC.7
- Vercel deployment: success.
- GitHub Actions checks, production and diagnostics jobs: success.
- Unit/static tests and Chromium functional smoke: pass.
- Responsive checks: 42 page/viewport cases at 360, 768, 1440 px; no overflow warnings in the reported log.
- Production: 30 routes verified, both market APIs reachable.
- Binance spot: reachable; Fed: 15 items; BLS calendar: 2 events; BLS macro: 4 series.
- TradingView chart and calendar: iframe reachable; content and quote accuracy not independently verified.
- Lighthouse mobile lab results (performance/accessibility/best practices/SEO):
  - Home: 99/95/100/100; LCP 0.79 s.
  - Learning: 100/93/100/100; LCP 0.79 s.
  - Terminal: 100/95/96/100; LCP 1.07 s.
These are measurements from one CI environment, not a guarantee for every device.

## Remaining manual acceptance (no new feature required)
- [ ] Android Chrome: install from home page, launch standalone, go offline after precache, open a lesson, guide and simulation; reconnect and verify update.
- [ ] iPhone Safari: Add to Home Screen, launch, check offline lesson and persistence; reconnect.
- [ ] Inspect live TradingView chart and calendar visually, including symbol, timestamps and source; compare with the provider's own page. Record the observed quote delay instead of assuming real-time.
- [ ] On a real phone, complete the six demo execution tasks and verify Journal save/restore without losing data.

## Explicit limits
No live broker orders, no broker account credentials, no real CFD execution feed, no generative AI API. Binance spot and synthetic quotes are distinct; simulated costs are approximations. Backtest Short is synthetic, not a margin borrowing/liquidation simulator. Data are stored in the local browser; no cross-device synchronization. Provider availability can change. An educational score is not a verified measure of profitability or real trading readiness.

Freeze feature development unless a reproducible defect or an explicit new scope is requested. Keep RC.7 designation until manual acceptance is recorded.

## Additional automated mobile coverage
Added Android-like Chromium and iPhone-like WebKit touch interaction tests, including navigation, guide and journal persistence, backtest and exam. These are emulated browser profiles, not physical device installation or offline Safari verification. Results pending CI.
