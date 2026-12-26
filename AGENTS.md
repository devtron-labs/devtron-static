# Working on devtron.ai

This repository holds the marketing website for Devtron: about 120 pages, built with Astro into plain HTML, CSS and one script, with a 3D scene behind the text. These rules are for every person and every coding agent. Read this file first, then the document for the kind of change you are making.

**This repository is public.** Never commit traffic numbers, sales data, customer details that are not already on the live site, keys, or internal plans.

## Before you start

1. Read [TODO.md](TODO.md). Pick an open item, or add yours. Put your name or branch next to it so nobody else starts it.
2. Work on a branch named after the item, such as `todo-12-hubspot-forms`. One item, one branch, one pull request. Never push to `main`.
3. If two agents work at once, give each its own `git worktree`, and keep them off the same files. `src/styles/site.css`, `src/scripts/site.js` and `src/scripts/fleet.js` are shared by every page: only one branch should change each of them at a time.

## Commits

The author is the person who asked for the work, with their own name and GitHub email. The coding agent is a co-author in the last line of the message:

```
Co-Authored-By: Claude <noreply@anthropic.com>
```

Check `git config user.name` and `git config user.email` before the first commit. Never commit as the agent.

## Commands

```sh
npm install
npx playwright install chromium   # once, for the tests
npm run dev                       # http://localhost:4321
npm run check                     # format, build, links, search basics, behavior. Must pass before every commit.
npm run test:layout               # overlaps and cut-off text on all pages at four sizes. Slow. Run it after any visual change.
npm run test:a11y                 # accessibility on all pages
```

To test some pages only: `npx playwright test layout -g "/pricing"`. Rebuild first: tests read `dist/`.

## Where things are

| Change                         | Read                                                    | Edit                              |
| ------------------------------ | ------------------------------------------------------- | --------------------------------- |
| Words on a page                | [docs/CONTENT.md](docs/CONTENT.md)                      | `src/pages`                       |
| Guide, FAQ, video, legal, news | [docs/CONTENT.md](docs/CONTENT.md#files-you-can-edit)   | `src/content`, `src/data`         |
| Look, spacing, colors          | [docs/DESIGN.md](docs/DESIGN.md)                        | `src/styles/site.css`             |
| The 3D scene                   | [docs/SCENE.md](docs/SCENE.md)                          | `src/scripts/fleet.js`            |
| Menus, demos, forms, tracking  | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)            | `src/scripts/site.js`, `leads.js` |
| A new page or redirect         | [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md#add-a-page) | `src/pages`, `src/data`           |
| Hosting, staging, launch       | [docs/GO-LIVE.md](docs/GO-LIVE.md)                      | `Dockerfile`, `deploy`            |
| Why something is the way it is | [docs/DECISIONS.md](docs/DECISIONS.md)                  |                                   |

## Rules that are easy to break

- **Existing addresses never change.** They carry the search traffic. A page that must move gets a redirect.
- **Every heading says what Devtron does.** The H1 of a page names the product or topic in words people search for. No slogans that could belong to any company.
- **A control for the animation is never a button among the calls to action.** It is a round icon in a `.dock` beside the scene. `.act` holds real links only. A test checks this.
- **No table lines, borders between rows or heavy rules.** Group with space, a panel or a tint.
- **No small label above a heading, no all-capitals labels, no rows of three identical cards.**
- **Tools are shown with their logos** from `public/tools`, not as plain text lists.
- **Color has meaning in the scene:** blank is not approved yet, color is approved, coral needs a person.
- **Three plans:** Open source, Freemium, Enterprise. Do not add plans or options to the pricing page.
- **Do not state a product fact you have not checked** in [the documentation](https://docs.devtron.ai) or with the product team. Figures in demos are marked as examples.
- **Nothing goes live without a yes from the product owner.** Merging, deploying to production and changing DNS each need one.

## Code style

- Prettier decides the format of CSS and scripts: `npm run format`. Files in `src/pages` are excluded, because spaces between inline elements show on the page. Match the layout around you.
- Plain CSS and plain JavaScript. No CSS framework, no component library and no new dependency without a line in `docs/DECISIONS.md`.
- Use the existing classes and variables before you add one. Search `site.css` for the pattern first.
- Behavior is attached with `data-` attributes and handled in one delegated listener in `site.js`. No inline handlers, and no script inside a page.
- Comments say why, not what.
- American spelling in everything visitors read. Curly quotes and apostrophes: ’ “ ”.

## When you finish

1. `npm run check` passes. After a visual change, `npm run test:layout` passes too, and you have looked at the page at phone, small laptop and large screen widths.
2. Update `TODO.md`: move the item to Done with the date, and add anything you found but did not fix.
3. If you made a choice others must follow, add it to `docs/DECISIONS.md`.
4. If a rule in these files was wrong or missing, fix the file in the same pull request.
