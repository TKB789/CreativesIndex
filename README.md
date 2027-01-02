# The Creatives' Index

Creative prompts that suit the craft. It's a plain website with no build step: open `index.html`, or put the folder on any web host.

| File | What it holds |
| --- | --- |
| `crafts.js` | The 314 crafts, each with its own projects |
| `ideas.js` | Themes, moods and limits, and the code that combines them |
| `art.js` | The artwork: one painter and palette for each craft area |
| `app.js` | The page: filters, saving, search |
| `styles.css` | The look |
| `fonts/` | Ysabeau for text and one lettering face per craft area. Licences are in `LICENSES.txt` |

## Adding things

- **A theme or limit:** add a line to the matching list in `ideas.js`. Every craft using that list gets it.
- **A project:** add it to a craft's `projects` in `crafts.js`. It must read well when followed by any theme in the craft's `theme` list.
- **A craft:** copy an entry in `crafts.js`. The notes at the top of the file explain each field.
