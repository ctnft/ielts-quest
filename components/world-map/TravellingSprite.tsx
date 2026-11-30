"use client";

import { useEffect, useRef } from "react";
import { getWorld, travelRoute, type TilePoint, type WorldId } from "@/lib/world-map";
import { TILE } from "./MapScenery";
import { PlayerSpriteShape } from "./PlayerSprite";

const SCALE = 2;
/** Sprite feet position inside the scaled sprite (16×26 art at 2×). */
const FEET = { x: 16, y: 46 };
const SPEED = 220; // SVG units per second
const SNAP = 4; // move on a 4-unit grid for a pixel feel

type Point = { x: number; y: number };

/** Where the sprite's feet stand when resting at a world: just left of the marker. */
function restAnchor(id: WorldId): Point {
  const { tile } = getWorld(id);
  return { x: tile.x * TILE - 36, y: tile.y * TILE + 28 };
}

const pathAnchor = (p: TilePoint): Point => ({ x: p.x * TILE + TILE / 2, y: p.y * TILE + TILE / 2 + 6 });
const toTransform = (p: Point) => `translate(${p.x - FEET.x} ${p.y - FEET.y})`;

function buildRoute(from: WorldId, to: WorldId): Point[] {
  const route = travelRoute(from, to).map(pathAnchor);
  return [restAnchor(from), ...route, restAnchor(to)];
}

export type TravellingSpriteProps = {
  /** Where the player stands (saved position). */
  at: WorldId;
  /** Set when the player has just travelled: the sprite walks from here to `at`. */
  travelFrom: WorldId | null;
  /** Called once the walk is finished (or immediately when there is nothing to walk). */
  onArrive: () => void;
};

/**
 * The player sprite on the map. When `travelFrom` is set it walks along the path once the
 * map is on screen; with reduced motion it appears at the destination straight away.
 */
export function TravellingSprite({ at, travelFrom, onArrive }: TravellingSpriteProps) {
  const groupRef = useRef<SVGGElement>(null);
  const onArriveRef = useRef(onArrive);

  useEffect(() => {
    onArriveRef.current = onArrive;
  }, [onArrive]);

  useEffect(() => {
    const group = groupRef.current;
    if (!group || !travelFrom) return;

    const points = travelFrom === at ? [] : buildRoute(travelFrom, at);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let frame = 0;
    let observer: IntersectionObserver | null = null;

    const finish = () => {
      group.setAttribute("transform", toTransform(restAnchor(at)));
      group.classList.remove("is-walking");
      onArriveRef.current();
    };

    if (points.length < 2 || reduce) {
      frame = requestAnimationFrame(finish);
      return () => cancelAnimationFrame(frame);
    }

    const segments = points.slice(1).map((p, i) => Math.hypot(p.x - points[i].x, p.y - points[i].y));
    const total = segments.reduce((a, b) => a + b, 0);

    const walk = () => {
      group.classList.add("is-walking");
      const start = performance.now();
      const tick = (now: number) => {
        let distance = ((now - start) / 1000) * SPEED;
        if (distance >= total) return finish();
        let i = 0;
        while (distance > segments[i]) distance -= segments[i++];
        const a = points[i];
        const b = points[i + 1];
        const k = segments[i] ? distance / segments[i] : 1;
        const x = Math.round((a.x + (b.x - a.x) * k) / SNAP) * SNAP;
        const y = Math.round((a.y + (b.y - a.y) * k) / SNAP) * SNAP;
        group.setAttribute("transform", toTransform({ x, y }));
        frame = requestAnimationFrame(tick);
      };
      frame = requestAnimationFrame(tick);
    };

    // Start walking when the map is actually visible.
    const svg = group.ownerSVGElement;
    if (svg && "IntersectionObserver" in window) {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            observer?.disconnect();
            walk();
          }
        },
        { threshold: 0.4 },
      );
      observer.observe(svg);
    } else {
      walk();
    }

    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
    };
  }, [at, travelFrom]);

  const startAt = travelFrom ? restAnchor(travelFrom) : restAnchor(at);

  return (
    <g ref={groupRef} transform={toTransform(startAt)} className="group/sprite">
      <PlayerSpriteShape x={0} y={0} scale={SCALE} walkingClassName="motion-safe:group-[.is-walking]/sprite:animate-pixel-walk" />
    </g>
  );
}
