# Plan: visitor profiles with consent (not built yet)

Status: waiting for the owner's approval. Nothing below exists in the code.

## Goal

See how one person moves through the site over several visits: how they found Juris, what they read, when they came back, what made them send a case. Today the Estadísticas only show totals for everyone.

## Rules it must keep

- **Only with consent.** Nothing is linked to a person until they say yes. A "no" changes nothing about the service, and the anonymous totals keep counting everyone as today.
- **Ours only.** Everything stays on our own server. No outside analytics, pixels or scripts (the promise in `/privacidad#terceros`).
- **No fingerprinting.** One random ID in a first-party cookie. No IP address is stored, and no ID is built from the device.
- **Not the private areas.** Inside the Oficina Digital a profile shows only "Oficina Digital", never which case or document. Lawyers are never tracked.

## What the visitor sees

- A small banner at the bottom on the first visit, with one sentence and two buttons of the same size: **Aceptar** and **No, gracias**. It does not cover the page or block it.
- A footer link, **Preferencias de privacidad**, to change the answer at any time.
- In Mi cuenta: **Borrar mi historial de visitas**.

## What is recorded after "Aceptar"

- One random ID in the first-party cookie `jv` (6 months).
- For each visit: the day and time, the source and campaign, the device, the language, and the pages in order with time in view and how far down each was read.
- Also: site searches (with the same filter as today: no numbers or emails), the Leo chat started, and the goals reached (form, case, consultation, WhatsApp…).

## What the lawyers see in the Despacho

- **On a client's page, "Cómo llegó":** the first visit, how many visits there were before the account, the pages read before sending the case, and the days from the first visit to the case. A profile is linked to an account only when that person signs up or signs in.
- **In Estadísticas → Comportamiento:**
  - returning visitors (week 1, 2, 4…)
  - the days and number of visits from first visit to case
  - the pages that people who sent a case read, compared with people who left
- **A list of recent profiles** ("Visitante 4821", no name until there is an account), with each visit's timeline.

## How long it is kept

- Profiles with no account are deleted 90 days after the last visit.
- For clients, only the summary on the account is kept. The detailed visits follow the same 90 days.

## Work

1. A `visitor_profiles` / `visitor_events` table, the cookie, the banner (CSP-safe, works at 280px), and the preferences page.
2. Recording on the server (pages, beacon, goals) only when the cookie is present, and linking on sign-up and sign-in.
3. The Despacho views, the deletion job, and the delete-my-history button.
4. Privacy policy rewrite (es/en/de), tests, and CLAUDE.md.

## Before it goes live

- Lawyer review of the banner text and the policy under Ley 172-13 (consent, purpose, the rights of access and deletion).
- Expect fewer people in these views than in the totals: only those who accept.
