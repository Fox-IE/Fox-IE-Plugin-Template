import { error, json } from '@sveltejs/kit';
import { hasPluginAccess, type PluginAccessUser } from '@fox-ie/sdk';
import { examplePlugin } from '../../plugin';

export function requireExamplePage(user: PluginAccessUser | null | undefined): void {
	if (!user) error(401, 'Unauthorized');
	if (!hasPluginAccess(user, examplePlugin.id)) error(403, 'Forbidden');
}

export function requireExampleApi(user: PluginAccessUser | null | undefined): Response | null {
	if (!user) return json({ message: 'Unauthorized' }, { status: 401 });
	if (!hasPluginAccess(user, examplePlugin.id)) {
		return json({ message: 'Forbidden' }, { status: 403 });
	}
	return null;
}
