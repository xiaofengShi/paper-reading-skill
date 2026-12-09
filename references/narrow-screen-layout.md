# Narrow-screen layout

Readers open the single-file HTML on phones as often as on a laptop. The page carries no scripts, so its layout is decided when the source is written: keep the content inside the narrow widths, then measure the built page before publishing. Widths below are measured on the default theme at a 16px root size.

| Viewport | Article width | Equation width inside `.display-math` | Table width |
|---|---|---|---|
| 320px | 286px | 245px | 286px |
| 360px | 326px | 285px | 326px |
| 390px | 356px | 315px | 356px |
| 768px | 691px | 650px | 691px |
| 1280px | 911px | 870px | 911px |

Embedded figures are the exception: below 700px a figure is shown 900px wide inside a frame that scrolls sideways.

## Equations

- **Inline math is for short symbols.** `$x_i$`, `$\alpha$` and `$\nabla_\theta J$` fit; a sum, a product of several terms or a chained substitution does not. Inline math cannot wrap, so one long expression widens the whole page on every phone, and the reader must scroll the page sideways to read every line of that paragraph.
- **A step wider than the 320px budget is display math.** Write it as one short display equation per step, or introduce an intermediate symbol: define the gain $g_i$ on one line and use $g_i$ on the next, instead of repeating a long expression on both sides.
- **Keep Chinese out of math environments.** `cases`, `aligned`, `underbrace` labels and `\text{…}` do not shrink, and CJK characters inside them are wider than Latin ones: a `cases` block with Chinese branches measured 405px against a 245px budget. Put the Chinese explanation in the prose beside the equation, or use a short symbolic label and define it below.
- **Break long chains of substitution** at the step that carries the reasoning. A line of the form $a=b=c=\dots=z$ passes the budget quickly and is harder to check than its parts.
- **One symbol, one meaning.** A gap and a gain both written $g$ on the same page read as a contradiction; rename when a new quantity appears.

## Tables

- Three and four columns can fit a phone: below 700px the renderer narrows the cells of such tables. A table fits when its longest names fit together, so keep long names in one column and the others numeric; a table whose long names sit in several columns keeps scrolling sideways rather than breaking a name.
- Long text belongs in a table of at most two columns. Five or more columns scroll sideways on every phone, so give a wide numeric table only the columns the argument needs.
- An inline formula inside a cell cannot wrap. Prefer plain numbers and short units.

## Verify before publishing

Open the built HTML at 320, 360, 390 and 1280px and measure instead of judging by eye:

- the page does not scroll sideways: `document.documentElement.scrollWidth` equals the viewport width;
- every `.display-math`, every `.inline-math` and every `main table` ends inside the article column;
- each embedded figure has loaded (figures are lazy; scroll one into view before checking it).

Open every disclosure before measuring: content inside a closed `<details>` is not laid out until the reader opens it. On a wide screen the same page shows no problem, so a desktop preview is not evidence.
