# UVISION

## Scoping documents

The PDFs at the root describe the features expected from the app (structure and scope, not design). They are confidential and excluded from the repository by `.gitignore`: they exist only on machines where they were copied.

- `ESILV PROJET UVISION.pdf`
- `ESILV SUMMARY UVISION.pdf`
- `Re- Project Kick-off.pdf`

They are the authority on the *what* (features, scope). `PRD.md` turns them into the project scope, business rules and open questions; `PRODUCT.md` keeps only the design-oriented context and points to the PRD. When the PDFs or the founders' answers change, update `PRD.md` first. On the visual side, the founders hired an external web designer (22 December 2026): the logo and mockups of the app and website are the authority on the visual identity. `DESIGN.md` is written from those mockups, not invented by the team.

## Frontend design: one role per tool

- The visual direction (logo, colours, typography, art direction) comes from the designer's mockups. `impeccable` turns them into `DESIGN.md` and tokens, extends that system to screens the mockups do not cover, and handles layout, states and animation. `PRODUCT.md` and `DESIGN.md` are the authority.
- Until the mockups are delivered, build screens with AlignUI's neutral defaults and no visual direction of our own.
- Do not invoke `frontend-design` on this project: it would duplicate impeccable and ignore `DESIGN.md`.
- For a UI task, `impeccable shape` replaces `superpowers:brainstorming`.
- `playwright-skill` is for verification only: responsive screenshots (375 / 768 / 1440 px, light and dark themes), journey tests, links. It neither decides nor changes the design.
- To compare visual variants, use `impeccable live` or `generate`, not Playwright.

## UI workflow

1. Frame: `impeccable init` (once), then `impeccable shape <feature>`.
2. Build with impeccable alone.
3. Capture the rendered result with Playwright at the three widths.
4. Judge with `impeccable critique` or `audit` from those screenshots.
5. Fix with the matching impeccable command (`polish`, `layout`, `adapt`, etc.).
6. Validate with Playwright: full journeys and new screenshots, to confirm there is no regression.
