# Link Lifestyle, Diet & Exercise chapter from Preventive Care and Musculoskeletal

## What the user will see
In the Book, when you open either chapter below, a "🥗 Lifestyle, Diet & Exercise chapter" button appears above the presentation list, next to the other guide buttons:
- Preventive Care: Health Checks, Care Plans, Immunisation & Screening
- Musculoskeletal System & Spine (the joints chapter)

It opens the same guide already linked from Therapeutics.

## Technical details
- `src/routes/book.tsx`: add a constant listing the two chapter names; when an open chapter matches, render a `<Link to="/guide/$slug" params={{ slug: "lifestyle-diet-exercise" }}>` card (same style as the care-plans link). Show it even when the chapter has no guide chips.
- Check in the browser that both chapters show the button and that it opens the guide.
