'use client';
import { useEffect, useState } from 'react';
import type { Place, Point } from '@/lib/journey';
import { roadRequests, splitLegs, parseRoad, type Road, type RoadLeg } from '@/lib/street-route';

const cache = new Map<string, Road>();
let lastRequest = 0;
async function fetchRoad(url: string, count: number, signal: AbortSignal) {
  const cached = cache.get(url);
  if (cached) return cached;
  // Shared limit for the public routing service. Superseded plans never start a queued fetch.
  while (Date.now() - lastRequest < 1100) {
    await new Promise((resolve) => setTimeout(resolve, 1100 - (Date.now() - lastRequest)));
    signal.throwIfAborted();
  }
  lastRequest = Date.now();
  const response = await fetch(url, {
    signal: AbortSignal.any([signal, AbortSignal.timeout(15000)]),
    credentials: 'omit',
  });
  if (!response.ok) throw Error('No directions');
  const road = parseRoad(await response.json(), count);
  if (cache.size >= 30) cache.delete(cache.keys().next().value!);
  cache.set(url, road);
  return road;
}
type RouteData = {
  key: string;
  paths: Point[][];
  segments: Record<number, Point[]>;
  legs: Record<number, RoadLeg>;
  failed: boolean;
};
export function useStreetRoute(rows: Place[], mode: number) {
  const [retry, refresh] = useState(0);
  const key = JSON.stringify(roadRequests(rows, mode));
  const [result, set] = useState<RouteData>();
  useEffect(() => {
    const requests: ReturnType<typeof roadRequests> = JSON.parse(key);
    if (!requests.length) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      const next: RouteData = { key, paths: [], segments: {}, legs: {}, failed: false };
      for (const request of requests) {
        try {
          const road = await fetchRoad(request.api, request.count, controller.signal);
          next.paths.push(road.path);
          const segments = splitLegs(road);
          road.legs.forEach((leg, j) => {
            next.segments[request.index + j + 1] = segments[j];
            next.legs[request.index + j + 1] = leg;
          });
        } catch {
          next.failed = true;
        }
        if (controller.signal.aborted) return;
      }
      set(next);
    }, 450);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [key, retry]);
  const active = result?.key === key ? result : undefined;
  const legs = active?.legs ?? {};
  return {
    paths: active?.paths ?? [],
    segments: active?.segments ?? {},
    legs,
    failed: active?.failed,
    loading: key !== '[]' && !active,
    partial: rows.length > 1 && Object.keys(legs).length < rows.length - 1,
    retry: () => {
      set(undefined);
      refresh((x) => x + 1);
    },
  };
}
