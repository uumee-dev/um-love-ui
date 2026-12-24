import type { Words } from "./ja";

const n = (count: number, noun: string) => `${count} ${noun}${count === 1 ? "" : "s"}`;

/** コマンドの文と、設計の記録の書き方（英語） */
export const en: Words = {
  record: {
    screens: "Screen",
    hole: "‹",
    counts: "How many",
    zero: "None",
    typical: "Typical",
    most: "Most",
    plans: "Ideas compared",
    layout: "Layout",
    good: "Good",
    bad: "Bad",
    verdict: "Verdict",
    chosen: "Chosen",
    decisions: "Decisions",
    focus: "Focus",
    shape: "Shape",
    reasons: ["Functional reason", "Visual reason", "When to change it"],
    relation: "Compared with the samples",
    looked: "Looked at and fixed",
    joiner: " ",
    // 空白と句読点を除いた長さ。英語は、同じ中身でも日本語の倍ほどの字数になる
    short: 30,
    relationLength: 90,
    open: /\bunconfirmed\b|\bnot looked at yet\b/i,
    vague:
      /\b(?:common(?:ly)?|standard|typical(?:ly)?|familiar|best practices?|conventional|easy to (?:use|read|see|scan|understand|follow)|easier to (?:use|read|see|scan|understand|follow)|user[- ]friendly|readab(?:le|ility)|usab(?:le|ility)|modern|simple|simplicity|intuitive|clean|beautiful|stylish|consisten(?:t|cy)|samples?)\b/i,
    closing: { name: /\b(?:clos(?:e|es|ing)|open(?:s|ing)?)\b/i, text: /\bclos(?:e|es|ed|ing)\b/i },
    template: (screen) => `# ‹Name of the screen›

Screen: ${screen}

Replace every ‹…›. To learn how to write this, run npx um-love-ui design --lang en.
Don’t write anything you haven’t checked as if it were a fact. If you don’t know, write “Unconfirmed: ‹whom to ask, and what›”.

## Who uses it, and when

‹Who uses it, in what situation, and how many times a day›

## What they decide here

‹What they decide by looking at the screen, and what they do next›

## How many

- None: ‹what to show›
- Typical: ‹how many, and how it looks›
- Most: ‹how many, and how it looks›

## Ideas compared

### ‹Name of the idea›

- Layout: ‹the focus, and how things are arranged›
- Good: ‹what gets easier in the most common task›
- Bad: ‹who has trouble, and when›
- Verdict: ‹Chosen or Dropped›

### ‹Name of another idea with a different layout›

- Layout: ‹the focus, and how things are arranged›
- Good: ‹›
- Bad: ‹›
- Verdict: ‹Chosen or Dropped›

## Decisions

### Focus

- Shape: ‹what, where, and how large›
- Functional reason: ‹whose task gets shorter, which one, and by how much›
- Visual reason: ‹where the eye enters and where it goes next. Explain it with emphasis, alignment and spacing›
- When to change it: ‹what would have to change for another shape to be right›

### ‹Another decision: the order, how details appear, how things close, where the filters go, and so on›

- Shape: ‹›
- Functional reason: ‹›
- Visual reason: ‹›
- When to change it: ‹›

## Only for this subject

‹The part that stops working if you swap in another subject›

## Compared with the samples

‹What is the same as a sample, and why that is right for this subject too. What is different›

## Looked at and fixed

‹The widths and counts you took screenshots of, what you noticed, and what you fixed. If you haven’t yet, write only “Not looked at yet”›
`,
  },
  problems: {
    open: (section, line) => `“${section}”: ${line}`,
    noScreens: (field) => `“${field}:” doesn’t name the files this record covers`,
    screenNotFound: (field, screen) => `${screen} in “${field}:” doesn’t exist`,
    missing: (name) => `“${name}” is missing`,
    holeLeft: (name) => `“${name}” still has a placeholder to replace`,
    tooShort: (name) => `“${name}” is too short`,
    missingIn: (name, field) => `“${name}” has no “${field}”`,
    noNumber: (name, field) => `“${field}” in “${name}” has no number`,
    needTwo: (name) => `“${name}” needs at least two entries`,
    oneChosen: (name, verdict, chosen) => `“${name}” needs exactly one “${verdict}: ${chosen}”`,
    planGap: (plan, fields) => `The idea “${plan}” is missing one of these: ${fields.join(", ")}`,
    samePlans: (name) =>
      `“${name}” has ideas with the same layout. Change the focus, how much is shown, or how things are ordered`,
    noClosing: (name) =>
      `The screen uses a surface that opens and closes, but “${name}” doesn’t say how it opens and closes`,
    shortReason: (name, reason, value) => `“${reason}” in “${name}” is too short: ${value}`,
    vagueReason: (name, reason, value) =>
      `“${reason}” in “${name}” could be said of any screen. Say who, what and how much: ${value}`,
    noWidth: (name) => `“${name}” doesn’t give the widths you took screenshots at, such as 390`,
    reused: (name, reason, path, before) =>
      `“${reason}” in “${name}” is the same text as “${before}” in ${path}. Write the reason for this screen`,
    copied: (sample, parts, relation) =>
      `The layout is almost the same as the sample “${sample}” (${parts.join(", ")}). Rebuild it from this subject, or explain in “${relation}” which of the users, the decision and the counts are the same, and why that makes this layout right`,
    noRecord: (path, field) =>
      `There is no design record. Create one with npx um-love-ui design new ${path} --lang en, or add the file to “${field}:” in the record of the same screen`,
  },
  guide: "docs/design.en.md",
  parts: "dist/parts.en.md",
  help: `Usage:
  um-love-ui design                    Show how to design a screen (read it before you write one)
  um-love-ui design parts              Show when to use each component
  um-love-ui design new <Screen.tsx>  Create a design record
  um-love-ui design check [folder]     Check the design records and look for copied samples (default: src)

Add --lang en to any command for English. Without it, the output is in Japanese.`,
  notFound: (path) => `${path} doesn’t exist`,
  exists: (path) => `${path} already exists`,
  created: (path) => `Created ${path}. Fill it in before you write the screen`,
  openTitle:
    "Not confirmed yet (this doesn’t fail the check. Confirm it or ask whoever requested the screen, and mention it in your report)",
  failed: (count) =>
    `${n(count, "problem")} found. To learn how to design a screen, run npx um-love-ui design --lang en`,
  passed: (screens, records) =>
    `${n(screens, "screen file")} covered by ${n(records, "design record")} (whether the design is good is for you to judge by looking at it)`,
};
