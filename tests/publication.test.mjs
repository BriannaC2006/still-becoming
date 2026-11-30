import { test } from 'node:test';
import assert from 'node:assert/strict';
import { canPublish, isVisible } from '../src/lib/publication.mjs';

test('publication requires explicit approval, non-draft, and non-placeholder', () => {
  const valid = { draft: false, reviewStatus: 'approved', placeholder: false };
  assert.equal(canPublish(valid), true);
  for (const draft of [true, false, undefined]) {
    for (const reviewStatus of ['pending', 'approved', undefined]) {
      for (const placeholder of [true, false, undefined]) {
        assert.equal(canPublish({ draft, reviewStatus, placeholder }),
          draft === false && reviewStatus === 'approved' && placeholder === false);
      }
    }
  }
});

test('only explicitly opted-in drafts appear locally; no preview option permits publication', () => {
  assert.equal(isVisible({ draft: true, placeholder: false, reviewStatus: 'pending', localPreview: true }, true), true);
  assert.equal(isVisible({ draft: true, placeholder: true, reviewStatus: 'pending' }, true), false);
  assert.equal(isVisible({ draft: false, placeholder: false, reviewStatus: 'pending' }, true), false);
  assert.equal(isVisible({ draft: false, placeholder: true, reviewStatus: 'approved' }), false);
  assert.equal(isVisible({}), false);
  assert.equal(isVisible({ localPreview: true, draft: true }), false);
  assert.equal(canPublish({ localPreview: true, draft: false, reviewStatus: 'pending', placeholder: false }), false);
});
