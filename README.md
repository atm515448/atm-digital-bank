# ATM Digital Bank — Educational Demo

A mobile-friendly, OPay-inspired **fictional wallet simulation** for a Computer Programming II assignment. It is not OPay, is not affiliated with OPay, and does not connect to banks, card networks, telecom providers or billers.

## Run locally
1. Download and unzip this project.
2. Open `index.html` in a modern browser.
3. Register two demo accounts in separate browser profiles/devices to test transfers. **This starter stores data in that browser's localStorage**, so accounts do not automatically sync across devices.

## Publish on GitHub Pages
1. Create a new GitHub repository, e.g. `atm-digital-bank-demo`.
2. Upload `index.html`, `styles.css`, `app.js`, `firestore.rules`, and this README to the repository root.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, select `main` and `/ (root)`, then Save.
5. Wait for GitHub Pages to publish the site.

## Included demo features
- Sign up and log in (local prototype only)
- Demo wallet ID and balance
- Simulated wallet funding
- Transfers between users stored in the same browser database
- Simulated airtime/data and bill payments
- Savings goals, virtual-card illustration, transaction history/CSV export
- Support request form
- Basic local administrator view is intentionally not enabled as a secure production admin system

## Important security limitations
This is a **front-end classroom prototype**, not a real financial application.
- Passwords and PINs are stored in browser localStorage in this starter. Do not use real passwords or real PINs.
- Anyone with browser developer tools can modify local data. The local admin view is not secure.
- Do not use OPay logos, trademarks, exact screens, real account numbers, card details or banking credentials.
- All transactions are simulated. No actual airtime, data, bill payment, transfer, deposit or withdrawal occurs.

## Firebase upgrade (next development stage)
To make accounts sync between devices:
1. Create a Firebase project.
2. Enable Firebase Authentication (Email/Password) and Cloud Firestore.
3. Add Firebase Web SDK modules and your project's web configuration.
4. Move all balance-changing operations into trusted Cloud Functions or another server-side backend. Never allow a browser client to directly set wallet balances.
5. Use Firebase Authentication custom claims for admin roles. Grant `admin: true` only from a trusted Admin SDK environment, never from client-side JavaScript.
6. Deploy and test the Firestore rules in `firestore.rules`.

A secure multi-user wallet requires server-side transaction validation, atomic ledger entries, rate limits, audit logs, and appropriate legal/compliance review. GitHub Pages alone is static hosting and cannot securely run privileged admin or payment logic.
