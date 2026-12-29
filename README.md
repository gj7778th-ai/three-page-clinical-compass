# Three Page Clinical Compass

create a GP destop reference exactly on the lines of uploaded pictures and cover all the topics in the document of presentations...Do not chage formats and treat every presentation exactly on the lines and must be a robust 3 page document on each presentation. detailed drug lists doses,side effects and interactions/monitoring

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://three-page-clinical-compass.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/f532aeb2-2279-410b-b067-df582344f277).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Import externally authored presentations

Clinical content is supplied externally, not generated with production or development AI calls. The coverage page at `/atlas-dashboard` lists packaged catalogue records and gaps; availability does not imply clinical review.

Place complete presentation JSON files in an external folder, using the existing reader format (`src/lib/presentations.ts`). `number` is the catalogue ID, **not** the displayed P number; `presentation` must match the catalogue title. Administrative and mental-health sheets may use empty clinical arrays rather than inventing clinical content. Perform clinical/source review before importing.

```sh
bun scripts/import-presentations.mjs /path/to/external-sheets
bun scripts/import-presentations.mjs /path/to/external-sheets --write
```

The first command validates without writing. The second imports only when the whole batch passes, skips existing sheets in both `pres` and `cardio`, and preserves JSON bytes. Duplicate IDs/titles, unknown records, incomplete reader data and placeholder text are rejected. Imported sheets are copied by the existing static-asset pipeline; no clinical JSON is added to the server bundle. This is an offline maintenance command, not a public editing endpoint or an owner authentication system.

## Import externally authored condition sheets

Condition monographs (C#) follow the same rules. Each file uses the existing condition format (see any file in `src/data/cond`): `n` is the condition catalogue number from `src/data/conditions.json` and `title` must match its catalogue title. `short`, every `long` section and a non-empty `long.references` list are required; `mc` and `questions` are optional.

```sh
bun scripts/import-conditions.mjs /path/to/external-conditions
bun scripts/import-conditions.mjs /path/to/external-conditions --write
```

The first command validates without writing; the second writes `src/data/cond/<4-digit n>.json` only when the whole batch passes, never overwrites an existing sheet, preserves bytes, and refreshes the packaged manifest.


## Part 2: emergency sheets and clinical pathways

Part 2 contains the emergency presentation sheets in `public/emergency/` and decision pathways in `public/pathways/`. Run the structural audits and create the four offline export ZIPs from the repository root:

```sh
node scripts/audit-emergency-sheets.mjs
node scripts/audit-pathways.mjs
python3 scripts/export-part2.py
```

The export script writes four ZIP files under `dist/part2/`:
- `emergencies-full.zip`
- `emergencies-3-page-summaries.zip`
- `clinical-pathways-full.zip`
- `clinical-pathways-3-page-summaries.zip`

Each archive is checked by the script and the build fails if it reaches 20 MB. The GitHub Actions workflow `.github/workflows/part2-audit-export.yml` runs the audits and publishes the ZIPs and audit reports as downloadable workflow artifacts.

**Audit limitation:** these automated audits check file integrity, structure and basic content coverage. They do not verify clinical correctness, medication doses or local guideline compliance. Existing review labels remain unchanged; no clinician approval is implied.
