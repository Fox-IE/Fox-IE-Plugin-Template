/**
 * Changelog section extraction tests
 *
 * Purpose:
 * - Verifies plugin tag notes are taken from the matching CHANGELOG.md section.
 *
 * Usage:
 *   node --test scripts/tests/changelog-section.test.mjs
 */

import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import { extractChangelogSection } from '../create-github-release-from-tag.mjs';

describe('changelog section extraction', () => {
	it('parses plugin-prefixed and unprefixed version headers', () => {
		const sample = [
			'## [1.2.3](https://example.test/compare) (2026-01-02)',
			'',
			'### Features',
			'',
			'* add a surface',
			'',
			'## fox-ie-example-v1.2.2 (2026-01-01)',
			'',
			'### Bug Fixes',
			'',
			'* repair a path',
			''
		].join('\n');
		assert.match(extractChangelogSection(sample, '1.2.3') ?? '', /add a surface/);
		assert.match(extractChangelogSection(sample, '1.2.2') ?? '', /repair a path/);
	});
});
