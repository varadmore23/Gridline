# Driver comparison metrics

The [registry](../lib/metrics/index.ts) defines six derived measures at version 1.0.0. Each uses one driver’s sampled lap. Compare equivalent sessions, tyres, traffic and track conditions. Lower or higher values do not establish a better driver. The thresholds define these comparisons and have no official status.

## Throttle recovery

After a recorded brake-on sample, start the clock at the first brake-off sample. Stop at the first throttle reading of at least 95% sustained across observations spanning at least 0.2 seconds. Ignore the confirmation interval in the duration. A brake reapplication or lap end cancels an unconfirmed event. Return the median duration in seconds across at least two complete events. This measures sampled pedal transitions and cornering time together.

## Coast distance

Sum distance increments in metres where the starting sample has no brake and at most 2% throttle. Include low-speed intervals. At least two samples must span positive distance. This describes the recorded pedal combination, with no claim about energy recovery or fuel saving.

## High-speed lift

Divide the distance with brake off and throttle below 95% at speeds of at least 250 km/h by all distance at that speed threshold, including braking. Multiply by 100. Require 100 m of qualifying distance. Brief shifts, traffic and braking approaches can all affect the result. A coast can also count as a high-speed lift.

## Sampling limits

Use lap-relative seconds, metres, km/h, throttle percent and binary brakes. Values over 100% throttle count as full throttle. Each distance interval uses its first sample's observed state, with no interpolation. Duplicate distances add zero metres. Reject reversed distance, missing required channels, non-increasing time and gaps over one second. Invalid speed only disables the high-speed measure. Missing results are unavailable. The caller must provide one validated lap because the algorithm cannot detect a truncated lap from channels alone.

The precision shown is for display. Event boundaries depend on the retained sampling cadence. Selection and downsampling can move thresholds and omit short events. Compare traces prepared with the same pipeline.

Run `npm test -- tests/metrics.test.ts` for independently checkable fixtures.

## Full throttle and braking

Full throttle covers intervals starting with at least 98% throttle and the brake off. Sum their metres as a percentage of sampled distance and report the longest consecutive run in seconds. Braking distance sums metres starting with brake on, including any pedal overlap. Sampling can hide brief interruptions. Binary brake data gives no pressure information.
