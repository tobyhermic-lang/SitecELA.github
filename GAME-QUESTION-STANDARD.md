# SITEC game question standard — v1

Stage 1 foundation only. Existing game-books.js, syllabus and game engines are unchanged. Do not load draft questions in production.

## Record example (illustrative, not an approved bank entry)

```json
{"schemaVersion":1,"id":"FF3-U12-OPP-001","source":{"category":"book","series":"ff","book":3,"unit":12,"theme":"Personality","reference":"Family and Friends 3, Unit 12; example pending source review"},"targetWord":"generous","wordClass":"adjective","type":"antonym","prompt":"Opposite of generous?","answer":"mean","difficulty":"silver","rubric":{"vocabulary":1,"reasoning":1,"grammar":0,"distractors":2,"reading":0},"games":{"runner":{"minSeconds":3,"distractors":["cheerful","worried"]},"locksmith":{"minSeconds":10}},"reviewStatus":"draft"}
```

## Rules
- Source category: book, special, general. Book requires series ff/gs, book number, unit. Special requires skill. General requires CEFR A1/A2/B1, independent of question difficulty. Every source requires theme and reference.
- Five rubric criteria: vocabulary, reasoning, grammar, distractors, reading. Each 0 (simple), 1 (moderate), 2 (demanding). Sum 0–3 bronze, 4–6 silver, 7–10 gold.
- Runner: 2/3/4 choices respectively; starting timers 6/4/3 seconds. minSeconds is a provisional human estimate, not measured performance. Never use questions above current timer.
- Locksmith: single alphabetic answer, 2–24 characters, maximum 60 seconds. Actual wheel solvability must be checked by the game adapter.
- Only approved records may be selected. Human review must check source accuracy, semantic ambiguity, distractor quality, rubric and timing. Structural validation cannot prove these.
- Use SitecQuestionBank.validate(record), validateBank(records), classify(rubric), select(records, filters). Filter by category, difficulty, game, seconds and source scope. Book scope requires explicit unit array. excludeIds accepts previously presented IDs. No automatic cross-book or cross-difficulty fallback.
- If no eligible questions remain, the future game integration must explicitly handle that state; do not silently introduce unrelated questions.
- Stage 2 will inventory and classify existing sources, preserving provenance and identifying gaps. No fabricated textbook coverage.

## Revised tier policy
- Book Training (FF and GS): Bronze and Silver only; Gold is not a required textbook coverage target.
- General Vocabulary: Bronze A1, Silver A2, Gold B1. Both rubric and CEFR must match; provisional CEFR tags require review.
- Special Training: Gold is advanced independent vocabulary, not textbook grammar or spelling. Editorial review must confirm vocabulary complexity.
- Applies to shared schema for Runner and Locksmith; live game panels and legacy banks are not yet migrated. Do not offer unsupported combinations.
