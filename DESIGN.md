---
version: alpha
name: Indian Data Project
description: Public data as things you can count. One colour world per story, plain rules, no decoration.
colors:
  primary: "#16171D"
  surface: "#FFFFFF"
  on-surface: "#16171D"
  budget: "#6D0F1E"
  budget-ink: "#FFF3E2"
  budget-mark: "#FFB52E"
typography:
  page-title:
    fontFamily: Anek Latin
    fontSize: 4rem
    fontWeight: 800
    lineHeight: 1
  section-title:
    fontFamily: Anek Latin
    fontSize: 2.75rem
    fontWeight: 700
    lineHeight: 1.1
  figure:
    fontFamily: Anek Latin
    fontSize: 1.625rem
    fontWeight: 700
    lineHeight: 1.1
  body:
    fontFamily: Source Sans 3
    fontSize: 1rem
    fontWeight: 400
    lineHeight: 1.6
  small:
    fontFamily: Source Sans 3
    fontSize: 0.875rem
    fontWeight: 400
    lineHeight: 1.45
rounded:
  control: 4px
spacing:
  gutter-phone: 20px
  gutter-desktop: 48px
  page: 1360px
components:
  page:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.on-surface}"
  page-budget:
    backgroundColor: "{colors.budget}"
    textColor: "{colors.budget-ink}"
  mark-budget:
    backgroundColor: "{colors.budget-mark}"
    textColor: "{colors.budget}"
  control-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
---

# Indian Data Project

## Overview

Readers are citizens, students and journalists, often on phones. They need to trust a figure, understand it and quote it. So the figure and its source always come before spectacle.

The idea: turn each big number into something a person can count. Budget is one rupee drawn as 100 paise. Elections is 543 seats. Census is India as 100 people. Where counting would mislead or bore, use a line or a bar.

Voice, headline style and number formats are in [BRAND.md](./BRAND.md).

## Colors

Each story owns three colours: `--ground`, `--ink` and `--mark`. They live in `src/styles/stories.css`, the only place they are set. Everything else is worked out from them.

- `data-story="budget"` on any element puts that story's colours there. The page sets it on `<html>`.
- Pages that belong to no story are white.
- Use `--mark` for the thing the reader should look at. Use a second hue only when it carries meaning: a direction, a category, a party.
- Never let colour carry meaning alone. Pair it with a label, a filled or hollow mark, or a position.
- Run `python3 scripts/check-story-colours.py` after any colour change. Body text needs 4.5:1.

## Typography

- Anek Latin for headings and figures. Source Sans 3 for reading. `--font-code` for code only.
- Figures use tabular numerals.
- Nothing on a page is smaller than 13px, chart text included.
- Sentence case. No labels in capitals above headings.

## Layout

- Every page shares one left edge: `.page-x`, 1360px wide. Use `.page-read` for reading and `.page-work` for tools.
- A story section is `.story-section`: a heading that stays in view beside its charts. On phones the heading comes first.
- Group with space and a thin rule (`.panel`, `.fact-row`), not with boxes.
- Put a tool's answer beside its inputs, largest thing on the page: `.calc`.

## Elevation & Depth

Flat. Only search, tooltips and sheets sit above the page.

## Shapes

Square, or 4px on controls. Circles are for things being counted.

## Components

- **Opening** (`src/components/story`): the number, then its marks. Counts come from the data at runtime.
- **Charts** (`src/components/viz`): drawn in real pixels from the measured width. Labels sit on the data. Wrap each in `ChartActionsWrapper` so it can be downloaded, linked and embedded.
- **Time** (`TimeChart`): the axis is true to time, so a missing decade looks like one. A dotted line crosses years with no figure and a note says so.
- **Many series**: three or four coloured lines at most. Past that, use `SmallMultiples` on one shared scale.
- **Two groups in many places**: `PairedDots`, with the gap written out.
- **Shares of a whole** (`HorizontalBarChart whole`): draw the full 0 to 100 track, so 54% looks like 54%.
- **Reading a value** (`useReading`, `useTooltip`): a mouse reads by pointing, a finger by tapping and the value stays, a keyboard by arrow keys. On phones the value sits above the chart, never under the finger.
- **Embeds**: only maps, scatters and flow diagrams are fitted to the frame. Everything else keeps its size.
- **Counted marks**: one size within a scene, so counts compare. The budget's coins are drawn large for the whole rupee, then shrink once to fit the rows; every row scene shares one size.
- **Facts** (`.fact-row`): a figure with one line under it.
- **Share images** (`src/lib/cardStyle.ts`): take the story's own colours.
- **Motion**: only when data moves or a state changes. Text never waits to appear. With reduced motion on, everything switches at once.

## Do's and Don'ts

- Do state how a figure was rounded, and name anything too small to draw.
- Do say plainly when there is no figure for a place, and hatch it on the map.
- Do write "₹", lakh and crore, through `formatCount` and `formatLakhCroreShort`. `npm run lint` checks it.
- Do put the year beside a figure, and use one source per measure. Where two sources disagree, name both.
- Don't colour bars by a cut-off the reader cannot see.
- Don't add numbered section labels, cards in grids, pills, glows, gradients or coloured side stripes.
- Don't shrink a chart to fit a phone. Lay it out again.
- Don't add a figure that is not in the data files.
