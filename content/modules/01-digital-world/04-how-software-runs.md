---
title: How Software Runs
summary: From the code a person writes to the program on your screen, and where bugs sneak in.
added: 2026-12-18
---

Every app on your phone started as text written by a person. This lesson follows that text on its way to becoming a running program.

## From code to program

A **programmer** writes instructions in a language like Python or C. The computer cannot read those words directly. It only understands bits. So the code is turned into machine instructions in one of two ways.

| Way             | What happens                                           | Example languages  |
| --------------- | ------------------------------------------------------ | ------------------ |
| **Compiled**    | The whole program is translated once, ahead of time    | C, Rust, Go        |
| **Interpreted** | A helper program translates it line by line as it runs | Python, JavaScript |

Think of a book. A compiled program is a book already translated and printed. An interpreted program is a person translating out loud while you listen.

## Programs, processes and libraries

- A **program** is a file on disk. It does nothing by itself.
- A **process** is a program that is running right now, using memory and the CPU.
- A **library** is code written by someone else that your program borrows, so nobody has to write everything from scratch.

Most modern apps are built from hundreds of libraries. That is fast, but it also means you trust a lot of strangers' code.

## Why this matters for security

- **Bugs** are mistakes in code. Some bugs let an attacker do things the programmer never planned. These are **vulnerabilities**.
- **Updates** (patches) fix bugs. Old software keeps old bugs.
- A **supply chain** problem happens when a library you depend on is broken or tampered with. That is why teams track which libraries they use.

## Try it yourself

Open the task manager (Windows), Activity Monitor (Mac) or run `ps aux | head` (Linux). Each line is a process. Find three you recognise and one you do not. Search for the unknown one to see what it is.

## Remember

- Code must be turned into machine instructions before a computer can run it.
- A program is a file. A process is that program running.
- Bugs, old versions and borrowed libraries are common ways weaknesses enter software.
