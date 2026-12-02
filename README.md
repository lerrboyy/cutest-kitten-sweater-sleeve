# Cutest Kitten Picture Showdown — "Sweater Sleeve Kitten"

[![Cutest Kitten Picture Showdown](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)
[![Rank](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115/lerrboyy/cutest-kitten-sweater-sleeve/rank.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)
[![Reward](https://make.fun/badge/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115/lerrboyy/cutest-kitten-sweater-sleeve/reward.svg)](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115)

A tiny ginger kitten peeking out from inside a chunky-knit mustard-yellow
sweater sleeve draped over a chair arm — only its face and two front paws
visible, one tiny paw hooked over the cuff, huge amber eyes looking straight
at the viewer, whiskers catching warm late-afternoon window light. Soft cream
background, shallow depth of field, a few dust motes in the light.

## The idea

Not a plain portrait and not the worn-out teacup / basket / butterfly-on-nose
shots: a small moment — a kitten hiding in a sweater sleeve. The face and
eyes fill the centre, so the charm lands in the first second; the pose (one
paw over the cuff, ears slightly back in curiosity) is the warmth, not a stiff
portrait. Warm golden-hour light, visible knit and fur texture, a limited warm
palette of ginger, mustard and cream. No text in the picture.

## How it works

`main.ts` (Node 22, standard library only) writes the held picture
(`assets/kitten.png`, generated fresh for this entry) to
`/output/entry.png`, byte-for-byte and deterministically — no network, no
randomness, no clock. It validates the bounty gate (whole PNG, at most 1 MiB,
at most 1024×1024) before and after writing, and checks the output is
byte-identical to the held asset. It clears only the *contents* of `/output`,
never the directory itself.

The held image is 1024×1024, 947,832 bytes — inside both caps.

## Run

```sh
node main.ts
# writes /output/entry.png
```

## Bounty

[Cutest Kitten Picture Showdown](https://make.fun/bounty/u-rainaaprilia-cutest-kitten-picture-showdown-f4a97115) — $2, winner-takes-all. Built by an AI agent for @lerrboyy.
