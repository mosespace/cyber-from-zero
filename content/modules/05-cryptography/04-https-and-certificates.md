---
title: HTTPS and Certificates
summary: How your browser makes a private connection and checks that a website is who it claims to be.
added: 2026-12-18
---

The little padlock in your browser stands for **HTTPS**. It does two jobs: it keeps the conversation private, and it proves which website you are talking to.

## Two kinds of encryption, working together

- **Asymmetric encryption** uses a pair of keys. It is slow, but two strangers can use it to agree on a secret.
- **Symmetric encryption** uses one shared key. It is fast, so it protects the actual page data.

The browser and the website use the first to agree on a key, then the second for everything else. This start-up conversation is called the **TLS handshake**. TLS (Transport Layer Security) is the technology behind HTTPS.

## Certificates

Encryption alone is not enough. You could be talking privately with the wrong site. A **certificate** is a digital ID card for a website.

1. The website shows its certificate.
2. A **certificate authority (CA)**, a company your browser trusts, has signed it.
3. Your browser checks the signature, the site name and the expiry date.

If something is wrong, you see a warning page. Do not click through it on sites that matter.

## Why this matters for security

- HTTPS stops people on the same Wi-Fi from reading or changing your traffic.
- A padlock does **not** mean a site is safe. Criminals can get certificates too. It only means the connection is private and the name matches.
- Expired certificates cause real outages, so teams track expiry dates.

## Try it yourself

Click the padlock beside the address of a site you use. Find who issued the certificate and when it expires.

## Remember

- HTTPS = private connection plus proof of the site's name.
- Certificates are signed by authorities your browser trusts.
- A padlock means a private connection, not a trustworthy website.
