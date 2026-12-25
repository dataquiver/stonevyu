# Installed skills and tools

All installed for this project only, on 25 December 2026. Repositories were cloned and checked before installing.

| Tool | Version | How | Status |
| --- | --- | --- | --- |
| Emil Kowalski's design skills (`emil-design-eng`, `animate`, `animation-performance`, `review-animations`, `choreograph`) | commit 82d613b | `npx skills@1.12.2 add emilkowalski/skills` | Installed |
| Taste (`design-taste-frontend`) | commit bada7b7 | `npx skills@1.12.2 add` with `--skill design-taste-frontend` | Installed |
| Impeccable | commit dfc1d23 | `npx impeccable install` could not reach impeccable.style from the build machine, so the same skill was added from its GitHub repository with `npx skills add pbakaus/impeccable --skill impeccable` | Installed |
| Playwright MCP | 0.0.88 | `claude mcp add --scope project playwright -- npx @playwright/mcp@latest` | Added to `.mcp.json`; the tests here use the `playwright` package directly |
| Figma plugin | `figma@claude-plugins-official` | `claude plugin install … --scope project` | Installed but not connected: mcp.figma.com was not reachable, and it needs your Figma sign-in. No Figma file was used. |

The skill files are left out of this copy because one of them carries 120 MB of sample images. `npx skills install` restores them all from `skills-lock.json`. The website does not need them to run or build.

No API keys or credentials are stored in this project.

Not used from the suggested stack: Tailwind (the layouts are bespoke, so plain CSS is shorter), React Three Fiber and Framer Motion (Three.js and GSAP already cover their jobs, and leaving them out keeps the download smaller).
