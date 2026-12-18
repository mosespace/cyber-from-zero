---
title: Writing a Security Report
summary: A finding is only useful if the right person understands it and can fix it.
added: 2026-12-18
---

Finding a weakness is half the job. The other half is explaining it so it gets fixed. Professional testers spend a lot of their time writing.

## Know your readers

A report usually has two kinds of readers:

| Reader             | Needs                                            |
| ------------------ | ------------------------------------------------ |
| **Managers**       | What is the risk to the business, in plain words |
| **Technical team** | Exactly what happened and how to fix it          |

So the report starts with a short **summary**, then gives the **details**.

## A good finding has five parts

1. **Title:** short and clear, like "Login page allows unlimited password guesses".
2. **Severity:** how bad it is (low, medium, high, critical) and why. Scoring systems such as CVSS help with consistency.
3. **Evidence:** screenshots or logs that prove it. Never include real passwords or private data.
4. **Impact:** what an attacker could do with it.
5. **Fix:** clear, practical steps to solve it.

## Good habits

- Be factual and calm. Blame helps no one.
- Write the steps so a stranger can repeat them safely.
- Report only what is inside the agreed **scope**.
- Share reports only with the people who should have them.
- When you find a bug in someone else's software, use their **responsible disclosure** or bug bounty process. Do not post it publicly first.

## Try it yourself

Think of a small weakness you know, like a shared password on a sticky note. Write one finding using the five parts. Keep it under 120 words.

## Remember

- A finding needs a title, severity, evidence, impact and a fix.
- Write for both managers and technical readers.
- Stay in scope and use responsible disclosure.
