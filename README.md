# Children's Books Advancing Complexity Thinking

**Live page:** https://www.complexitykids.org/books.html (the page moved there; the earlier address leads to it)

A centralized, Google Sheets-based database of children's books in the Complexity Kids Program that align with complexity thinking, with a client-side search and filter tool. It runs on the page above and can also be embedded in a Squarespace website.

**The platform enables users to:** search the selected children's books, and filter them by concept, audience, format, genre, author and year published.

## How it works
Complexity-based children's books are standardized into a Google Sheets database. Each row represents one book. Checkbox columns named `Concept: ...`, `Audience: ...`, `Format: ...` and `Genre: ...` support filtering. The live page reads the published sheet each time it opens and lists books only after a visitor types a word or picks a filter. If the sheet cannot be read, the page uses the saved copy in `data/`.

## Files

| File | Contents |
|---|---|
| `index.html`, `app.js`, `styles.css` | The live page. No outside libraries. The Newsreader and Manrope typefaces are built in ([SIL Open Font License 1.1](https://openfontlicense.org)). |
| `data/childrens_books.csv` | The database, copied from the "Database of Children Books Advancing Complexity Thinking" Google Sheet on December 26, 2026 |
| `search` | The original search tool, made for embedding in Squarespace |
| `team/` | Photos of the development team, shown on the live page |
| `CITATION.cff` | Citation details |
| `LICENSE` | GNU General Public License v3.0 |

## Deployment of the embedded tool
`search` is designed to be embedded into a Squarespace site using a Code Block.

1. Publish the Google Sheet to the web as a CSV
2. Copy the Google Sheets CSV URL
3. Paste the contents of `search` into a Squarespace Code Block
4. Save and publish the site

## Updating data
Edit the Google Sheet. Both tools pick up the change, usually within a few minutes, as long as the column headers and formats stay the same and the sheet stays published to the web. A new concept, age group, format or genre needs only a new checkbox column with the same kind of name.

Book covers come from the Google Drive links in the `Book Cover Link` column, so those files must stay viewable by anyone with the link.

## Technologies used
- Google Sheets
- HTML
- CSS
- JavaScript
- PapaParse (`search` only)

## Database Development Team

**Principal Investigator:** [Dr. Tetiana Sotnik](https://www.linkedin.com/in/tetiana-sotnik-465567207/)

**Developers:** [Skyler Chan](https://www.linkedin.com/in/skylernchan/), [Viola Shao](https://www.linkedin.com/in/viola-shao/)

## How to cite

> Complexity Group. (2026). *Children's Books Advancing Complexity Thinking* [Database]. https://complexity-group.github.io/database-childrens-books-advancing-complexity-thinking/

## Research methods disclosure

During the preparation of this page, Complexity Group used Claude (Claude Opus 5.6, Anthropic) to assist with designing the page layout, writing the HTML, CSS and JavaScript code, and drafting the explanatory text. After using this tool, Complexity Group reviewed, edited, and validated all code and outputs and takes full responsibility for the final product.

## License

GNU General Public License v3.0 only (SPDX: `GPL-3.0-only`). See `LICENSE`. The license does not cover the books or their covers, which belong to their publishers, the team photos, or the built-in typefaces.
