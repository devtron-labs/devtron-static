# The 3D scene

`src/scripts/fleet.js` draws one group of 1,924 containers with three.js. A page never creates its own scene. It asks for an arrangement, and the containers move there, also when the visitor goes to another page.

## Use an arrangement

Add `data-f="name"` to a `.stage` or `.chap`. `site.js` picks the section with the most space on screen and calls `fleet.go(name)`.

| Name                                                | Shows                                        | Used on                            |
| --------------------------------------------------- | -------------------------------------------- | ---------------------------------- |
| `flow`                                              | Containers passing the gate                  | Home                               |
| `held`                                              | Containers waiting at the gate               | AI code delivery, 404              |
| `front`                                             | Close view of the gate, for policies         | Home, security, financial services |
| `close`                                             | The course at the end of a page              | Closings                           |
| `control`                                           | Lanes that open by permission                | Agent control                      |
| `pipeline`                                          | Steps from commit to production              | Application management             |
| `clusters`                                          | Four labeled clusters                        | Infrastructure, telco              |
| `cost`                                              | A block with idle parts in coral             | FinOps                             |
| `incident`                                          | A sheet with one failing point               | Atlas                              |
| `gpu`                                               | Towers of GPUs in use                        | GPU                                |
| `hub`                                               | Tools around a core, with logos              | Integrations                       |
| `platform`                                          | Layers of the platform                       | Platform                           |
| `piles`                                             | One pile per plan                            | Pricing                            |
| `levels`                                            | Growing steps                                | Agentic DevOps                     |
| `years`                                             | Steps that grow by year                      | News                               |
| `shelf`                                             | Four books                                   | Ebooks                             |
| `eks`                                               | `clusters` with Amazon labels                | EKS                                |
| `minutes`                                           | Bars of time saved                           | Customers                          |
| `pair`, `onTop`                                     | Two groups side by side, one above the other | Compare                            |
| `sort`, `merge`, `islands`, `wheel`, `line`, `mark` | See the `F` table in the file                | Other pages                        |

## Add an arrangement

1. Add an entry to `F` in `fleet.js`. `at(i, t)` writes position, turn, size and color of container `i` into `o`. Set all of them each time: `o` is reused.
2. Give it a camera for wide screens (`cam`) and one for phones (`n`).
3. Keep the meaning of color: blank, color, coral.
4. Every container needs a place. Hide spare ones with size 0.
5. Add it to the table above and run `npm run test:layout`.

## Good to know

- The scene is behind the page and fades where text is. If text and containers collide, fix the camera or `shade()`. Do not put a box behind the text.
- three.js stays at 0.170.0, and `three.js` lists the parts in use, so the rest is not downloaded. A new part must be added there.
- Labels are HTML in `#tags`. A label that starts with `@name` shows `public/tools/name.webp`.
- `self.manual = true` stops the clock. Tests use it with `fleetApi.frame(seconds)`.
- The header background is 99.6% opaque on purpose. At 100% some browsers skip drawing part of the canvas.
