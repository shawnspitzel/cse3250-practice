# CSE 3250 Final Exam Practice Quiz

Practice for all three parts of the final: 96 multiple-choice questions (8 per module), 37 free-response questions (at least 3 per module) and 8 design-diagram scenarios. They're built from the Fall 2026 lecture slides, the HW1–HW8 instructions and the Final Exam Review deck.

## Run it

Double-click **start-quiz.bat**. It serves the folder at <http://localhost:8765> and opens your browser. Close the window to stop the server.

Or start it manually from this folder:

```
python -m http.server 8765 --bind 127.0.0.1     # or: node server.js 8765
```

Opening `index.html` directly (`file://`) also works.

## Features

- **Mock final**: one click builds 25 MC + 15 FR + 1 design from all modules, in exam mode, with a 95-minute countdown in the header. At 0:00 the exam is submitted automatically.
- **Question counts**: set the multiple-choice count (slider, number, or preset), the free-response count and the design count separately. Each count's maximum is what the selected modules offer.
- **Even distribution**: MC and FR are each spread evenly across the selected modules (⌊N/k⌋ each, remainder to random modules). A design scenario is eligible if any of its modules is selected; scenarios you haven't seen recently are picked first.
- **Exam order**: MC first, then FR, then design, like the paper exam. Questions are shuffled within each section, and MC answer choices optionally too.
- **Timer**: tick "Timed" and enter minutes for any exam.
- **Practice mode** gives instant feedback. **Exam mode** grades at the end.
- **Module filter**: drill only your weak modules.

### Free response

Type your answer in the text box. In practice mode, "Reveal model answer" unlocks once you've typed something. It shows the model answer and a rubric checklist. In exam mode the model answer appears on the results page.

### Design diagram

Sketch your design on paper or in draw.io: label every box and line, and use plain rectangles for AWS services. The text box for listing components and connections is optional. "Reveal reference design" draws a reference architecture with notes on why each part is there, a rubric and common pitfalls. The reference is one good answer, not the only one.

### Self-grading

For FR and design, tick each rubric point your answer actually covered. The item's score is ticked / total, so partial credit counts. Ticking any box, or clicking "Done grading", marks the item graded. The results page updates live as you tick and shows "N responses still need self-grading" until all are done. Blank FR answers score 0 automatically.

### Results and history

- **Score**: every question is worth 1 point. Results show the overall score, a by-type table (MC / FR / Design) and a by-module table. FR counts toward its module; design items get their own "Design" row.
- **Retake missed questions** includes wrong MC answers and FR/design items that scored under 60% or were not graded.
- **Recent attempts** shows per-type scores (older MC-only attempts show only MC).

### Saved in your browser

All of this is kept in localStorage under keys starting with `cse3250.`:

- your typed FR/design text (`cse3250.draft.*`)
- your exam progress, including the timer

If the page is refreshed mid-exam, the exam resumes where you left off. Drafts are cleared when an exam finishes or you leave it.

## Editing questions

**`questions.json` is the source of truth.** After editing it, regenerate `questions.js` (the file the app loads) and validate:

```
node tools/sync-json.js
node tools/validate.js
```

`validate.js` checks:

- unique ids and valid types
- MC answer indices, and that `multi` matches the number of answers
- FR model answers and 3–5 point rubrics
- that design diagram edges point to existing nodes and are labeled
- at least 3 FR per module and at least 8 design scenarios
- that `questions.json` and `questions.js` match

Question types (a missing `type` means `"mc"`):

- `"mc"`: `module`, `q`, `opts`, `ans` (indices), `multi`, `exp`, `src`
- `"fr"`: `module`, `q`, `model`, `rubric` (3–5 points), `src`
- `"design"`: `modules`, `title`, `q`, `requirements`, `reference` `{nodes: [{id, label, col, row}], edges: [{from, to, label}], notes}`, `rubric`, `pitfalls`, `src`. Use `\n` in labels for line breaks. Nodes sit on a `col`/`row` grid and edges are drawn as straight arrows, so keep connected nodes in adjacent cells.

## Files

- `index.html`: the app
- `questions.json`: the question bank (source of truth)
- `questions.js`: generated copy of the bank that the app loads
- `tools/sync-json.js`, `tools/validate.js`: data tooling
- `server.js`: Node fallback server
