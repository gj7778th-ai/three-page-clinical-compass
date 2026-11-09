# Presentations only – conditions on hold

## What happens
1. The presentation writer keeps working through the 860 missing presentations, one by one, in list order.
2. Condition sheets are paused: no condition writing starts after the presentations finish. It starts again only when you ask.
3. Any presentation that fails its format check after three tries is collected and rewritten at the end.
4. A few new sheets in each chapter are opened in the app to make sure all 5 pages show correctly.

## Technical details
- No condition writer is started; roadmap.md marks conditions "on hold – user request".
- The current writer (/tmp/w/write3.py) continues; failed items are retried in a final pass.
