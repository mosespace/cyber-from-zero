---
title: Users, Accounts and Processes
summary: Why you should not live as an administrator, and how to see what your system is doing.
added: 2026-12-18
---

Every action on a computer happens as some user. The power of that user decides how much damage a mistake or an attack can do.

## Account types

| Account                                              | Power                             | Use it for              |
| ---------------------------------------------------- | --------------------------------- | ----------------------- |
| **Standard user**                                    | Can use apps and change own files | Daily work              |
| **Administrator** (Windows, Mac) or **root** (Linux) | Can change anything               | Installing and fixing   |
| **Service account**                                  | Used by a program, not a person   | Running background jobs |

The **principle of least privilege** says: give each account only the power it needs. If malware runs as a standard user, it usually cannot change the whole system.

## Processes

A **process** is a running program. Each one belongs to a user and has an ID number (PID). A **service** (or **daemon** on Linux) is a process that runs in the background, like the one that keeps your clock correct.

| Task           | Windows      | Mac / Linux       |
| -------------- | ------------ | ----------------- |
| See processes  | Task Manager | `top` or `ps aux` |
| Stop a process | End task     | `kill PID`        |

## Why this matters for security

- Working as admin all day means a single bad click has full power.
- Unknown processes, or ones using lots of CPU for no reason, can be a sign of malware.
- Old accounts that nobody uses are easy for attackers to take over, so remove them.

## Try it yourself

Check which kind of account you use every day. If it is an administrator, create a standard account for daily use and keep the admin one for installs.

## Remember

- Use a standard account every day. Use admin power only when needed.
- Least privilege limits the damage of mistakes and attacks.
- Know how to look at running processes, so strange ones stand out.
