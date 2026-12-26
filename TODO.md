# TODO

How to use this file: take an item by writing your name or branch in **Who**. When it is done, move it to Done with the date. Add what you find. Numbers are never reused. Keep it free of anything that should not be public.

**P1** blocks the launch. **P2** should be done around the launch. **P3** can wait.

## Open

### Needs an answer or access from the team

| #   | P   | Item                                                                      | Who | Done when                                                                                           |
| --- | --- | ------------------------------------------------------------------------- | --- | --------------------------------------------------------------------------------------------------- |
| 1   | 1   | HubSpot forms for demo, contact and careers                               |     | The three form IDs are set, and a test entry from staging shows up in HubSpot for each              |
| 2   | 1   | Find where today's form entries go                                        |     | The same people get them after the switch                                                           |
| 4   | 1   | The blog server's own address                                             |     | `BLOG_ORIGIN` is known and answers                                                                  |
| 5   | 1   | Product review of the 36 designed pages, the Rancher comparison above all |     | The product owner has signed off. "Creates EKS clusters" is confirmed.                              |
| 6   | 2   | Consent for tracking in countries that require it                         |     | Decided with legal, and `Analytics.astro` follows it                                                |
| 25  | 1   | Ebook files                                                               |     | The four PDFs are found, and the form sends the right one. Today it only records who asked.         |
| 26  | 2   | Allow the new domain in Vimeo                                             |     | Videos play on staging. Vimeo may limit them to devtron.ai.                                         |
| 27  | 2   | Legal review of the privacy policy                                        |     | It describes the tools the new site uses: HubSpot, Tag Manager, LinkedIn, Clarity, Ahrefs and Vimeo |

### Launch

| #   | P   | Item                                           | Who | Done when                                                                                                                                             |
| --- | --- | ---------------------------------------------- | --- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| 7   | 1   | Build and run the container image              |     | `docker build` passes, and pages, blog, redirects and the 404 page all answer. The nginx rules were tested on their own, the image was not built yet. |
| 8   | 1   | Staging                                        |     | A hidden address the team can open                                                                                                                    |
| 9   | 1   | Test on real phones, and in Safari and Firefox |     | iPhone, one mid-range Android, Safari and Firefox looked at. Only Chromium has been tested.                                                           |
| 10  | 2   | Speed on staging                               |     | Measured on a phone profile: main text within 2.5 s, no layout shift                                                                                  |
| 11  | 2   | Triggers in Tag Manager                        |     | Events from docs/ARCHITECTURE.md arrive, `generate_lead` is a conversion                                                                              |
| 12  | 1   | Switch the domain                              |     | Steps in docs/GO-LIVE.md are done, with a yes from the product owner                                                                                  |
| 13  | 2   | Search Console after the switch                |     | Sitemap submitted, two weeks without a rise in missing pages                                                                                          |

### Code

| #   | P   | Item                                                                                  | Who | Done when                                                                                                                |
| --- | --- | ------------------------------------------------------------------------------------- | --- | ------------------------------------------------------------------------------------------------------------------------ |
| 14  | 2   | Turn repeated markup into components: `Dock`, `Policies`, `ToolLogo`, closing section |     | Pages use them, and the built HTML is unchanged                                                                          |
| 15  | 3   | Generate redirects for nginx and Vercel from `redirects.json`                         |     | One list to edit                                                                                                         |
| 16  | 3   | Split `site.css` by block                                                             |     | Same look, layout test passes                                                                                            |
| 24  | 3   | Security notices in Astro's image tools (`svgo`, `css-what`, `domutils`)              |     | `npm audit` is clean after an Astro update. They only run while building, on our own files, so visitors are not exposed. |

### Content

| #   | P   | Item                                                       | Who | Done when                                                                          |
| --- | --- | ---------------------------------------------------------- | --- | ---------------------------------------------------------------------------------- |
| 18  | 2   | Replace product screens that show names or email addresses |     | Every screen uses sample data                                                      |
| 19  | 2   | More to read on career, partnerships, solutions and telco  |     | Each answers its visitor's main questions                                          |
| 22  | 3   | Documentation and blog in the same look                    |     | After the marketing pages                                                          |
| 28  | 2   | Update the 13 guides and 31 FAQ pages                      |     | They were moved as they were. Dates, versions and older product names are checked. |
| 29  | 3   | News from 2026                                             |     | `press.json` has this year's coverage. None was found in a search.                 |

## Done

| Date       | Item                                                                                                        |
| ---------- | ----------------------------------------------------------------------------------------------------------- |
| 2026-12-26 | Every remaining page of the previous site: guides, FAQ, webinars, videos, ebooks, reviews, legal, campaigns |
| 2026-12-26 | Menu on phones: an icon instead of text, a proper "Start free" button, a link to resources                  |
| 2026-12-26 | News as a timeline by year, from 2021 to 2025                                                               |
| 2026-12-26 | `npm run og` draws share images                                                                             |
| 2026-12-26 | 30 pages written and designed, with product views, tool logos, all nine policies and team photos            |
| 2026-12-26 | 3D scene that moves between pages, with fallbacks for reduced motion, no WebGL and no JavaScript            |
| 2026-12-26 | Icon controls beside the animation                                                                          |
| 2026-12-26 | Titles, descriptions, share images, structured data, sitemap, robots.txt, llms.txt, favicon                 |
| 2026-12-26 | Forms with HubSpot or an endpoint, spam trap, campaign source, event tracking                               |
| 2026-12-26 | Redirects, and nginx rules that pass old pages and the blog through                                         |
| 2026-12-26 | Checks for links, search basics, behavior, layout and accessibility                                         |
| 2026-12-26 | Handover documents                                                                                          |
| 2026-12-26 | Removed the 2023 website. The product owner confirmed the repository was stale and nothing deploys from it. |
| 2026-12-26 | "Bring your own scanner" wherever the site mentions scan tools, with a section on the security page         |
