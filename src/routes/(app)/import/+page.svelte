<script lang="ts">
	import { onDestroy } from 'svelte';
	import RefreshCw from '@lucide/svelte/icons/refresh-cw';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Badge } from '#lib/components/ui/badge/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import * as Field from '#lib/components/ui/field/index.js';
	import { Input } from '#lib/components/ui/input/index.js';
	import { Progress } from '#lib/components/ui/progress/index.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import { formatBytes, formatDateTime, formatNumber } from '#lib/format.ts';
	import { fetchImportRun, uploadForImport, type ImportRunStatus } from '#lib/upload.ts';
	import { getArchiveStats, getImportRuns } from '../data.remote';

	const runs = $derived(await getImportRuns());

	let files = $state<FileList | undefined>();
	const file = $derived(files?.[0]);
	let phase = $state<'idle' | 'uploading' | 'importing' | 'finished'>('idle');
	let uploaded = $state(0);
	let run = $state<ImportRunStatus | null>(null);
	let failure = $state<string | null>(null);
	let destroyed = false;

	onDestroy(() => {
		destroyed = true;
	});

	async function watch(id: string) {
		while (!destroyed) {
			try {
				run = await fetchImportRun(id);
			} catch (error) {
				// The import goes on without the browser, so a dropped connection only delays the progress.
				if (!(error instanceof TypeError)) throw error;
			}
			if (run?.status === 'done' || run?.status === 'failed') break;
			await new Promise((resolve) => setTimeout(resolve, 1500));
		}
	}

	async function start(event: SubmitEvent) {
		event.preventDefault();
		if (!file) return;
		phase = 'uploading';
		uploaded = 0;
		run = null;
		failure = null;
		try {
			run = await uploadForImport(file, (fraction) => (uploaded = fraction));
			phase = 'importing';
			await watch(run.id);
		} catch (error) {
			failure = error instanceof Error ? error.message : 'The upload failed.';
		} finally {
			phase = 'finished';
			void getImportRuns().refresh();
			void getArchiveStats().refresh();
		}
	}

	const busy = $derived(phase === 'uploading' || phase === 'importing');
	const statusLabels = {
		uploading: 'Uploading',
		running: 'Importing',
		done: 'Done',
		failed: 'Failed'
	};
	const statusVariants = {
		uploading: 'secondary',
		running: 'info',
		done: 'success',
		failed: 'destructive'
	} as const;
</script>

<div class="flex flex-col gap-10">
	<form class="flex flex-col gap-6 rounded-xl bg-card p-6" onsubmit={start}>
		<div class="flex flex-col gap-2">
			<h1 class="text-lg font-semibold">Import</h1>
			<p class="text-sm text-muted-foreground">
				Upload the zip from X (Settings → Your account → Download an archive of your data), or a
				Tweetstash export to restore a backup. Tweets are merged by id; nothing in your archive is
				removed.
			</p>
		</div>

		<Field.Field>
			<Field.Label for="archive">Archive zip</Field.Label>
			<Input id="archive" type="file" accept=".zip,application/zip" bind:files disabled={busy} />
			{#if file}
				<Field.Description class="text-xs">
					{file.name} · {formatBytes(file.size)}
				</Field.Description>
			{/if}
		</Field.Field>

		{#if phase === 'uploading'}
			<div class="flex flex-col gap-2" aria-live="polite">
				<Progress value={Math.round(uploaded * 100)} aria-label="Upload progress" />
				<p class="text-xs text-muted-foreground tabular-nums">
					Uploading… {Math.round(uploaded * 100)}%
				</p>
			</div>
		{:else if phase === 'importing' && run}
			<p class="text-sm text-muted-foreground tabular-nums" aria-live="polite">
				Importing… {formatNumber(run.tweetsAdded)} tweets added, {formatNumber(run.tweetsUpdated)} updated,
				{formatNumber(run.mediaAdded)} media files stored.
			</p>
		{:else if phase === 'finished'}
			{#if failure || run?.status === 'failed'}
				<Alert.Root variant="destructive">
					<Alert.Title>Import failed</Alert.Title>
					<Alert.Description>{failure ?? run?.error}</Alert.Description>
				</Alert.Root>
			{:else if run?.status === 'done'}
				<Alert.Root variant="success">
					<Alert.Title>Import finished</Alert.Title>
					<Alert.Description>
						{formatNumber(run.tweetsAdded)} tweets added, {formatNumber(run.tweetsUpdated)} updated,
						{formatNumber(run.mediaAdded)} media files stored.
					</Alert.Description>
				</Alert.Root>
			{/if}
		{/if}

		<Button type="submit" class="self-end max-sm:self-stretch" disabled={!file || busy}>
			{#if busy}<Spinner aria-hidden="true" />{/if}
			Upload and import
		</Button>
	</form>

	<section class="flex flex-col gap-3" aria-labelledby="recent-imports">
		<div class="flex items-center justify-between gap-2">
			<h2 id="recent-imports" class="text-base font-semibold">Recent imports</h2>
			<Button
				variant="ghost"
				size="icon-sm"
				class="-mr-1.5 pointer-coarse:-mr-3"
				title="Refresh"
				onclick={() => getImportRuns().refresh()}
			>
				<RefreshCw aria-hidden="true" />
				<span class="sr-only">Refresh</span>
			</Button>
		</div>
		{#if runs.length === 0}
			<Empty.Root>
				<Empty.Description>Nothing has been imported yet.</Empty.Description>
			</Empty.Root>
		{:else}
			<ul class="flex flex-col gap-2">
				{#each runs as item (item.id)}
					<li class="flex items-start justify-between gap-3 rounded-lg bg-card p-4">
						<div class="flex min-w-0 flex-col gap-1">
							<p class="truncate text-sm font-medium" title={item.fileName}>{item.fileName}</p>
							<p class="text-xs text-muted-foreground">
								{item.kind === 'bundle'
									? 'Tweetstash export'
									: item.kind === 'twitter-archive'
										? 'Twitter archive'
										: formatBytes(item.size)} · {formatDateTime(item.startedAt)}
							</p>
							<p class="text-xs text-muted-foreground tabular-nums">
								{formatNumber(item.tweetsAdded)} added · {formatNumber(item.tweetsUpdated)} updated ·
								{formatNumber(item.mediaAdded)} media
							</p>
							{#if item.error}
								<p class="text-xs break-words text-destructive">{item.error}</p>
							{/if}
						</div>
						<Badge variant={statusVariants[item.status]}>{statusLabels[item.status]}</Badge>
					</li>
				{/each}
			</ul>
		{/if}
	</section>
</div>
