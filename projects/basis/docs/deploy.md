# Cloudflare Pages

[Production site](https://basis-studio.pages.dev/)

BASIS is a static Astro site. The build output is `dist/`. Use the Git integration for repository `flaymixxa-cpu/basis` and restrict the Cloudflare GitHub app to that repository.

| Setting                       | Value                                |
| ----------------------------- | ------------------------------------ |
| Production branch             | `sites/basis`                        |
| Framework preset              | Astro                                |
| Build command                 | `npm run build`                      |
| Output                        | `dist`                               |
| Root                          | Repository root                      |
| Node                          | `22.23.5`, pinned in `.node-version` |
| Analytics                     | Off                                  |
| Automatic production builds   | On                                   |
| Additional branch deployments | Off unless Access is configured      |

Production uses `BASIS_INDEXABLE=true` and `BASIS_SITE_URL` equal to the HTTPS production origin without a path. Set `ASTRO_TELEMETRY_DISABLED=1` for builds. The Astro build writes `robots.txt`, a sitemap and `_headers`. The built `404.html` lets Pages return HTTP 404 for unknown paths.

A build with indexing disabled emits both robots meta and `X-Robots-Tag`. Preview access requires actual authentication on its host. The owner-only Sites deployment remains a separate preview. Enable Cloudflare Access for Pages previews before turning on branch deployments.

Run `npm run release:serve` to test the response headers from `dist/_headers` locally. For a production release review the successful GitHub checks, merge the PR into `sites/basis`, and verify that the Pages deployment references the merge commit. Changes to `sites/basis` trigger subsequent production builds. See [the Cloudflare Pages Git integration guide](https://developers.cloudflare.com/pages/get-started/git-integration/).
