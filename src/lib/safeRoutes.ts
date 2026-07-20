/**
 * safeRoutes.ts
 * -------------
 * Local evacuation-route engine for Samanvaya.
 *
 * When a forest guard APPROVES an elephant detection, the sighting becomes a
 * live danger zone. This module turns that zone into practical guidance for
 * farmers and villagers:
 *
 *   🔴 RISK  — the direct path, which passes through the elephant's zone. Avoid.
 *   🟢 SAFE  — a detour that stays clear of the danger radius.
 *   🔵 EASY  — the shortest path to the nearest already-safe village/shelter.
 *
 * Deliberately dependency-free geometry (haversine + bearing projection) so it
 * works fully OFF-GRID, exactly like the rest of the platform. No routing API,
 * no keys, no network.
 *
 * NOTE: these are guidance corridors ("head this way, avoid that way"), not
 * turn-by-turn road navigation.
 */

import type { Alert, Village } from '../types';

export type RouteKind = 'risk' | 'safe' | 'easy';

export interface EvacRoute {
  id: string;
  kind: RouteKind;
  from: string;
  to: string;
  points: [number, number][];
  distanceKm: number;
  label: string;
  labelKn: string;
}

const EARTH_R = 6371; // km
const toRad = (d: number) => (d * Math.PI) / 180;
const toDeg = (r: number) => (r * 180) / Math.PI;

/** Great-circle distance in km. */
export function haversineKm(a: [number, number], b: [number, number]): number {
  const dLat = toRad(b[0] - a[0]);
  const dLng = toRad(b[1] - a[1]);
  const lat1 = toRad(a[0]);
  const lat2 = toRad(b[0]);
  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.sin(dLng / 2) ** 2 * Math.cos(lat1) * Math.cos(lat2);
  return 2 * EARTH_R * Math.asin(Math.sqrt(h));
}

/** Initial bearing (degrees) from a → b. */
function bearing(a: [number, number], b: [number, number]): number {
  const lat1 = toRad(a[0]), lat2 = toRad(b[0]);
  const dLng = toRad(b[1] - a[1]);
  const y = Math.sin(dLng) * Math.cos(lat2);
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(dLng);
  return (toDeg(Math.atan2(y, x)) + 360) % 360;
}

/** Project a point `km` along `bearingDeg` from `origin`. */
function project(origin: [number, number], bearingDeg: number, km: number): [number, number] {
  const d = km / EARTH_R;
  const br = toRad(bearingDeg);
  const lat1 = toRad(origin[0]), lng1 = toRad(origin[1]);
  const lat2 = Math.asin(Math.sin(lat1) * Math.cos(d) + Math.cos(lat1) * Math.sin(d) * Math.cos(br));
  const lng2 = lng1 + Math.atan2(
    Math.sin(br) * Math.sin(d) * Math.cos(lat1),
    Math.cos(d) - Math.sin(lat1) * Math.sin(lat2)
  );
  return [toDeg(lat2), toDeg(lng2)];
}

/**
 * Closest the path ever gets to the danger point (km).
 *
 * The elephant is usually sighted right at the affected village, so the village
 * itself sits inside the danger radius — every route unavoidably *starts* in the
 * zone. `ignoreWithinKmOfStart` skips that unavoidable bubble so we judge routes
 * on where they GO, not where they must begin.
 */
function pathMinApproachKm(
  points: [number, number][],
  danger: [number, number],
  ignoreWithinKmOfStart = 0
): number {
  const STEPS = 24;
  const start = points[0];
  let min = Infinity;
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[i], b = points[i + 1];
    for (let s = 0; s <= STEPS; s++) {
      const t = s / STEPS;
      const p: [number, number] = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
      if (ignoreWithinKmOfStart > 0 && haversineKm(p, start) < ignoreWithinKmOfStart) continue;
      min = Math.min(min, haversineKm(p, danger));
    }
  }
  return min === Infinity ? haversineKm(points[points.length - 1], danger) : min;
}

const pathLengthKm = (pts: [number, number][]) =>
  pts.slice(1).reduce((sum, p, i) => sum + haversineKm(pts[i], p), 0);

/**
 * Build evacuation guidance for one active danger alert.
 *
 * @param alert       the approved elephant sighting (must have a location)
 * @param villages    all known villages (origin + candidate shelters)
 * @param radiusKm    danger radius around the elephant
 */
