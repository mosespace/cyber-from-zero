---
title: Logins and Sessions
summary: How a website remembers who you are, and what can go wrong.
added: 2026-12-18
---

Websites forget you between every request. So after you log in, the site gives your browser a small token to show on each visit. This lesson explains how that works and why it matters.

## Authentication, then a session

- **Authentication** proves who you are: a password, a code, a fingerprint.
- **Authorisation** decides what you may do once you are in.
- A **session** is the period after login. The server sends a **session ID**, often stored in a **cookie**. The browser sends it back each time.

Think of a wristband at a festival. You show your ticket once, then the wristband gets you through the gates.

## What can go wrong

| Problem                 | What happens                                       | Defence                            |
| ----------------------- | -------------------------------------------------- | ---------------------------------- |
| Weak passwords          | Attackers guess them                               | Length rules, MFA                  |
| **Credential stuffing** | Passwords leaked from one site are tried on others | Unique passwords, MFA, rate limits |
| **Session hijacking**   | Someone steals your session ID and acts as you     | HTTPS, safe cookie flags           |
| Never expiring sessions | A lost laptop stays logged in                      | Timeouts, log out button           |

## Safer cookies

Developers can mark a cookie with flags:

- `Secure`: only sent over HTTPS.
- `HttpOnly`: scripts on the page cannot read it, which limits the damage of XSS.
- `SameSite`: not sent from other sites, which helps against forged requests.

## Try it yourself

Open your browser's developer tools (F12), then the Application or Storage tab, then Cookies. Pick a site you use. Do you see `Secure` and `HttpOnly` ticked on the session cookie?

## Remember

- A session ID is like a wristband. Whoever holds it is treated as you.
- Unique passwords and MFA beat credential stuffing.
- Secure, HttpOnly and SameSite cookies make hijacking harder.
