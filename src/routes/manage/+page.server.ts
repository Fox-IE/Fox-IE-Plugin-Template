import type { ServerLoad } from '@sveltejs/kit';
import { requireExamplePage } from '@your-scope/foxie-plugin-example/lib/server/access';
import { listHighlightsForAuthor } from '@your-scope/foxie-plugin-example/lib/server/highlights';

export const load: ServerLoad = async ({ locals }) => {
	requireExamplePage(locals.user);
	const highlights = await listHighlightsForAuthor(locals.user!.id);
	return {
		highlights: highlights.map((item) => ({
			postId: item.postId,
			headline: item.headline,
			createdAt: item.createdAt.toISOString()
		}))
	};
};
