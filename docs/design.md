# DryRun design

## Problem

It's 2 am and Raj, an engineer, is on call for a food delivery app. The database becomes slow. Login and orders depend on it, so they start failing too. At 2:05 am the payment company also goes down, and that's a different problem.

If Raj gets a call for every alert, he could get hundreds of calls in one night. He can't focus on the fix, and after enough nights like this he'll start ignoring calls, even the important ones.

If everything from the past 10 minutes is bundled into a single call, the phone rings once, about the database. Raj fixes the database and goes back to sleep. Nobody told him about the payment company, so users still can't pay.

## Solution

DryRun helps the team test their call rules on a past bad night before they switch them on. It shows how many calls each set of rules would make, and which real problems nobody would hear about.

## The four parts

- React: the screens where the user picks a night and two sets of rules
- Express: receives requests, fetches data and returns results
- MongoDB: stores the recorded nights, rules and results
- Engine: works out who gets called and which problems are hidden

## What happens when someone clicks Replay

1. React sends the chosen night and two policies to Express.
2. Express fetches them from MongoDB.
3. Express runs the engine twice, once for each policy.
4. Express saves the results and sends them back to React.
5. React shows both results side by side.

## The engine

- Goes in: a list of alerts and one policy
- Comes out: the calls made, the groups and the hidden problems
- Why it does not use the database: it's easier to test. I can give it a few alerts and check the answer, without starting MongoDB or needing the internet.

## Not included

- User login and real phone calls
- Why: I have limited time, and the main thing to show is the comparison between two sets of rules. A reviewer can also try it without signing up.
