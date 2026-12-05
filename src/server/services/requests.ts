import { TOOLS } from '../../shared/engine/rules.ts';
import type { Action, Tool } from '../../shared/engine/rules.ts';
import type { RunInput } from '../../shared/daily.ts';
import { dayNumber } from '../../shared/daily.ts';

export type ErrorStatus = 400 | 401 | 403 | 404 | 409 | 413 | 503;
export class RequestError extends Error {
  constructor(
    public status: ErrorStatus,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export const badRequest = () =>
  new RequestError(400, 'bad_request', 'The island request was invalid.');

function record(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

export function parseRun(value: unknown): RunInput {
  if (!record(value)) throw badRequest();
  const { day, puzzleId, ruleset, revision, actions } = value;
  if (
    Object.keys(value).length !== 5 ||
    typeof day !== 'string' ||
    !Number.isInteger(dayNumber(day)) ||
    typeof puzzleId !== 'string' ||
    !/^[a-z0-9-]{1,40}$/.test(puzzleId) ||
    (ruleset !== 1 && ruleset !== 2) ||
    typeof revision !== 'number' ||
    !Number.isSafeInteger(revision) ||
    revision < 0 ||
    !Array.isArray(actions) ||
    actions.length > 8
  )
    throw badRequest();

  const checked = actions.map((action): Action => {
    if (
      !record(action) ||
      Object.keys(action).length !== 2 ||
      typeof action.tool !== 'string' ||
      !TOOLS.includes(action.tool as Tool) ||
      typeof action.tileId !== 'string' ||
      !/^[0-4],[0-4]$/.test(action.tileId)
    )
      throw badRequest();
    return { tool: action.tool as Tool, tileId: action.tileId };
  });
  return { day, puzzleId, ruleset, revision, actions: checked };
}

export function parseContribution(value: unknown): string {
  if (
    !record(value) ||
    Object.keys(value).length !== 1 ||
    typeof value.day !== 'string' ||
    !Number.isInteger(dayNumber(value.day))
  )
    throw badRequest();
  return value.day;
}

export function pageOffset(value: string | undefined): number {
  if (value === undefined) return 0;
  if (!/^\d{1,7}$/.test(value)) throw badRequest();
  return Number(value);
}

export async function readBody(request: Request): Promise<unknown> {
  if (
    request.headers.get('content-type')?.split(';')[0].trim().toLowerCase() !==
    'application/json'
  )
    throw badRequest();
  const reader = request.body?.getReader();
  if (!reader) throw badRequest();
  const limit = 2048;
  const decoder = new TextDecoder('utf-8', { fatal: true });
  let bytes = 0;
  let text = '';
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      bytes += value.byteLength;
      if (bytes > limit) {
        await reader.cancel().catch(() => {});
        throw new RequestError(413, 'too_large', 'The move list is too large.');
      }
      text += decoder.decode(value, { stream: true });
    }
    return JSON.parse(text + decoder.decode()) as unknown;
  } catch (error) {
    if (error instanceof RequestError) throw error;
    await reader.cancel().catch(() => {});
    throw badRequest();
  } finally {
    reader.releaseLock();
  }
}
