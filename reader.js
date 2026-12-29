"use strict";

const DocReader = (() => {
  const limit = 100_000;
  const stop = new Set(("a an and are as at be been but by can did do does for from " +
    "had has have how i in into is it its me my of on or our so than that the their them " +
    "there these they this those to was we were what when where which who why will with would you your").split(" "));
  const segmenter = new Intl.Segmenter("en", { granularity: "sentence" });

  function terms(text) {
    return new Set((text.toLowerCase().match(/[\p{L}\p{N}]+/gu) || []).filter(word => !stop.has(word)));
  }

  function analyze(input) {
    if (input.length > limit) throw new Error("Use up to 100,000 characters at a time.");
    const blocks = input.trim().replace(/\r\n?/g, "\n").split(/\n[ \t]*\n+/).filter(block => block.trim());
    if (!blocks.length) throw new Error("Enter some document text first.");
    const sentences = [];
    const frequency = new Map();
    const passages = blocks.map((block, index) => {
      const text = block.trim();
      for (const { segment } of segmenter.segment(text)) {
        const quote = segment.trim();
        if (!quote) continue;
        const words = terms(quote);
        for (const word of words) frequency.set(word, (frequency.get(word) || 0) + 1);
        sentences.push({ text: quote, words, passage: index + 1, order: sentences.length });
      }
      return { text, words: terms(text), passage: index + 1 };
    });
    // Recurring terms connect a sentence to the rest of the document.
    for (const sentence of sentences) {
      let score = 0;
      for (const word of sentence.words) score += Math.log(frequency.get(word));
      sentence.score = score / Math.sqrt(Math.max(1, sentence.words.size));
    }
    const seen = new Set();
    const summary = [];
    for (const sentence of sentences.sort((a, b) => b.score - a.score || a.order - b.order)) {
      const key = sentence.text.toLowerCase().replace(/\s+/g, " ");
      if (!seen.has(key)) { summary.push(sentence); seen.add(key); }
      if (summary.length === 3) break;
    }
    return { passages, summary: summary.sort((a, b) => a.order - b.order) };
  }

  function search(document, query) {
    const words = terms(query);
    if (!words.size) return [];
    return document.passages.map(passage => {
      let score = 0;
      for (const word of words) if (passage.words.has(word)) score++;
      return { ...passage, score };
    }).filter(hit => hit.score > 0)
      .sort((a, b) => b.score - a.score || a.passage - b.passage).slice(0, 5);
  }

  return { analyze, search, limit };
})();
