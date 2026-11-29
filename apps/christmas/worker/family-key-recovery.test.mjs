import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { readFile } from 'node:fs/promises';
import ts from 'typescript';

// Load the same browser key logic used by the Vite app; no native build required.
const source = await readFile(new URL('../src/api.ts', import.meta.url), 'utf8');
const output = ts.transpileModule(source, {
  compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
}).outputText;
const api = await import('data:text/javascript;base64,' + Buffer.from(output).toString('base64'));

const previousWindow = globalThis.window;
const previousStorage = globalThis.localStorage;
const previousFetch = globalThis.fetch;
let entries;
function storage() {
  return {
    getItem: key => entries.get(key) ?? null,
    setItem: (key, value) => { entries.set(key, String(value)); },
    removeItem: key => { entries.delete(key); },
  };
}
function emulateAndroid() {
  globalThis.window = {
    location: { pathname: '/christmas/', href: 'https://kids.corypahl.dev/christmas/' },
    ChristmasAndroid: { familyKey: () => 'bundled-old-key', dictateWish: () => {} },
  };
}
before(() => { entries = new Map(); globalThis.localStorage = storage(); });
after(() => {
  globalThis.window = previousWindow;
  globalThis.localStorage = previousStorage;
  globalThis.fetch = previousFetch;
});

describe('family credential recovery on existing Android builds', () => {
  it('uses the bundled credential until a parent enters a replacement', () => {
    emulateAndroid();
    assert.equal(api.readFamilyKey(), 'bundled-old-key');
    assert.equal(api.storeFamilyKey('rotated-current-key'), true);
    assert.equal(api.readFamilyKey(), 'rotated-current-key');
    assert.equal(entries.has('christmas-village-family-key'), false);
    assert.equal(api.storeFamilyKey(''), true);
    assert.equal(api.readFamilyKey(), 'bundled-old-key');
  });
  it('sends the rotated credential in subsequent API calls, without rebuilding the APK', async () => {
    emulateAndroid();
    api.storeFamilyKey('new-key');
    let received;
    globalThis.fetch = async (uri, init) => {
      received = { uri: uri.toString(), headers: init.headers };
      return Response.json({ wishes: [], opened: [], completed: [] });
    };
    const result = await api.requestApi('state?child=adam');
    assert.deepEqual(result.wishes, []);
    assert.equal(received.uri, 'https://kids.corypahl.dev/christmas/api/state?child=adam');
    assert.equal(received.headers['X-Family-Key'], 'new-key');
    // An explicit candidate key can be checked before it replaces the stored one.
    await api.requestApi('state?child=adam', { key: 'candidate-key' });
    assert.equal(received.headers['X-Family-Key'], 'candidate-key');
    assert.equal(api.readFamilyKey(), 'new-key');
  });
  it('keeps browser access separate from Android credential overrides', () => {
    globalThis.window = {
      location: { pathname: '/christmas/', href: 'https://kids.corypahl.dev/christmas/' },
    };
    assert.equal(api.readFamilyKey(), '');
    assert.equal(api.storeFamilyKey('web-browser-key'), true);
    assert.equal(api.readFamilyKey(), 'web-browser-key');
    emulateAndroid();
    assert.equal(api.readFamilyKey(), 'new-key');
  });
  it('fails safely if tablet storage is disabled', () => {
    emulateAndroid();
    const previous = globalThis.localStorage;
    globalThis.localStorage = {
      getItem() { throw Error('storage denied'); },
      setItem() { throw Error('storage denied'); },
      removeItem() { throw Error('storage denied'); },
    };
    assert.equal(api.readFamilyKey(), 'bundled-old-key');
    assert.equal(api.storeFamilyKey('rotated-current-key'), false);
    globalThis.localStorage = previous;
  });
});
