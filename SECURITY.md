# Security policy

## Reporting a vulnerability

Please **do not** open a public issue for security problems.

Email **vextoapp@gmail.com** with:

- a description of the issue and its impact,
- steps to reproduce,
- any proof-of-concept (no real user data, please).

We aim to reply within 3 working days and will keep you updated until it's fixed.

## Scope

- The live app at https://roam.vexto.app
- The code in this repository

Out of scope: denial-of-service, social engineering, and issues in third-party services.

## Design notes

- No user accounts; access to a trip requires its code, which sets a signed per-device cookie.
- All database access goes through server functions; tables have row-level security with no public policies.
- Personal AI keys are stored only on the user's device and sent per request; they are never saved on the server.
