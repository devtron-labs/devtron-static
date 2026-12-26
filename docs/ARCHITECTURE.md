# How the site works

Astro turns `src/pages` into one HTML file per address. The browser then runs one script, `site.js`, on every page. When a visitor follows a link, Astro swaps the page content and keeps the script and the scene running.

| Path                      | What it holds                                                                                                      |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| `src/pages`               | One file per page. The file path is the address.                                                                   |
| `src/layouts/Base.astro`  | Titles, share cards, structured data, icons, header, footer, scene                                                 |
| `src/components`          | `Header`, `Footer`, `Faq`, `Closing`, `Film` (video), `Library` (covers), `Reviews`, `Logos`, `Icons`, `Analytics` |
| `src/scripts/site.js`     | Menus, tabs, demos, forms, tracking, and which arrangement shows                                                   |
| `src/scripts/fleet.js`    | The scene. See [SCENE.md](SCENE.md).                                                                               |
| `src/scripts/leads.js`    | Where form entries go                                                                                              |
| `src/styles/site.css`     | All styles                                                                                                         |
| `src/data/redirects.json` | Old addresses. Also in `deploy/nginx.conf.template` and `vercel.json`: change all three.                           |
| `src/content`             | Guides, FAQ, videos, webinars, ebooks and legal documents. See [CONTENT.md](CONTENT.md#files-you-can-edit).        |
| `src/lib/pages.ts`        | The list of all addresses, for the sitemap                                                                         |
| `public`                  | Product screens, logos, team photos, share images                                                                  |

## What runs when

1. `astro:page-load` calls `mount(main)`. It finds the sections with `data-f`, fills the parts drawn by script and updates the scene.
2. Clicks and input are handled once, on `document`. Handlers must work for content that was not there when the script started.
3. `astro:before-swap` closes menus.
4. three.js loads after the text is shown. Without WebGL the page gets the class `flat` and stays complete without the scene.

## Hooks in the markup

| Attribute                  | Does                                        |
| -------------------------- | ------------------------------------------- |
| `data-f="name"`            | Arrangement for this section                |
| `data-do="roll"`           | Runs `DO.roll()` in `site.js`               |
| `data-say="roll"`          | The text `say('roll', …)` replaces          |
| `data-pols`, `data-pick`   | Policy and cluster choices                  |
| `data-dials`, `data-tally` | Agent permission controls and their summary |
| `data-copy`                | Copies a command                            |
| `data-film="123"`          | Replaces a cover with the Vimeo player      |
| `data-form="demo"`         | A form, sent by `leads.js`                  |

Forms need `data-astro-reload`. Without it Astro's router takes the submit and the entry is lost.

## Add a page

1. Copy a page of the same kind, such as `src/pages/compare/rancher.astro`, to the new address.
2. Write `seo.title` (15 to 62 characters) and `seo.description` (110 to 160).
3. Set `id`, unique. Set `section` to `platform`, `solutions`, `customers`, `pricing`, `open-source`, `about` or leave it out. Set `parent` for a page below another one.
4. Draw its share image: `npm run build`, then `npm run og /its/address`.
5. Link to it from the header, the footer or a page people already visit. A page without links to it is not found.
6. `npm run check`. The sitemap and the tests pick the page up on their own.

## Forms

`sendLead()` posts to HubSpot when the form's ID is set, otherwise to `PUBLIC_FORM_ENDPOINT`. With neither, the form says nothing was sent. HubSpot forms need the fields `email`, `firstname`, `lastname`, `company` and `message`. Ebook and AWS sign-ups use the contact form until they have their own IDs. A production build stops if demo, contact or careers has no destination.

## Events

Sent to `dataLayer` for Tag Manager: `cta_demo`, `cta_start_free`, `cta_github`, `copy_install`, `demo_interaction` (with `name`), `generate_lead` (with `form`), `video_play` (with `video`), `virtual_page_view`. Mark `generate_lead` as the conversion. If GA4 already counts history changes, use only one of the two page views.

Analytics load only when `PUBLIC_SITE_ENV=production`.
