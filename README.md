# devtron.ai

The marketing website for [Devtron](https://devtron.ai): about 120 pages built with [Astro](https://astro.build) into plain HTML, CSS and one script, with a 3D scene in three.js.

```sh
npm install
npm run dev      # http://localhost:4321
npm run check    # everything that must pass before a commit
```

Needs Node 22.23.4 or newer. For the tests, run `npx playwright install chromium` once.

| Read                                         | For                                                                               |
| -------------------------------------------- | --------------------------------------------------------------------------------- |
| [AGENTS.md](AGENTS.md)                       | How to work here: rules, commands, where things are. Start here, person or agent. |
| [TODO.md](TODO.md)                           | What is done, what is open, who is on it                                          |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | How it works, adding a page, forms, events                                        |
| [docs/DESIGN.md](docs/DESIGN.md)             | Colors, type, building blocks                                                     |
| [docs/SCENE.md](docs/SCENE.md)               | The 3D scene                                                                      |
| [docs/CONTENT.md](docs/CONTENT.md)           | Position, voice, facts                                                            |
| [docs/GO-LIVE.md](docs/GO-LIVE.md)           | Settings, staging, launch, going back                                             |
| [docs/DECISIONS.md](docs/DECISIONS.md)       | Why things are the way they are                                                   |
