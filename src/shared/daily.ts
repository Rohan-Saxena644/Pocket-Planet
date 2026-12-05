import type { Action, Grade, Puzzle } from './engine/rules.ts';

export const DAY_MS = 86_400_000;
export const FIRST_DAY = '2026-12-05';
export const PAGE_SIZE = 6;

export interface Challenge {
  day: string;
  number: number;
  puzzle: Puzzle;
}

export interface ResultSummary {
  day: string;
  title: string;
  moves: number;
  budget: number;
  objectives: number;
  habitats: number;
  grade: Grade;
}

export interface PlayRecord {
  revision: number;
  puzzleId?: string;
  ruleset?: Puzzle['ruleset'];
  actions: readonly Action[];
  result?: ResultSummary;
}

export interface DailyRank {
  place: number;
  restored: number;
}

export interface PlayerDay {
  play: PlayRecord;
  streak: number;
  shared: boolean;
  rank?: DailyRank;
}

export interface DailyInit {
  challenge: Challenge;
  player: PlayerDay | null;
  nextAt: number;
  serverTime: number;
}

export interface RunInput {
  day: string;
  puzzleId: string;
  ruleset: Puzzle['ruleset'];
  revision: number;
  actions: readonly Action[];
}

export interface PublishedIsland {
  id: string;
  puzzleId: string;
  result: ResultSummary;
  preview: string;
  canReplay: boolean;
}

export interface IslandPage<T> {
  islands: T[];
  next: number | null;
}

export interface ArchipelagoPage extends IslandPage<PublishedIsland> {
  week: string;
  contributionCount: number;
  hasEarlier: boolean;
  hasLater: boolean;
}

export interface IslandReplay {
  challenge: Challenge;
  actions: readonly Action[];
  result: ResultSummary;
}

export function dateId(time: number | Date): string {
  return new Date(time).toISOString().slice(0, 10);
}

export function dayNumber(day: string): number {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return NaN;
  const time = Date.parse(`${day}T00:00:00.000Z`);
  return Number.isFinite(time) && dateId(time) === day ? time / DAY_MS : NaN;
}

export function offsetDay(day: string, offset: number): string {
  return dateId((dayNumber(day) + offset) * DAY_MS);
}

export function weekOf(day: string): string {
  const start = dayNumber(day);
  return offsetDay(day, -((start + 3) % 7));
}

export function shareText(result: ResultSummary): string {
  return [
    `🌱 Pocket Planet · ${result.day} UTC`,
    result.title,
    `${result.grade} · ${result.moves}/${result.budget} moves`,
    `${result.objectives} objectives · ${result.habitats} wildlife habitats`,
    'How would you restore this island?',
  ].join('\n');
}
