# Lenny's growth tactics

A single page that answers one question: what did each company on Lenny's Podcast actually do to grow?

**Live: https://mayurmarketing.github.io/lenny-growth-tactics/**

74 tactics from 65 episodes, across 62 companies. Every entry carries the company, the person who said it and their role, the move in one line, the number the episode gave, and a link to the episode. Filter by company, stage or tactic type, or search across all of it.

## What is in here

| | |
| --- | --- |
| `data.json` | The whole dataset. One object per tactic. Add an entry here and it shows up on the page. |
| `index.html` | The page. No framework, no build step. |
| `app.css` | Styling, dark and phone-first. |
| `app.js` | Loads `data.json`, filters it, renders it. |
| `episode-superhuman.html` | The first full episode page. Entries carry an optional `page` field that links a card to its episode page. |

## The schema

```json
{
  "company": "Duolingo",
  "person": "Jackson Shuttleworth",
  "role": "group PM, streaks",
  "stage": "0-1",
  "stage_label": "0 to 1",
  "type": "activation",
  "tactic": "Rewrite the button: \"Continue\" became \"Commit to my goal\".",
  "result": "A \"massive win\" from one copy change, found inside 600+ streak experiments.",
  "source_url": "https://www.youtube.com/watch?v=_CCwoQZH5hI",
  "episode": "Behind the product: Duolingo streaks",
  "date": "2024-12-15"
}
```

`stage` is one of `0-1`, `1-10`, `10-100`. `type` is one of `acquisition`, `activation`, `retention`, `referral`, `pricing`, `positioning`, `community`, `content`, `paid`, `product-led`.

## The rules

- No number appears unless the guest said it in the episode. If there was no number, the field is empty rather than estimated.
- No tactic is attributed to a company the guest was not talking about, in their own words.
- Stage is a judgement call, made from the size of the company at the time of the story, not its size today.
- Only moves a reader could act on. "Focus on SEO" does not qualify. "Build a landing page for every pairing of tools that can connect, because nobody searches for Zapier by name" does.

## Coverage

This is a first pass over the growth-dense part of the feed, built from the public [transcript archive](https://github.com/ChatPRD/lennys-podcast-transcripts). The rest of the episodes get added in batches, and `data.json` is the only file that changes.

Corrections welcome. If a number is wrong, open an issue with the episode and the timestamp and it gets fixed or cut.
