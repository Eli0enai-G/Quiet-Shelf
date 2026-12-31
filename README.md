# Quiet Shelf

A clean, local-first reader for your own books. No store, no account, no cloud.

> Work in progress. I am building this project to learn TypeScript, coming from C++.

## What works today

- Opens an `.epub` file and reads its title, author and language
- Lists the chapters in reading order, from the EPUB manifest and spine
- Shows the book in a reading screen, with images, one chapter at a time
- Remembers where you stopped in each book

## Planned

- PDF support
- Windows and Android apps
- Convert simple text PDFs to EPUB, fully offline

## Running

Requires a recent version of Node.js. Books are not included: pass the path to an `.epub` file.

    npm install
    npm run ler -- "path/to/book.epub"

Then open `web/index.html` in your browser. To switch books, run `npm run ler` again with another file.

To only list the book details and chapters in the terminal: `node src/lerOpf.ts path/to/book.epub`

To run the tests: `npm test`
