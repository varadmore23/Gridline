export type Point = {
  time: number;
  distance: number;
  speed: number;
  throttle: number;
  brake: number;
  gear: number;
  rpm: number;
  x: number;
  y: number;
};

const common = {
  version: "1.0.0",
  classification: "DERIVED",
  source: "<lap>_tel.json · tel",
  validation:
    "One continuous trace with increasing seconds, gaps up to 1 s, and nondecreasing metres.",
} as const;

export const metricRegistry = [
  {
    ...common,
    id: "throttle-recovery",
    name: "Throttle recovery",
    unit: "s",
    description:
      "Median time from brake release to at least 95% throttle held for 0.2 s.",
    formula:
      "Median of first sustained throttle time minus first brake-off time after braking.",
    fields: ["time", "brake", "throttle", "distance"],
    filter:
      "Discard unfinished recoveries at the next brake application or end of lap.",
    minimum: "Two completed recoveries",
    limitation:
      "Includes cornering time. Sample spacing affects detection of both pedal transitions.",
  },
  {
    ...common,
    id: "coast-distance",
    name: "Coast distance",
    unit: "m",
    description: "Distance covered at 2% throttle or less with the brake off.",
    formula:
      "Sum of distance increments starting with brake off and throttle ≤ 2%.",
    fields: ["time", "distance", "throttle", "brake"],
    filter: "Use the recorded state at the start of each interval.",
    minimum: "Two samples spanning positive distance",
    limitation:
      "Pedal state alone cannot establish energy recovery, fuel use or driver intent.",
  },
  {
    ...common,
    id: "high-speed-lift",
    name: "High-speed lift",
    unit: "%",
    description:
      "Share of distance at 250 km/h or faster with throttle below 95% and brake off.",
    formula:
      "100 × unbraked partial or closed throttle metres at high speed / all high-speed metres.",
    fields: ["time", "distance", "speed", "throttle", "brake"],
    filter:
      "Use intervals starting at ≥ 250 km/h. Include braking in the denominator.",
    minimum: "At least 100 m at high speed",
    limitation:
      "Includes brief shifts and traffic effects. This share cannot measure driver confidence.",
  },
  {
    ...common,
    id: "full-distance",
    name: "Full throttle",
    unit: "%",
    description: "Percentage of lap distance at ≥98% throttle with brake off.",
    formula: "Percentage of lap distance at ≥98% throttle with brake off.",
    fields: ["time", "distance", "brake", "throttle"],
    filter: "Use pedal states at interval start.",
    minimum: "Two samples spanning positive distance",
    limitation: "Sampling affects transitions. Brake data is binary.",
  },
  {
    ...common,
    id: "flat-run",
    name: "Longest flat-out run",
    unit: "s",
    description: "Longest continuous time at ≥98% throttle with brake off.",
    formula: "Longest continuous time at ≥98% throttle with brake off.",
    fields: ["time", "distance", "brake", "throttle"],
    filter: "Use pedal states at interval start.",
    minimum: "Two samples spanning positive distance",
    limitation: "Sampling affects transitions. Brake data is binary.",
  },
  {
    ...common,
    id: "braking",
    name: "Braking distance",
    unit: "m",
    description: "Sum of metres covered with the brake active.",
    formula: "Sum of metres covered with the brake active.",
    fields: ["time", "distance", "brake", "throttle"],
    filter: "Use pedal states at interval start.",
    minimum: "Two samples spanning positive distance",
    limitation: "Sampling affects transitions. Brake data is binary.",
  },
] as const;

function recovery(points: Point[]) {
  const durations: number[] = [];
  let release: number | undefined;
  let full: number | undefined;
  for (let i = 1; i < points.length; i++) {
    const p = points[i];
    if (p.brake) {
      release = undefined;
      full = undefined;
      continue;
    }
    if (points[i - 1].brake) release = p.time;
    if (release === undefined) continue;
    if (p.throttle < 95) {
      full = undefined;
      continue;
    }
    full ??= p.time;
    // Treat a measured 0.2 s difference as inclusive despite floating-point noise.
    if (p.time - full >= 0.2 - 1e-9) {
      durations.push(full - release);
      release = undefined;
      full = undefined;
    }
  }
  if (durations.length < 2) return null;
  durations.sort((a, b) => a - b);
  const mid = durations.length / 2;
  return (durations[Math.floor(mid)] + durations[Math.ceil(mid) - 1]) / 2;
}

function valid(points: Point[]) {
  return (
    points.length >= 2 &&
    points[points.length - 1].distance > points[0].distance &&
    points.every((p, i) => {
      const prev = points[i - 1];
      return (
        Number.isFinite(p.time) &&
        Number.isFinite(p.distance) &&
        Number.isFinite(p.throttle) &&
        p.throttle >= 0 &&
        (p.brake === 0 || p.brake === 1) &&
        (!prev ||
          (p.time > prev.time &&
            p.time - prev.time <= 1 &&
            p.distance >= prev.distance))
      );
    })
  );
}

export function metrics(points: Point[]) {
  const usable = valid(points);
  let full = 0,
    run = 0,
    longest = 0,
    braking = 0;
  let coast = 0;
  let fast = 0;
  let lift = 0;
  if (usable) {
    for (let i = 0; i < points.length - 1; i++) {
      const p = points[i];
      const metres = points[i + 1].distance - p.distance;
      if (p.brake) braking += metres;
      if (!p.brake && p.throttle >= 98) {
        full += metres;
        run += points[i + 1].time - p.time;
        longest = Math.max(run, longest);
      } else run = 0;
      if (!p.brake && p.throttle <= 2) coast += metres;
      if (p.speed >= 250) {
        fast += metres;
        if (!p.brake && p.throttle < 95) lift += metres;
      }
    }
  }
  const values = {
    "full-distance": usable
      ? (100 * full) / (points[points.length - 1].distance - points[0].distance)
      : null,
    "flat-run": usable ? longest : null,
    braking: usable ? braking : null,
    "throttle-recovery": usable ? recovery(points) : null,
    "coast-distance": usable ? coast : null,
    "high-speed-lift":
      usable &&
      fast >= 100 &&
      points.every((p) => Number.isFinite(p.speed) && p.speed >= 0)
        ? (100 * lift) / fast
        : null,
  };
  return metricRegistry.map(({ id, name, unit, description }) => {
    const raw = values[id];
    const value =
      raw === null ? null : Number(raw.toFixed(unit === "s" ? 2 : 1));
    return { name, value, unit, description };
  });
}
