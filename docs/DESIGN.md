# Design

One idea carries the site: a fleet of 1,924 shipping containers behind the text. Every page arranges the same containers in a new way. Everything else stays quiet so the fleet can be the memorable part.

## Tokens

All are variables at the top of `src/styles/site.css`. Use the variable, never the value.

| Variable   | Light     | Atlas page | Use                                                                          |
| ---------- | --------- | ---------- | ---------------------------------------------------------------------------- |
| `--ground` | `#e6eaf3` | `#130b48`  | Page background. The scene uses the same color, so there is no visible edge. |
| `--ink`    | `#1a1160` | `#f3f1ff`  | Headings and text                                                            |
| `--soft`   | `#4b4580` | `#b9b2ea`  | Secondary text                                                               |
| `--panel`  | `#ffffff` | `#21176b`  | Raised areas                                                                 |
| `--tint`   | `#dbe1f0` | `#2c2178`  | Hover, selected, disabled                                                    |
| `--brand`  | `#2f1f9c` | `#5a47f0`  | Main button, selected state. `#2f1f9c` is the company color.                 |
| `--hot`    | `#ff5a36` | `#ff6a45`  | Needs attention: blocked, idle, failing. Never decoration.                   |
| `--pad`    | fluid     |            | Page side margin                                                             |

The dark set applies with `<Base night>`. Only the Atlas page uses it.

## Type

Funnel Display for headings, buttons and labels. Funnel Sans for text. Both are hosted with the site. Heading sizes are fluid and set on `h1`, `h2` and `h3`: do not set sizes per page. Letter spacing never goes below −0.04em. Lines of text stay under 75 characters.

## Building blocks

| Class                    | What it is                                                              | Example                    |
| ------------------------ | ----------------------------------------------------------------------- | -------------------------- |
| `.stage`                 | Full-height opening with the scene. Text goes in `.txt`, on the left.   | Every page's first section |
| `.story` > `.chap`       | Chapters that scroll while the scene stays                              | Home page                  |
| `.band`                  | A normal section. The second class only sets its background.            | Everywhere                 |
| `.head`                  | Heading and one paragraph                                               | Start of a band            |
| `.act`                   | Links styled as buttons. `.btn` is the main one, `.btn.alt` the second. | Openings, closings         |
| `.dock`                  | Round icon controls beside the scene, with a caption in `.cap`          | Openings with a demo       |
| `.ui`                    | A small product view drawn in HTML                                      | Beside a feature           |
| `.vz`                    | Tabs on the left, a product view on the right                           | Policies                   |
| `.duo`                   | Text beside a view                                                      | Product pages              |
| `.caps`                  | The wall of capabilities                                                | Platform                   |
| `.cmp`                   | Comparison table without lines. Devtron's column sits on a panel.       | Compare pages              |
| `.tools`, `.trow`, `.tk` | Tool tiles, a row of tools, one tool with its logo                      | Integrations               |

Copy an existing block and change its content. If a page needs something new, look for the closest block first.

## Rules

- One main action per screen. "Book a demo" and "Start free" keep the same words everywhere.
- Every feature gets something to look at: a real product screen from `public/img`, a `.ui` view or the scene. Text on its own is for legal pages.
- Real screens come from the product. Do not draw a feature that does not exist.
- Text is never read through moving containers. `shade()` in `site.js` hides the scene behind text, and the layout test measures it.
- Motion follows the visitor: scrolling, choosing, approving. No fade-in on every section.
- It must work with reduced motion, without WebGL and without JavaScript.
- Touch targets are at least 44 pixels.

## Sizes to check

390, 940, 1366 × 650 and 1440 pixels are tested. Also look at 1920. Layout changes at 1100 (menu), 1000 (side-by-side blocks) and 860 (phone layout: the scene moves below the text).
