# SalarySense
A pay-cycle planner for Rack It Up, Open Innovation.

## Run
Keep index.html, style.css and script.js together. Open index.html in a modern browser or serve the folder as a static website. No dependencies or build needed.

## Quick demo
1. Select Try demo. In Try a purchase enter 5000 and check affordability. Funding this from the sample phone goal delays it by 10 days at 500 rupees a day.
2. Choose Start saving to create a goal. Pick a deadline or a savings rate, then log contributions under My goals. Creating a goal leaves cash untouched. Prior savings represent funds outside this budget. Add savings reduces remaining cash and counts toward the monthly target. Savings history allows reversals. Deleting a goal preserves recorded transfers. Legacy progress remains prior savings.
3. Exit demo, create a profile with your username, email and a unique password of at least 10 characters. Set your last and next payday, salary and monthly savings target. Add Rent, Electricity or another recurring payment with its first due date. Use Mark paid instead of entering it twice. Undo paid restores the reservation.
4. Use date pickers to log expenses and plan monthly payments. Select All dates for older transactions. Delete asks for confirmation.

## Calculations
Remaining balance = current cycle income minus paid expenses, investments and logged goal contributions. Safe to spend = remaining balance minus unpaid commitments and the portion of the monthly savings target still unfunded. Contributions cannot exceed remaining cash after unpaid commitments or the goal gap.

A shared daily limit defaults to the largest active goal rate. Change limit sets it explicitly. Goals receive their requested daily amount in order, subject to remaining capacity. Prioritise moves a goal to the front. Money freed after completion is available to the next goal. This forecast assumes a sustained pace, independent of future income. The cycle warning compares the shared limit through payday, capped at total outstanding goals, with current capacity.
 Daily limit divides that amount by days until payday. The trend uses actual unplanned expenses divided by elapsed days. This estimate includes one-off unplanned purchases.
Goals use a constant savings pace, 30-day monthly and 365-day annual equivalents with no investment returns. Goal delay compares rounded days remaining before and after a hypothetical withdrawal. The simulator never edits a goal.

## Limits
Intended for monthly pay cycles. Confirm salary each cycle. Monthly bills use the last day in shorter months. Reminders appear in the app only. Local storage is per browser profile and origin. Clearing site data erases entries. No bank connection, cloud backup, device sync or automatic transfers. Use demo data on shared devices.

## Local profiles
Use HTTPS or localhost for Web Crypto. For local testing run python3 -m http.server 8000 from the extracted folder and open http://localhost:8000. The public demo needs no registration. Log out when finished.

An email address identifies a local profile. It is not verified. Profile data including the display name is encrypted with AES-GCM and a password-derived key using PBKDF2-SHA256. There is no password recovery. Profiles are local to this browser and website address. They are not server accounts. Earlier unencrypted ss2mine records remain untouched and are not imported. Demo data remains unencrypted. Use sample data for demonstrations.

## Semifinal update
Upload all five files including sw.js to the root of the main branch. Visit the HTTPS site online and hover over Online to check offline readiness before disconnecting. Reopen the same address in the same browser. For later releases change the cache version in sw.js when updating assets.
Select Monthly analysis for calendar comparisons, category changes and CSV export. Current month comparisons use the same cutoff day where available. For older demo sessions, resetting the demo replaces demo edits with sample history. Personal profiles remain separate.
Explore EMI estimates fixed monthly instalments at the entered annual rate divided by twelve, excluding fees. The save-first date assumes uninterrupted daily contributions from tomorrow.

## Borrow & lend
Select Add record and enter the name, amount and date. Expand a person's record to log full or partial repayment. Loan movements affect current-cycle cash on their transaction date. Open debts remain visible across cycles. Repayments due before payday reduce safe spending. An undated debt is tracked without a spending reservation. No payments are sent.
Reports use calendar months. Purchase checks show the gap against available spending separately from existing commitments. Goal impact appears only for goals that could cover the purchase.

## Balance checks
Bills use remaining cash. New outflows cannot create or worsen a pay-cycle deficit. Add missing income or borrowing before recording an expense. Correct old entries or reset the demo to clear an old demo deficit. The forecast stays visible even at zero. Its negative amounts represent projected shortfalls after commitments.
