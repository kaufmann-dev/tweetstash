<script lang="ts">
	export interface Bar {
		key: string;
		/** Read by screen readers and shown as the tooltip, e.g. "Mar 2021: 412 tweets". */
		label: string;
		value: number;
		/** Axis label below the bar; leave empty for bars without one. */
		tick?: string;
		/** A label that is left out on phones, where a long axis has no room for all of them. */
		minor?: boolean;
		href?: string;
	}

	let { bars, label }: { bars: Bar[]; label: string } = $props();

	const gap = $derived(bars.length > 24 ? 'gap-px' : 'gap-1');
	const max = $derived(Math.max(1, ...bars.map((bar) => bar.value)));
</script>

<div class="rounded-lg bg-card p-4">
	<ol class={['flex h-32 items-end', gap]} aria-label={label}>
		{#each bars as bar (bar.key)}
			<li class="flex h-full min-w-0 flex-1 items-end" title={bar.label}>
				<svelte:element
					this={bar.href ? 'a' : 'div'}
					href={bar.href}
					class={['block w-full rounded-t-xs bg-muted-foreground', bar.href && 'hover:bg-primary']}
					style:height={`${(bar.value / max) * 100}%`}
					style:min-height={bar.value > 0 ? '2px' : '0'}
				>
					<span class="sr-only">{bar.label}</span>
				</svelte:element>
			</li>
		{/each}
	</ol>
	<div class={['mt-2 flex text-xs text-muted-foreground tabular-nums', gap]} aria-hidden="true">
		{#each bars as bar (bar.key)}
			<span class={['h-4 min-w-0 flex-1 whitespace-nowrap', bar.minor && 'max-sm:invisible']}>
				{bar.tick ?? ''}
			</span>
		{/each}
	</div>
</div>
