#!/usr/bin/env node
/**
 * Create GitHub Release from tag
 *
 * Purpose:
 * - Publishes or syncs a GitHub Release for a plugin tag `fox-ie-<id>-vX.Y.Z`
 *   using the matching `CHANGELOG.md` section.
 *
 * Usage:
 *   node scripts/create-github-release-from-tag.mjs fox-ie-example-v1.0.0
 *   node scripts/create-github-release-from-tag.mjs --sync fox-ie-example-v1.0.0
 *   node scripts/create-github-release-from-tag.mjs --backfill-all
 */

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const TAG_PATTERN = /^fox-ie-[a-z][a-z0-9-]*-v(?<version>\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)$/;

/**
 * @param {string} changelog
 * @param {string} version
 * @returns {string | null}
 */
export function extractChangelogSection(changelog, version) {
	const lines = changelog.replace(/\r\n/g, '\n').split('\n');
	const header =
		/^## \[?(?:[A-Za-z0-9@/._-]+-v|v)?(?<version>\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?)\]?(?:\([^)]+\))?(?:\s+\(\d{4}-\d{2}-\d{2}\))?\s*$/;
	/** @type {{ start: number, version: string } | null} */
	let current = null;
	/** @type {string | null} */
	let found = null;
	const flush = (end) => {
		if (!current) return;
		if (current.version === version) found = lines.slice(current.start, end).join('\n').trim();
		current = null;
	};
	for (let index = 0; index < lines.length; index += 1) {
		if (!lines[index].startsWith('## ')) continue;
		flush(index);
		const match = lines[index].match(header);
		current = match?.groups ? { start: index, version: match.groups.version } : null;
	}
	flush(lines.length);
	return found;
}

function runGh(args) {
	return execFileSync('gh', args, { encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }).trim();
}

function releaseExists(tag) {
	try {
		runGh(['release', 'view', tag]);
		return true;
	} catch {
		return false;
	}
}

function listTags() {
	const output = runGh(['api', 'repos/{owner}/{repo}/git/refs/tags', '--paginate', '--jq', '.[].ref']);
	return output
		.split('\n')
		.map((ref) => ref.replace(/^refs\/tags\//, ''))
		.filter((tag) => TAG_PATTERN.test(tag));
}

function notesForTag(tag) {
	const version = TAG_PATTERN.exec(tag)?.groups?.version;
	if (!version) throw new Error(`Unsupported tag: ${tag}`);
	const changelog = readFileSync(resolve('CHANGELOG.md'), 'utf8');
	return extractChangelogSection(changelog, version) ?? `Release ${tag}`;
}

function publish(tag, sync) {
	const notes = notesForTag(tag);
	if (releaseExists(tag)) {
		if (!sync) {
			console.log(`release ${tag} already exists`);
			return;
		}
		runGh(['release', 'edit', tag, '--notes', notes, '--title', tag]);
		console.log(`synced ${tag}`);
		return;
	}
	runGh(['release', 'create', tag, '--title', tag, '--notes', notes]);
	console.log(`created ${tag}`);
}

function main() {
	const args = process.argv.slice(2);
	const sync = args.includes('--sync');
	const backfill = args.includes('--backfill-all');
	const tag = args.find((arg) => !arg.startsWith('--'));
	if (backfill) {
		for (const item of listTags()) publish(item, true);
		return;
	}
	if (!tag) {
		console.error('Usage: node scripts/create-github-release-from-tag.mjs [--sync] <tag>');
		process.exit(1);
	}
	publish(tag, sync);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
	main();
}
