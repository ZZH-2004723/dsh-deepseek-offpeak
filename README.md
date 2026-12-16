# DeepSeek 半价时段

v1.0.0

`@local/dsh-deepseek-offpeak`

在左侧栏显示当前是否处于 DeepSeek 模型 API 的半价（空闲）时段，并给出距下次切换的倒计时。按现行官方规则：北京时间周一至周五 09:00–12:00、14:00–18:00 为高峰（不含中国法定节假日），其余时段（含周末及法定节假日全天）为半价。内置 2026–2027 年中国法定节假日表，不联网检查官方价格变更；2028 年起需更新节假日表。

## DeepSeek API Off-Peak Indicator

A compact pricing-window indicator for the DSH sidebar, shown above the music player. [中文说明](./README.zh.md)

### What it shows

- A direct answer: "Half-price window is active" or "Not in the half-price window".
- A countdown to the next price switch on weekdays, both inside and outside peak hours, including the midday break.
- "Weekend · half price all day" or "Public holiday · half price all day" on non-working days.
- Hover or keyboard focus reveals the peak rules, scope, and the current Beijing time.
- The indicator refreshes every 15 seconds and immediately when the window becomes visible again. It makes no network requests.

### Current pricing rule

Rules are based on the DeepSeek API [Models & Pricing](https://api-docs.deepseek.com/en/quick_start/pricing) page, checked on 2026-12-15: peak hours are UTC 01:00–04:00 and 06:00–10:00, i.e. 09:00–12:00 and 14:00–18:00 Beijing time, Monday to Friday, excluding Chinese public holidays. All other hours are priced at half the peak rate. This applies to model token usage only; separately priced search, web fetch, and speech services have their own discounts.

Public holidays for 2026 and 2027 are built in, from the State Council notices 国办发明电〔2025〕7号 and 国办发明电〔2026〕10号. No table is included from 2028 onward: weekday peak hours still apply, but public holidays may be misclassified until the table is updated.

Pricing can change. This plugin does not fetch live price updates; re-check the rules if DeepSeek changes its pricing page.

### Placement

The entry registers with `sidebar.footer.action` (order 3), above the cyber-red-ui music player (order 5). Themes that keep a 56px rail when collapsed show a compact clock button, with the status still available through the accessible label and tooltip. The currently used cyber-red-ui theme hides the sidebar entirely when collapsed, so the button is not shown there.

### Requirements and installation

- DSH `^0.3.0-rc.2`
- Client platform: `web`, injected into `@deepseek-ai/dsh-client-ui-sidebar`
- Install this directory as a DSH plugin bundle. `cordis.patch.yml` registers the client module, and `client.js` renders the indicator; `index.js` is the empty host-side entry.
