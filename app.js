"use strict";

const el = id => document.getElementById(id);
let activeDocument;
let revision = 0;
const example = [
  "The library repair project begins on Monday. Repairs will start in the upstairs reading room, where a leaking window damaged two shelves.",
  "The downstairs desk will stay open during repairs. Readers can pick up reserved books there from 9 am to 5 pm.",
  "The library will reopen the upstairs room on Friday after the paint dries. The team will post a notice at the downstairs desk if the schedule changes."
].join("\n\n");

function invalidate() {
  revision++;
  activeDocument = null;
  el("results").hidden = true;
  for (const id of ["summary", "matches", "passages", "search-status", "status"]) el(id).replaceChildren();
  el("query").value = "";
}

function addCitation(list, quote, passage) {
  const item = document.createElement("li");
  item.append(quote + " ");
  const link = document.createElement("a");
  link.href = "#passage-" + passage;
  link.textContent = "Passage " + passage;
  item.append(link);
  list.append(item);
}

function summarize() {
  invalidate();
  try {
    activeDocument = DocReader.analyze(el("source").value);
  } catch (error) {
    el("status").textContent = error.message;
    return;
  }
  for (const item of activeDocument.summary) addCitation(el("summary"), item.text, item.passage);
  const fragment = document.createDocumentFragment();
  for (const item of activeDocument.passages) {
    const article = document.createElement("article");
    article.id = "passage-" + item.passage;
    article.tabIndex = -1;
    const heading = document.createElement("h3");
    heading.textContent = "Passage " + item.passage;
    article.append(heading, item.text);
    fragment.append(article);
  }
  el("passages").append(fragment);
  el("results").hidden = false;
  el("status").textContent = "Summary ready.";
}

el("source").addEventListener("input", () => { el("file").value = ""; invalidate(); });
el("analyze").addEventListener("click", summarize);
el("sample").addEventListener("click", () => {
  el("source").value = example;
  el("file").value = "";
  summarize();
});
el("clear").addEventListener("click", () => {
  el("source").value = "";
  el("file").value = "";
  invalidate();
  el("source").focus();
});
el("file").addEventListener("change", async () => {
  const file = el("file").files[0];
  if (!file) return;
  invalidate();
  const version = revision;
  try {
    if (!/\.(txt|md|markdown)$/i.test(file.name)) throw new Error("Choose a .txt or .md file.");
    if (file.size > DocReader.limit * 4) throw new Error("This file is too large. Paste a shorter excerpt.");
    const content = new TextDecoder("utf-8", { fatal: true }).decode(await file.arrayBuffer());
    if (version !== revision) return;
    if (content.length > DocReader.limit) throw new Error("Use up to 100,000 characters at a time.");
    el("source").value = content;
    summarize();
  } catch (error) {
    if (version !== revision) return;
    el("file").value = "";
    el("status").textContent = error instanceof TypeError ? "Could not read this file as UTF-8 text." : error.message;
  }
});
el("search").addEventListener("submit", event => {
  event.preventDefault();
  if (!activeDocument) return;
  const hits = DocReader.search(activeDocument, el("query").value);
  el("matches").replaceChildren();
  for (const hit of hits) {
    const preview = hit.text.length > 240 ? hit.text.slice(0, 240) + "…" : hit.text;
    addCitation(el("matches"), preview, hit.passage);
  }
  el("search-status").textContent = hits.length ? "Matching passages: " + hits.length : "No matching passage. Try a specific word used in the document.";
});
