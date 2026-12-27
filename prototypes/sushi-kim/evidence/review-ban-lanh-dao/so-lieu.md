<!-- PROTOTYPE - NOT FOR PRODUCTION -->
# Sushi Kim iteration 24: headless logic runs, 2026-12-27

The real game code, stepped at 60 Hz with nothing drawn. 14 in-game days per run, 2 seeds per style.
This is a simulation, not a person playing: it measures rules and numbers, never fun.
Every night all coins go to the cheapest thing on sale. The belt gets 90 s in the morning and 45 s at night.
The harness collected every market item with one call each, so market play itself was not tested.

| Style | What it does |
|---|---|
| smart | knows every taste, always the best dish, fresh fish, fixes trouble, plays the izakaya |
| auto | finds everything at the market, then the in-game AUTO switch (from day 2) |
| lazy | finds NOTHING at the market, AUTO on: close to no play at all |
| random | random dish from the tray, a third of the fish fresh, fixes trouble |
| neglect | as random, but never fixes trouble |

## Satisfaction (0-100) and praised guests, by day (seed 1)

| Day | smart | auto | lazy | random |
|---|---|---|---|---|
| 1 | 96, 2/3 | 70, 0/3 | 59, 0/3 | 58, 0/3 |
| 2 | 100, 6/6 | 76, 3/6 | 67, 2/6 | 45, 0/6 |
| 3 | 100, 6/6 | 98, 6/6 | 79, 4/6 | 31, 0/6 |
| 4 | 100, 6/6 | 96, 5/6 | 88, 4/6 | 68, 2/6 |
| 5 | 100, 7/7 | 92, 6/7 | 71, 2/6 | 66, 1/6 |
| 6 | 100, 7/7 | 100, 7/7 | 89, 5/7 | 68, 2/7 |
| 7 | 100, 8/8 | 99, 7/7 | 98, 6/7 | 66, 1/7 |
| 10 | 100, 8/8 | 100, 8/8 | 100, 8/8 | 87, 4/8 |
| 14 | 100, 11/11 | 100, 10/10 | 100, 9/9 | 91, 4/9 |

## The critic's star (the game's goal) is won on day (seed 1 / seed 2)

smart 5 / 5, auto 6 / 5, lazy 6 / 6, random 6 / 8, neglect 10 / 7.

## Coins earned per day (seed 1)

| Day | smart | auto | lazy | random |
|---|---|---|---|---|
| 1 | 290 | 221 | 198 | 213 |
| 5 | 2442 | 1787 | 1442 | 1337 |
| 10 | 2826 | 2952 | 2716 | 2433 |
| 14 | 7275 | 4670 | 3286 | 2573 |

- smart passes auto late mostly through the izakaya (1068-1499 a night; AUTO cannot play it) and kaiseki.
- Kaiseki pays 200-480 a night at level 1, about 1000 at level 2-3.

## Evening shape (smart, seed 1)

- Length 63 s on day 1, then 92-115 s.
- Share of the evening with no guest waiting for an order and no trouble on the floor, so nothing to decide: 83% on day 1, 71% on day 2, about 50-60% from day 5.
- Waiters have no task 17-22% of the time on days 2-4, about 35-55% later. Chefs idle 31-46% on days 2-7, over 60% from day 8 with three chefs.
- Average wait from order to plate: 5.5 s with one chef, 3.3 s with three.

## Things to buy

Things still on sale after the nightly shopping (smart): about 29 through day 7, 21 on day 10, 5 on day 13, 1 on day 14 (belt counted to level 15). The game runs out of things to buy around day 14.

## Checks

- No exception, no satisfaction outside 0-100, no negative stock, no broken coin total in 10 runs.
- One evening did not end within 20 minutes (neglect, day 12): a fire nobody puts out holds the dish on that chef's stove for ever. Tapping the fire ended the evening 24 s later. Not a dead end, but the fire never goes out by itself.

## Limits

- Dish choice in smart and auto is instant and never mis-taps. A real person will be slower.
- Two seeds per style: read trends, not single days.
