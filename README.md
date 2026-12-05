# Potential Course Map (draft)

An interactive prerequisite map of possible church courses, modelled on the
Brandeis COSI course map. Open `index.html` in any browser by double-clicking it.
It needs no server or install.

## Files

| File | What it holds | Edit it when you want to… |
|---|---|---|
| `data.js` | Categories, statuses, courses, prerequisites, review notes | add, remove or change courses (most edits) |
| `index.html` | Page layout and the "About" text | change the title, subtitle or About text |
| `styles.css` | Look and feel | restyle the page |
| `map.js` | Drawing and interaction logic | change how the map behaves |

## How the map works

- **Columns** come from the longest chain of prerequisites behind each course,
  counting required and recommended prerequisites alike. A course with none sits
  in the first column.
- **The bar at the top** counts courses by status, so you can see how much is
  offered today and how much is still an idea. It follows the category filter.
- **Review mode** is switched off (`REVIEW_MODE = false` in `data.js`). When on,
  it shows who proposed each course, which prerequisite links are still
  suggestions (drawn in pink), and open questions in each course's panel.

## Common edits (all in `data.js`)

- **Add a course:** copy an existing `{ id: ... }` block in `COURSES`, give it a
  new unique `id`, and fill in the fields.
- **Add a prerequisite:** put the other course's id in `req` (required, solid
  arrow) or `rec` (recommended, dashed arrow).
- **Approve a suggested link:** remove its id from that course's `pending` list.
- **Alpha's own column:** `onramp: true` puts a course in a separate column at the far left, outside every chain.
- **Settle a suggestion:** delete its line from the course's `review` list (or
  the `review` text on a category).
- **Change status:** `running`, `upcoming`, `past`, `outlined`, `resource` or `idea`.
- **One-of prerequisites:** `oneOf: [['story', 'essentials']]` means either course satisfies the requirement (dotted arrows).
- **Tags** (not categories): add `tags: ['seeker']`. Define new tags in `TAGS`.
- **Not regularly offered:** add `occasional: true` to put a course in the band at the bottom.
- **Subtitles, short card titles, working titles:** `subtitle`, `short`, and `tentative: true` (adds an asterisk). `formerly: [...]` lists original names.
- **Column headings:** switch them back on with `SHOW_COLUMN_LABELS = true`.
- **Add a category or status:** add a line to `CATEGORIES` or `STATUSES` with
  its label and two colours (light mode, dark mode).

After saving, refresh the browser. If something in `data.js` doesn't match up
(for example a misspelled course id), a red bar at the top of the page lists the
problem. If the page goes completely blank, there's usually a missing comma or
quote in `data.js`. Press F12 and look at the Console tab for the line number.

## Notes

- The Figtree font loads from Google Fonts when you're online. Offline, the page
  uses your system font and works otherwise.
