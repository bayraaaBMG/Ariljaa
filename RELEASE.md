# Ariljaa 1.0 release candidate

## Scope
Mongolian trading education, virtual demo, historical replay, long-only backtest, exams, dashboard, keyword-based tutor and PWA. No real orders, no broker login, no paid AI API.

## Release gates
- GitHub Actions unit/static and Chromium smoke (including offline).
- Responsive page/viewport checks at 360, 768 and 1440 px. Overflow warnings require review.
- Production route and HTTP security-header smoke; live third-party data health is reported separately.
- Manual Android/iOS installation and live Binance/TradingView verification before declaring stable.
- Lighthouse measured separately; no performance score is claimed without measurement.

## Limits
Local browser storage only; no cross-device account sync. Real price data needs connectivity. Binance spot is not a broker CFD feed. Simulated costs are approximations. Tutor is not generative AI. Educational information only.
