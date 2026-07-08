# Power BI design standard (example house standard)

An example internal Power BI design standard, locked so it can be applied every time you build a
report. **Adapt it to your own organization** — the specific colors, font and the "display language"
rule below are one house style. Reports that don't follow the agreed language/rules should be rejected
at review.

## I. Guiding principles
1. Check for existing BI — see whether the unit already has a BI report before building.
2. Click and See — instantly readable, clear, not cluttered.
3. **Avoid waiting (MOST IMPORTANT)** — optimize load speed.
4. Standardize the form — consistent templates across departments and time.
5. Fixed form — structure stays the same across periods.
6. Version control — govern the whole report system.
7. Freshness — data on time.
8. Screen ready — open the report before the meeting.

## II. 10 report criteria
Simple (fast to read/understand/act on) · Storytelling with data · Visual (charts instead of text) ·
Standardized units (define once, apply consistently) · **Targets** (always show a target line) ·
Definitions (explain abbreviations/terms/quantities) · Clear (what's the axis, %/of what, which unit) ·
Compliance (enter accurately, on time) · Accurate (target line adjusted to the metric from start→end of year) ·
**Accountability** (a management note below the table when a metric slips >3 times or moves >±10%).

## III. 15 design rules
1. **Default visuals only** — NO Marketplace visuals.
2. 80/20 — focus on the 20% of factors driving 80% of results.
3. Limit filters — fixed layout, avoid many filters causing clutter.
4. Avoid lost text (####) — no display/overflow errors.
5. **Arrange left→right, top→bottom.**
6. Use a **target line, AVOID an average line**; include totals.
7. Include a **cumulative chart** for time series.
8. **Standard chart types:** cumulative → **line**; current vs. past → **column**; comparison → **bar**.
9. **12-month matrix** for cyclical data.
10. **Plan & Actual use columns**, placed side by side for easy comparison.
11. Each page has **title + owner + last-updated date**.
12. A **separator line between years** in charts.
13. Optimize display space.
14. Short, clear text.
15. No double work — sync from ERP/CRM automatically, no manual entry.

## IV. Interface & color

### 1. Language (required)
- A **consistent display language** for EVERY element: titles, axis labels, legends, display field names, tooltips.
- Avoid mixing abbreviations / another language (except approved special cases).

### 2. Font — one house font throughout (example: a serif like Times New Roman)
| Element | Size (px) | Note |
|---|---|---|
| Main title | 18–20 | Bold, sentence case |
| Sub / group title | 14–16 | Bold |
| Axis labels, chart title | 12–14 | Clear, no abbreviations |
| Values on charts | 8–12 | Left/center aligned |
| Small notes | 8–10 | Bottom, concise |

### 3. Color (locked in `assets/theme-example.json`)
- **Background:** Navy `#0C173D`
- **Primary chart colors:** `#76B7B2` (teal) · `#175987` (deep blue) · `#59A14F` (green) · `#0FB7C8` (cyan) · `#E15759` (coral)
- **Status:** `#7AB472` good · `#F4D882` warning · `#E7797A` risk/fail

### 4. Layout & spacing
- **Page size: 1080×2160** (height 1080 × width 2160).
- **2–3 column** grid, even margins, no overlap.
- **10px gap** between visuals.
- Chart title on **top**, center/left, not obscured.
- The specific layout each time comes from the layout designer tool (JSON/image) — see SKILL.md.

### 5. Icons & advanced
- Use status icons (up/down arrows, tick/x).
- NO animation / video backgrounds.
- Short tooltips for quick explanation.

### 6. Consistency
- Same system/topic → same colors, font, layout.
- The BI team provides a standard template; reports must be built from it.
