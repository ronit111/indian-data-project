# Indian Data Project: voice

How the site writes. How it looks is in [DESIGN.md](./DESIGN.md).

## Voice & Tone

### Headlines

Direct, declarative, present tense. The data speaks.

| Do | Don't |
|----|-------|
| "Where the money goes" | "Explore How the Government Spends Your Money" |
| "Follow the money" | "An Interactive Visualization of Revenue Flows" |
| "₹15.26 lakh crore to states" | "State-wise Budget Allocation Summary" |

### Annotations

Conversational but precise. Use "paisa" and "rupee" framing to make abstract numbers tangible.

| Do | Don't |
|----|-------|
| "For every rupee earned, the government borrows 28 paise more." | "Borrowings constitute 28.2% of total receipts." |
| "Nearly 1 in 4 rupees flows directly to state governments." | "24% of expenditure is allocated to state transfers." |
| "Each square = 1%" | "This waffle chart represents percentage distribution" |

### Key principles

1. **Numbers in Indian format.** Always: ₹12,00,000 Cr. Never: ₹12,000,00 or $1.2B. Use the ₹ symbol (not "Rs") in all user-facing text.
2. **"Crore" and "lakh" are first-class units.** Don't convert to millions/billions.
3. **Annotations sit beside the data they describe.** Not in a separate paragraph above. The text and the visualization are one composition.
4. **Source attribution on every composition.** Small, muted, bottom of section: "Source: Union Budget 2025-26, Receipt Budget"
5. **No marketing speak.** This is a civic tool. The tone is informative and respectful — "here's the data, make your own conclusions."
6. **humanContext strings** are editorially reviewed cultural annotations (e.g., "Enough to buy 1,362 Tejas fighter jets"). They add texture but must be factually accurate and culturally sensitive.

## Technical Constraints

- **Tailwind v4 + CSS Layers**: All custom CSS must be in `@layer base` or `@layer components`. Unlayered CSS overrides Tailwind utilities (this was the root cause of a critical layout bug).
- **No smooth-scroll libraries**: They interfere with native scroll on interior pages. Use native `scroll-behavior: smooth` only.
- **Framer Motion for entrance animations**, CSS transitions for hover/interactive states. Don't mix.
- **SVG for all visualizations**: d3 for layout computation, React for rendering. No canvas.
- **TopoJSON for India map**: Survey of India-compliant boundaries. State ID mapping via `stateMapping.ts`.
- **Prefers-reduced-motion**: All animations respect `@media (prefers-reduced-motion: reduce)` with near-zero durations.
