# EPUB Reader

A clean, local-first reader for your own books. No store, no account, no cloud.

> Work in progress. I am building this project to learn TypeScript, coming from C++.

## What works today

- Reads title, author and language from an EPUB's OPF file
- Orders chapters using the EPUB spine

## Planned

- Open `.epub` files directly
- Reading screen that remembers where you stopped
- PDF support
- Windows and Android apps
- Convert simple text PDFs to EPUB, fully offline

## Running

Requires a recent version of Node.js. Books are not included: for now, set the path to an extracted EPUB in `src/lerOpf.ts`.

    npm install
    node src/lerOpf.ts