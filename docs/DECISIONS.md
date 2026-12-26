# Decisions

Newest first. Add a line when you make a choice others must follow. Do not reopen one without the product owner.

| Date       | Decision                                                                                                          | Why                                                                                          |
| ---------- | ----------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------- |
| 2026-12-26 | Every page of the previous site is rebuilt here. Only the blog is passed through.                                 | Replaces the earlier plan to pass old pages through. No second address for Framer is needed. |
| 2026-12-26 | Guides, legal documents, FAQ, videos, webinars and ebooks are Markdown files in `src/content`, one template each. | Anyone can change the words without touching the layout.                                     |
| 2026-12-26 | Videos load the Vimeo player only after a click.                                                                  | Faster pages, and nothing is sent to Vimeo before that.                                      |
| 2026-12-26 | The press page is a timeline by year, with our own summary and a link to each original.                           | Copied articles belong to their publishers.                                                  |
| 2026-12-26 | Commits carry the name of the person who asked for the work, with the coding agent as co-author.                  | The person answers for the change.                                                           |
| 2026-12-26 | The new site starts with its own history. The 2023 site and its commits are dropped.                              | The repository was stale, and its history weighed 300 MB.                                    |
| 2026-12-26 | This repository is the source of truth. The design previews made before it are frozen.                            | Two copies drifted apart once already.                                                       |
| 2026-12-26 | Controls for the animation are round icons beside the scene. Openings keep only real links in `.act`.             | "Hold every release" beside "Book a demo" looked like a real action.                         |
| 2026-12-26 | Source code instead of Framer                                                                                     | Review, versions, tests, and the scene needs a real script.                                  |
| 2026-12-26 | Astro, static output, no UI framework                                                                             | Marketing pages are text. They load fast and work without JavaScript.                        |
| 2026-12-26 | One container image with nginx is the production setup. Vercel is for previews only.                              | nginx passes `/blog` to the blog server.                                                     |
| 2026-12-26 | The fleet direction: containers, a gate, blank until approved                                                     | Unlike other DevOps sites, and it explains the product.                                      |
| 2026-12-26 | One paid plan named Enterprise, priced by a size slider                                                           | Too many options before.                                                                     |
| 2026-12-26 | Existing addresses stay. `#2f1f9c` stays the brand color.                                                         | Search traffic and recognition.                                                              |
| 2026-12-26 | Documentation and blog are out of scope for now                                                                   | Marketing pages first.                                                                       |
