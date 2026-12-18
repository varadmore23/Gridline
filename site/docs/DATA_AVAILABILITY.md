# Feature availability at the audited revision

Supported means observed inputs exist. Partial means coverage or meaning limits the output. Estimated requires a documented model. Unsupported means no adequate evidence in this source.

| Feature | Status | Evidence and limits |
|---|---|---|
| Weekend and session explorer | Supported | Session folders and session_info across 115 sessions |
| Drivers, constructors and teammate comparisons | Partial | drivers and team per session. Check participation and substitutions |
| Practice and qualifying | Partial | time, s1–s3, del and iacc. Las Vegas FP1 lacks times. Grid penalties require separate confirmation |
| Circuit and corner explorer | Partial | corners and XY support overlays. Physical scale unresolved |
| Telemetry traces and lap comparison | Supported | tel time, distance, speed, gear, rpm, throttle and binary brake |
| Race pace and stint comparison | Partial | time, compound, life, stint, status and pit markers. Filter comparable laps |
| Tyre degradation and strategy simulation | Estimated | Stint trends confounded by fuel, traffic and weather |
| Pit lane analysis | Partial | pin and pout give lane duration. Stationary service unavailable |
| Weather and race control | Supported | weather, rcm and session status columns |
| Racecraft and passes | Partial | Algorithmic events with exclusions in 29 competitive race sessions |
| Incidents and reliability | Partial | Race control messages can support reported events. Cause requires evidence |
| Historical replay | Estimated | Session clocks and positions require interpolation and gap handling |
| Season trends | Partial | Aggregate verified session measurements and report missing coverage |
| Ratings and car performance | Estimated | Comparisons require explicit weights and uncertainty |
| Championship standings | Supported | Jolpica F1 recorded standings and reconciled race and sprint points. See RESULTS.md for licensing and limitations. |
| Energy deployment, fuel mass and brake pressure | Unsupported | No direct channels. Binary braking cannot establish pressure |
