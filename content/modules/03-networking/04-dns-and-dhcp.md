---
title: DNS and DHCP
summary: How names turn into addresses, and how your device gets its address in the first place.
added: 2026-12-18
---

Two quiet helpers work every time you go online. One finds the address for a website name. The other gives your device its own address.

## DNS: the phone book

You type `example.com`. Computers need an IP address, not a name. The **Domain Name System (DNS)** looks the name up and answers with the address.

1. Your device asks a **DNS resolver**, often run by your internet provider or a public service.
2. If the resolver does not know, it asks other DNS servers step by step.
3. It sends the IP address back, and your browser connects.

Answers are **cached** (remembered) for a while so the next lookup is fast.

## DHCP: handing out addresses

When you join Wi-Fi, your device has no address yet. The **Dynamic Host Configuration Protocol (DHCP)** server, usually your router, **leases** one to you. It also tells your device which router and DNS resolver to use.

| Helper | Question it answers                 |
| ------ | ----------------------------------- |
| DHCP   | "What is my address?"               |
| DNS    | "What is the address of that name?" |

## Why this matters for security

- **DNS spoofing** gives a wrong answer so you land on a fake site. Using HTTPS helps, because the fake site cannot easily prove it is the real one.
- **Rogue DHCP** means a fake device on a network hands out bad settings. Unknown devices on a network are worth noticing.
- Security teams watch DNS logs, because infected computers often look up strange names.

## Try it yourself

Run `nslookup example.com` (Windows, Mac or Linux). Find the IP address in the answer. Run it again for a site you use daily and compare.

## Remember

- DNS turns names into IP addresses. DHCP gives your device its address.
- Both are trusted by default, so attackers like to tamper with them.
- HTTPS and watching your network help protect you.
