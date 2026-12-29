# DocAI

DocAI is an offline reader for English text and Markdown. It picks up to three sentences from a document and links each one to its original passage. You can also search for words or enter a question to find relevant passages.

## Try it

1. Download this repository using **Code → Download ZIP** and extract it, or clone it with `git clone https://github.com/zaidrahil/docai.git`.
2. Open `index.html` in a current browser. Keep the JavaScript and CSS files alongside it.
3. Select **Try a sample**. In **Find a passage**, enter `reserved books` and select **Find**. Follow the passage link to see the pickup hours in context.
4. To read your own document, choose a UTF-8 `.txt`, `.md`, or `.markdown` file. To work with an excerpt, paste it into the text box and select **Summarize**. Editing the text clears earlier results.

All processing happens in browser memory. The app makes no network requests, requires no API key, and clears the document when you select **Clear**.

## How it reads a document

- **Passages** follow the document's blank lines. Numbered links point to the full passage so you can check a quotation in context.
- **Summaries** quote original sentences. Words that recur across sentences increase a sentence's score. The reader removes repeated sentences and displays its selections in their original order. A topic mentioned just once may be missed.
- **Search** ranks up to five passages by the number of distinct query words they contain, ignoring case and common English words. For example, searching for `reserved books` prioritizes a passage containing both words. Search uses exact words, so try the wording in the document if a synonym gets no results.

This version handles up to 100,000 UTF-16 code units per document (roughly 100,000 English characters). Markdown is displayed as plain text. PDF parsing, OCR, and language-model answers are outside this version's scope.

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Reader interface |
| `reader.js` | Sentence selection, passage numbering, and search |
| `app.js` | File input, text editing, results, and source links |
| `style.css` | Layout and keyboard focus styles |
