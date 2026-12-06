# BASIS — The Precise Line

[Русский](README.md) · **[Open the live site](https://basis-studio.pages.dev/)** · [Source](src/) · [Tests](tests/) · [Releases and downloads](https://github.com/flaymixxa-cpu/portfolio/releases/tag/basis-v1.2.1)

BASIS is a portfolio site for a fictional architecture and construction studio. AI tools contributed to development and architectural imagery. House plans are conceptual. The cost estimator and enquiry form demonstrate a workflow and the form transmits no data.

![Catalogue, house, journal and FAQ screens on mobile](docs/showcase/editorial-mobile.webp)

## Key features

- [Catalogue](https://basis-studio.pages.dev/projects/) of eight house concepts with floor plans, galleries and shareable filters for setting, area and floor count.
- [Drawing and render comparison](https://basis-studio.pages.dev/approach/), with keyboard operation.
- [Instant cost estimate](https://basis-studio.pages.dev/calculator/) and a trial enquiry that inherits the selected parameters.
- [Architecture journal](https://basis-studio.pages.dev/journal/) with six articles and an [accessible FAQ](https://basis-studio.pages.dev/faq/).

## Design and engineering

The chosen direction pairs architectural drawings with renderings so visitors can understand the design and see the site, materials and light. The design dossier documents research and three early concepts. The specification covers the visual system, responsive screens and interaction states.

[Research and concepts](design/BASIS_Design_Dossier.pdf) · [Design specification](design/BASIS_Design_Spec.pdf) · [Figma exports](design/BASIS_Mockups.zip) · [Design originals](design/BASIS_Design_Originals.zip) · [Asset registry](assets/README.md)

The site uses Astro, strict TypeScript and content collections. Run `npm ci` and `npm start` from `projects/basis` on Node.js 22.23.5. `npm run build` generates `dist/`.

[Architecture](docs/architecture.md) · [QA report](docs/editorial-qa.md) · [Deploy](docs/deploy.md) · [Version history](CHANGELOG.md)

Version 1.2.1 refines the finish specifications for all eight houses and refreshes the presentation screenshots. [Example project and finishes](docs/showcase/basis-materials.webp).
