import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import worker, { curatedVideos } from './index.js';

describe('play studio worker', () => {
  it('accepts only curated YouTube video identifiers', () => {
    assert.deepEqual(curatedVideos(JSON.stringify([
      { id: 'A1b2C3d4E5f', title: '  Quiet music  ' },
      { id: 'https://evil.com/', title: 'Wrong' }, { id: 'A1b2C3d4E5f', title: '' }
    ])), [{ id: 'A1b2C3d4E5f', title: 'Quiet music' }]);
    assert.deepEqual(curatedVideos('{broken'), []);
  });
  it('returns a no-store music list and keeps server config private', async () => {
    const response = await worker.fetch(new Request('https://kids.corypahl.dev/api/music'), {
      PLAY_YOUTUBE_VIDEOS: '[{"id":"A1b2C3d4E5f","title":"Stars"}]',
    });
    assert.equal(response.status, 200);
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.deepEqual(await response.json(), { videos: [{ id: 'A1b2C3d4E5f', title: 'Stars' }] });
  });
  it('routes web assets and blocks unrecognized API paths', async () => {
    const env = { ASSETS: { fetch: request => new Response(new URL(request.url).pathname) } };
    assert.equal(await (await worker.fetch(new Request('https://site/'), env)).text(), '/');
    assert.equal((await worker.fetch(new Request('https://site/api/admin'), env)).status, 404);
  });
});
