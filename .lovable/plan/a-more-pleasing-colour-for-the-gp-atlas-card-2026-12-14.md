# A more pleasing colour for the GP Atlas card

The GP Atlas card on the front page currently fades from dark navy to dark green, which looks heavy and dull.

## Change
- Give the GP Atlas card its own colour: a rich emerald green fading into deep teal, matching the dark-green GP ATLAS banners used on the pictures.
- Add a soft light glow in the top corner and a thin light-green edge so the card looks polished rather than flat.
- On hover the card lifts slightly and the glow brightens.
- Text stays white and easy to read. No yellow.
- The other course cards keep their current colours.

## Technical details
- `src/routes/index.tsx`: the GP Atlas card (title "GP Atlas") gets a dedicated style — `linear-gradient(135deg, #065f46, #0f766e)` plus a radial white highlight overlay and `ring-1 ring-emerald-300/30`; other cards keep the `ACCENTS` rotation.
- Check the front page in the browser at desktop and phone widths.
