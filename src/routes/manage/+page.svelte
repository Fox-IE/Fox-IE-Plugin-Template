<script lang="ts">
	type Highlight = { postId: string; headline: string; createdAt: string };

	let { data }: { data: { highlights: Highlight[] } } = $props();
</script>

<section class="space-y-4" aria-labelledby="manage-heading">
	<h1 id="manage-heading" class="h3">Your highlights</h1>
	<p class="text-surface-600-400">This page requires a signed-in viewer with plugin access.</p>
	{#if data.highlights.length === 0}
		<p>You have not published a highlight yet.</p>
	{:else}
		<ul class="space-y-2">
			{#each data.highlights as item (item.postId)}
				<li class="card preset-outlined p-4">{item.headline}</li>
			{/each}
		</ul>
	{/if}
</section>
