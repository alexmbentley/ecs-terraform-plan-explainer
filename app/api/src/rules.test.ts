import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { countChanges } from './rules.js';
import type { TerraformPlan } from './types.js';

const plan: TerraformPlan = JSON.parse(
  readFileSync(new URL('../fixtures/sample-plan.json', import.meta.url), 'utf8'),
);

test('counts each kind of change in the sample plan', () => {
  assert.deepEqual(countChanges(plan), { create: 2, update: 2, delete: 1, replace: 2 });
});

test('a plan with no changes counts zero', () => {
  assert.deepEqual(countChanges({ format_version: '1.2' }), {
    create: 0, update: 0, delete: 0, replace: 0,
  });
});