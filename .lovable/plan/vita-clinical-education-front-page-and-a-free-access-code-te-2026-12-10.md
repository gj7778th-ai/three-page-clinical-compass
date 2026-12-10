# Vita Clinical Education front page, and a free-access code test

Chosen setup (the question was skipped): the front page sits inside this app, which is the easiest to change later. Nothing is deleted and no money is spent.

## 1. Front page at vitaclined.com
- New front page at the main address: Vita Clinical Education name, a short welcome line, and a set of project cards.
- First card: GP Atlas, opening the current GP Atlas home page, which moves to /atlas.
- Every other page keeps its address, so existing links and numbering are unchanged.
- Each card shows a name, a short description, an optional picture, and a link (another Lovable project, a sub-address, or any web address). Cards can be marked "Coming soon".
- Same colour style as GP Atlas (no yellow); footer names Vita Clinical Education as copyright holder.

## 2. Owner manages the projects
- Owner dashboard gains a "Front page projects" section: add, edit, reorder, hide and remove cards.
- Only the owner can change cards; everyone can see visible ones.

## 3. Free-access code test
- Sign in as the owner in the preview, create a 1-year code on the Owner dashboard.
- Sign in as a new test reader, enter the code on My account, and confirm it shows "Free access" with the end date.
- Confirm the same code is refused a second time. Fix anything that fails and repeat.

## Technical details
- Move the current `src/routes/index.tsx` content to `src/routes/atlas.tsx`; new `index.tsx` renders the hub. Update in-app links that point to "/" as the GP Atlas home to "/atlas".
- Migration: table `hub_projects` (id, title, description, url, image_url, coming_soon, hidden, sort_order, timestamps); RLS: anyone selects non-hidden rows, admin (`has_role`) full access; seed one GP Atlas row pointing to /atlas.
- New `src/components/HubProjects.tsx` for the owner section, mounted in `src/routes/owner.tsx`.
- Test via Playwright with test users from `lovable auth-session`; owner role granted to a test user only through the existing role table, never by editing sign-in accounts.
- Rule recorded in root AGENTS.md.
