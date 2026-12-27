<script lang="ts">
	import Download from '@lucide/svelte/icons/download';
	import StatCard from '#lib/components/stat-card.svelte';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Card from '#lib/components/ui/card/index.js';
	import { formatBytes, formatDateTime, formatNumber } from '#lib/format.ts';
	import { getArchiveStats } from '../data.remote';

	const stats = $derived(await getArchiveStats());
</script>

<div class="flex flex-col gap-10">
	<section class="flex flex-col gap-3">
		<div class="flex flex-col gap-1">
			<h1 class="text-lg font-semibold">Export</h1>
			<p class="text-sm text-muted-foreground">
				Download your whole archive for safekeeping. The full export can be imported again here to
				restore everything.
			</p>
		</div>
		<div class="grid gap-3 sm:grid-cols-2">
			<Card.Root>
				<Card.Header>
					<Card.Title>Full archive</Card.Title>
					<Card.Description>
						One zip with all tweets and every media file (about {formatBytes(stats.mediaBytes)}).
						Use this as your backup.
					</Card.Description>
				</Card.Header>
				<Card.Footer class="mt-auto">
					<Button
						href="/api/export/archive.zip"
						class="max-sm:w-full"
						download
						data-sveltekit-reload
					>
						<Download aria-hidden="true" />
						Download zip
					</Button>
				</Card.Footer>
			</Card.Root>
			<Card.Root>
				<Card.Header>
					<Card.Title>Tweets only</Card.Title>
					<Card.Description>
						One JSON file with every tweet and account, without media files. Not importable.
					</Card.Description>
				</Card.Header>
				<Card.Footer class="mt-auto">
					<Button
						href="/api/export/tweets.json"
						variant="soft"
						class="max-sm:w-full"
						download
						data-sveltekit-reload
					>
						<Download aria-hidden="true" />
						Download JSON
					</Button>
				</Card.Footer>
			</Card.Root>
		</div>
	</section>

	<section class="flex flex-col gap-3">
		<div class="flex flex-wrap items-baseline gap-x-2">
			<h2 class="text-base font-semibold">Overview</h2>
			{#if stats.first && stats.last}
				<p class="text-xs text-muted-foreground">
					<span class="sr-only">Time span:</span>
					{formatDateTime(stats.first)} – {formatDateTime(stats.last)}
				</p>
			{/if}
		</div>
		<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
			<StatCard label="Tweets" value={formatNumber(stats.tweets)} />
			<StatCard label="Accounts" value={formatNumber(stats.accounts)} />
			<StatCard
				class="col-span-2"
				label={`Media files · ${formatBytes(stats.mediaBytes)}`}
				value={formatNumber(stats.mediaFiles)}
			/>
		</div>
	</section>
</div>
