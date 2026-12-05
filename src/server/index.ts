import { serve } from '@hono/node-server';
import {
  context,
  createServer,
  getServerPort,
  reddit,
  redis,
} from '@devvit/web/server';
import type { UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';
import { dayNumber } from '../shared/daily.ts';
import type { PlayRecord } from '../shared/daily.ts';
import {
  dailyInit,
  collection,
  playKey,
  saveRun,
  verifiedReplay,
} from './services/daily-play.ts';
import { archipelago, contribute, sharedReplay } from './services/community.ts';
import {
  badRequest,
  pageOffset,
  parseContribution,
  parseRun,
  readBody,
  RequestError,
} from './services/requests.ts';
import { decode } from './services/store.ts';

const app = new Hono();
const now = () => Date.now();

function signedIn() {
  const user = context.userId;
  if (!user)
    throw new RequestError(
      401,
      'sign_in',
      'Sign in on Reddit to use this feature.',
    );
  return user;
}

app.use('/api/*', async (request, next) => {
  request.header('Cache-Control', 'private, no-store');
  await next();
});

app.get('/api/init', async (request) =>
  request.json(await dailyInit(redis, context.userId, now())),
);

app.post('/api/progress', async (request) => {
  const user = signedIn();
  return request.json(
    await saveRun(
      redis,
      user,
      parseRun(await readBody(request.req.raw)),
      false,
      now,
    ),
  );
});

app.post('/api/submit', async (request) => {
  const user = signedIn();
  return request.json(
    await saveRun(
      redis,
      user,
      parseRun(await readBody(request.req.raw)),
      true,
      now,
    ),
  );
});

app.get('/api/collection', async (request) =>
  request.json(
    await collection(
      redis,
      signedIn(),
      pageOffset(request.req.query('offset')),
    ),
  ),
);

app.get('/api/collection/:day', async (request) => {
  const user = signedIn();
  const day = request.req.param('day');
  if (!Number.isInteger(dayNumber(day))) throw badRequest();
  const play = decode<PlayRecord>(await redis.get(playKey(user, day)));
  if (!play)
    throw new RequestError(
      404,
      'missing_island',
      'This island is not in your collection.',
    );
  return request.json(verifiedReplay(day, play));
});

app.get('/api/community/islands', async (request) =>
  request.json(
    await archipelago(
      redis,
      context.userId,
      request.req.query('week'),
      pageOffset(request.req.query('offset')),
      now(),
      request.req.query('today') === '1',
    ),
  ),
);

app.post('/api/community/contribute', async (request) => {
  const user = signedIn();
  const day = parseContribution(await readBody(request.req.raw));
  return request.json({ id: await contribute(redis, user, day, now()) });
});

app.get('/api/replay/:id', async (request) =>
  request.json(await sharedReplay(redis, signedIn(), request.req.param('id'))),
);

app.post('/internal/menu/post-create', async (request) => {
  try {
    const post = await reddit.submitCustomPost({
      title: 'Pocket Planet · Restore today’s island',
    });
    return request.json<UiResponse>({
      navigateTo: `https://www.reddit.com/r/${context.subredditName}/comments/${post.id.replace(/^t3_/, '')}`,
    });
  } catch (error) {
    console.error('Pocket Planet post creation failed', error);
    return request.json<UiResponse>(
      { showToast: 'Could not create the Pocket Planet post.' },
      400,
    );
  }
});

app.onError((error, request) => {
  if (error instanceof RequestError)
    return request.json(
      { code: error.code, message: error.message },
      error.status,
    );
  console.error('Pocket Planet request failed', error.name, error.message);
  return request.json(
    {
      code: 'unavailable',
      message: 'The garden could not be reached. Try again.',
    },
    503,
  );
});

serve({ fetch: app.fetch, createServer, port: getServerPort() });
