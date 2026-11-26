# ATM Digital Bank — replacement build

An independent, OPay-inspired **educational banking simulation** for a Computer Programming II assignment. It is not OPay and is not affiliated with OPay or any bank.

## Replace your GitHub files
In your `atm-digital-bank` repository, replace these files with the matching files from this package:
- `index.html`
- `styles.css`
- `app.js`

You may also upload/replace `README.md`. Do not upload this project inside an extra nested folder; the three application files must be in the repository root beside each other.

## GitHub commit details
**Commit title:** `Replace ATM Digital Bank demo`

**Extended description:** `Replace the initial prototype with a responsive ATM Digital Bank educational simulation. Fix account registration form switching and add demo wallet funding, internal transfers, airtime/data simulations, bill payment simulations, savings goals, virtual card preview, transaction history with CSV export, support tickets, profile/PIN settings, and local demo administration.`

## Features
Registration/login, demo wallet, simulated top-up, internal transfer between accounts in the same browser, mobile top-up simulation, bill payment simulation, savings goals, virtual card preview, transaction list/CSV export, support ticket form, profile and demo PIN change, local demo admin statistics and freeze/unfreeze controls.

## Important limitations
This front-end version stores all accounts and transactions in browser `localStorage`. It does not sync between different phones or browsers. Passwords and PINs are not protected like a production banking system. The admin view is local-only and is not secure. Do not use real passwords, PINs, account numbers or customer data.

No actual bank transfer, cash withdrawal, airtime, data, bill payment, card transaction, email verification, or password reset occurs. To build a genuine multi-user classroom system, add Firebase Authentication, Firestore and trusted server-side Cloud Functions; enforce roles using Firebase custom claims and Firestore rules. Never let browser code directly set wallet balances.
