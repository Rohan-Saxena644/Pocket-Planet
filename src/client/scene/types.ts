import type { Game, Tool } from '../../shared/engine/rules.ts';

export interface IslandProps {
  game: Game;
  selected: string | undefined;
  suggested: string | undefined;
  marked: readonly string[];
  preview: readonly string[];
  effect: { id: number; tool: Tool; tileId: string } | undefined;
  reducedMotion: boolean;
  onSelect: ((tileId: string) => void) | undefined;
}
