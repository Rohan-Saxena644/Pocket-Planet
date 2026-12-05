import type { Game, IslandEvent, Tool } from '../../shared/engine/rules.ts';

export interface IslandEffect {
  id: number;
  tool: Tool;
  tileId: string;
  changed: readonly string[];
  events: readonly IslandEvent[];
  complete: boolean;
}

export interface IslandProps {
  game: Game;
  selected: string | undefined;
  suggested: string | undefined;
  marked: readonly string[];
  preview: readonly string[];
  effect: IslandEffect | undefined;
  lowDetail: boolean;
  reducedMotion: boolean;
  onSelect: ((tileId: string) => void) | undefined;
}
