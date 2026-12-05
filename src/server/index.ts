import { serve } from '@hono/node-server';
import {
  context,
  createServer,
  getServerPort,
  reddit,
} from '@devvit/web/server';
import type { UiResponse } from '@devvit/web/shared';
import { Hono } from 'hono';
import { featuredPuzzle } from '../shared/puzzles/catalog.ts';

const app = new Hono();

app.get('/api/init', (request) => request.json({ puzzle: featuredPuzzle }));

app.post('/internal/menu/post-create', async (request) => {
  try {
    const post = await reddit.submitCustomPost({
      title: 'Pocket Planet · Restore a tiny world',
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

serve({ fetch: app.fetch, createServer, port: getServerPort() });
