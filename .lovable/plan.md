# Healthy eating plate graphic

Replace the jumbled text fragments ("50% … carbohydrates Water …", "Vegetables and salad 25% Lean protein Fruit", "Healthy fats and dairy") under "The healthy eating plate" with a drawn plate graphic.

## What the user will see
- A round plate split into three coloured sections: half Vegetables and salad (green), a quarter Wholegrain carbohydrates (amber), a quarter Lean protein (red), each with its percentage written inside.
- Beside the plate: a glass of Water, a small bowl of Fruit, and a side of Healthy fats and dairy, each labelled.
- The existing caption below it stays ("Practical main-meal proportions… medical conditions").
- Readable for screen readers (a text description of the plate), sharp at any size, fits phone width, and keeps strong colour contrast for the labels.

## Technical details
- Inline SVG written by `scripts/build-lifestyle-guide.py` (deterministic): after the HTML is built, replace the block from the "The healthy eating plate" paragraph up to the caption paragraph with a `<figure>` holding the SVG (`role="img"`, `<title>`, `<desc>`), plus a `<figcaption>`.
- Re-run the script to regenerate `public/chat-guides/lifestyle-diet-exercise.html`; confirm in the browser that the figure shows and the stray fragments are gone.
