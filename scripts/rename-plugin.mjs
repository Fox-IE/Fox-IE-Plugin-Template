#!/usr/bin/env node
/**
 * rename-plugin.mjs
 *
 * Renames the example plugin id across the template. Usage:
 *   node scripts/rename-plugin.mjs <new-id> [@scope/package-name]
 */
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const nextId = process.argv[2];
const nextPackage = process.argv[3] ?? `@your-scope/foxie-plugin-${nextId}`;
if (!nextId || !/^[a-z][a-z0-9-]*$/.test(nextId)) {
	console.error('Usage: node scripts/rename-plugin.mjs <new-id> [@scope/package-name]');
	process.exit(2);
}

const root = new URL('..', import.meta.url).pathname;
const skip = new Set(['node_modules', '.git', '.svelte-kit']);

function walk(dir) {
	for (const entry of readdirSync(dir)) {
		if (skip.has(entry)) continue;
		const full = join(dir, entry);
		if (statSync(full).isDirectory()) walk(full);
		else if (/\.(ts|js|mjs|json|md|sql|yml|yaml)$/.test(entry)) {
			const before = readFileSync(full, 'utf8');
			const after = before
				.replaceAll('@your-scope/foxie-plugin-example', nextPackage)
				.replaceAll('fox-ie-example', `fox-ie-${nextId}`)
				.replaceAll("'example'", `'${nextId}'`)
				.replaceAll('"example"', `"${nextId}"`)
				.replaceAll('/example', `/${nextId}`)
				.replaceAll('FOX_IE_PLUGIN_EXAMPLE_', `FOX_IE_PLUGIN_${nextId.toUpperCase().replace(/-/g, '_')}_`);
			if (after !== before) writeFileSync(full, after);
		}
	}
}

walk(root);
console.log(`Renamed example plugin to ${nextId} (${nextPackage}). Review the diff before committing.`);
