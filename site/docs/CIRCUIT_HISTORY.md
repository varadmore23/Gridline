# Circuit explorer

The circuit directory defaults to Silverstone and accepts a round, e.g. /circuits?round=9. Each circuit also has a dedicated /circuits/[id] guide. The map draws the [selected, validated XY geometry](TRACKS.md) with a tilted and extruded display layer. Apparent thickness is purely visual. No terrain, altitude or banking was inferred. The moving stroke illustrates direction and has no time or speed meaning. The matching SVG control and turn arrows expose approximate corners. Numbered fallback labels identify turns without verified names. Selected labels describe landmarks near the corner, particularly at Melbourne and Yas Marina.

## Sources

- Each profile links its 2026 Formula 1 racing guide. Circuit length, first Grand Prix, scheduled laps, race lap record, driver and year reflect the guide snapshot. Length may differ from integrated telemetry. Circuit guide prose and referenced circuit histories support selected corner labels. Names vary across eras and languages.
- Winners and 2025 winners are adapted from [Jolpica F1](https://api.jolpi.ca/ergast/f1/results/1/?limit=100) under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). The script groups world championship Grands Prix through 2026 by circuit ID across layout and event name changes. Sprint victories do not count. All tied leaders are retained, as are shared winners. One Grand Prix counts once toward the venue total. Madrid and Sepang hosted no championship race in 2025.
- [The 2026 calendar](https://api.jolpi.ca/ergast/f1/2026/) supplies venue identifiers and Wikipedia circuit links. The corresponding pages are linked in the interface where used for name references.

Run `python3 scripts/circuit_history.py` at the project root. The script reuses work/circuit page snapshots and validates winner pagination. Review the full calendar and any changed records before updating the checked-in file. Run `python3 -m unittest discover -s tests -p test_circuit_history.py` for circuit and turn checks.