export function generateEvacuationRoutes(
  alert: Alert,
  villages: Village[],
  radiusKm = 2
): EvacRoute[] {
  if (!alert?.location || isNaN(alert.location.lat) || isNaN(alert.location.lng)) return [];
  const danger: [number, number] = [alert.location.lat, alert.location.lng];

  // Origin = the affected village (fall back to the closest one).
  const origin =
    villages.find((v) => v.name === alert.villageName) ||
    [...villages].sort(
      (a, b) =>
        haversineKm([a.location.lat, a.location.lng], danger) -
        haversineKm([b.location.lat, b.location.lng], danger)
    )[0];
  if (!origin) return [];
  const originPt: [number, number] = [origin.location.lat, origin.location.lng];

  // Candidate shelters = other villages, safest & clear of the danger zone first.
  const candidates = villages
    .filter((v) => v.id !== origin.id)
    .map((v) => {
      const pt: [number, number] = [v.location.lat, v.location.lng];
      return { v, pt, fromDanger: haversineKm(pt, danger), fromOrigin: haversineKm(pt, originPt) };
    })
    .filter((c) => c.fromDanger > radiusKm) // never send people toward the elephant
    .sort((a, b) => a.fromOrigin - b.fromOrigin);

  if (candidates.length === 0) return [];

  const routes: EvacRoute[] = [];

  /*
   * The elephant is normally sighted right at the village, so people already
   * start inside the danger radius — "avoid the zone" is impossible. What
   * actually matters is DIRECTION: does this path take you nearer the elephant,
   * or steadily away from it? We classify every shelter on that basis.
   */
  const startDist = haversineKm(originPt, danger);
  const scored = candidates.map((c) => ({
    ...c,
    approach: pathMinApproachKm([originPt, c.pt], danger, 0),
  }));

  const safeOnes = scored
    .filter((c) => c.approach >= startDist * 0.95) // never gets closer to the elephant
    .sort((a, b) => a.fromOrigin - b.fromOrigin);
  const riskyOnes = scored
    .filter((c) => c.approach < startDist * 0.95) // takes you toward the elephant
    .sort((a, b) => a.approach - b.approach);

  // 1) RISK — the direction that walks people into the elephant.
  if (riskyOnes.length > 0) {
    const worst = riskyOnes[0];
    const pts: [number, number][] = [originPt, worst.pt];
    routes.push({
      id: `${alert.id}-risk`,
      kind: 'risk',
      from: origin.name,
      to: worst.v.name,
      points: pts,
      distanceKm: +pathLengthKm(pts).toFixed(2),
      label: `Risky route — passes within ${worst.approach.toFixed(1)} km of the elephant. Do NOT use.`,
      labelKn: `ಅಪಾಯಕಾರಿ ಮಾರ್ಗ — ಆನೆಯಿಂದ ${worst.approach.toFixed(1)} ಕಿ.ಮೀ. ಒಳಗೆ ಹಾದುಹೋಗುತ್ತದೆ. ಬಳಸಬೇಡಿ.`,
    });
  }

  if (safeOnes.length > 0) {
    // 2) SAFE — the direction that puts the most ground between you and the herd.
    const safest = [...safeOnes].sort((a, b) => b.approach - a.approach)[0];
    const safePts: [number, number][] = [originPt, safest.pt];
    routes.push({
      id: `${alert.id}-safe`,
      kind: 'safe',
      from: origin.name,
      to: safest.v.name,
      points: safePts,
      distanceKm: +pathLengthKm(safePts).toFixed(2),
      label: `Safe route — moves away from the herd the whole way.`,
      labelKn: `ಸುರಕ್ಷಿತ ಮಾರ್ಗ — ಆನೆಯಿಂದ ದೂರ ಸಾಗುತ್ತದೆ.`,
    });

    // 3) EASY — nearest safe shelter (shortest walk for elderly / children / cattle).
    const easiest = safeOnes[0];
    if (easiest.v.id !== safest.v.id) {
      const easyPts: [number, number][] = [originPt, easiest.pt];
      routes.push({
        id: `${alert.id}-easy`,
        kind: 'easy',
        from: origin.name,
        to: easiest.v.name,
        points: easyPts,
        distanceKm: +pathLengthKm(easyPts).toFixed(2),
        label: `Easiest route — shortest safe walk to shelter.`,
        labelKn: `ಸುಲಭ ಮಾರ್ಗ — ಹತ್ತಿರದ ಸುರಕ್ಷಿತ ಸ್ಥಳಕ್ಕೆ.`,
      });
    }
  } else {
    // Fallback: every shelter lies toward the herd — head directly AWAY first.
    const away = bearing(danger, originPt);
    const wp = project(originPt, away, Math.max(radiusKm, 1.5));
    const fallback = candidates[0];
    const pts: [number, number][] = [originPt, wp, fallback.pt];
    routes.push({
      id: `${alert.id}-safe`,
      kind: 'safe',
      from: origin.name,
      to: fallback.v.name,
      points: pts,
      distanceKm: +pathLengthKm(pts).toFixed(2),
      label: `Safe route — move directly away from the herd, then to shelter.`,
      labelKn: `ಸುರಕ್ಷಿತ ಮಾರ್ಗ — ಮೊದಲು ಆನೆಯಿಂದ ದೂರ ಸಾಗಿ, ನಂತರ ಆಶ್ರಯಕ್ಕೆ.`,
    });
  }

  return routes;
}

/** Routes for every active (non-resolved) danger alert. */
export function generateAllRoutes(
  alerts: Alert[],
  villages: Village[],
  radiusKm = 2
): EvacRoute[] {
  return alerts
    .filter((a) => a.status !== 'resolved' && a.severity === 'DANGER' && a.location)
    .slice(0, 3) // keep the map readable
    .flatMap((a) => generateEvacuationRoutes(a, villages, radiusKm));
}

export const ROUTE_STYLE: Record<RouteKind, { color: string; dash?: string; emoji: string }> = {
  risk: { color: '#ef4444', dash: '6, 8', emoji: '⛔' },
  safe: { color: '#10b981', emoji: '✅' },
  easy: { color: '#3b82f6', dash: '2, 6', emoji: '🚶' },
};
