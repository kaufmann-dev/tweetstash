<script lang="ts">
	import type { ClassValue } from 'svelte/elements';

	let {
		label,
		value,
		href,
		class: className
	}: { label: string; value: string; href?: string; class?: ClassValue } = $props();
</script>

<!-- The figure stands first, so that figures side by side line up when a label wraps. -->
<svelte:element
	this={href ? 'a' : 'div'}
	{href}
	class={[
		'flex min-w-0 flex-col gap-1 rounded-lg bg-card p-4',
		href && 'hover:bg-linear-to-r hover:from-muted hover:to-muted',
		className
	]}
>
	<!-- Seven digits do not fit in the narrowest card at full size. -->
	<span
		class={[
			'font-medium whitespace-nowrap tabular-nums',
			value.length > 7 && !href ? 'text-xl leading-9' : 'text-3xl'
		]}
	>
		{value}
	</span>
	<span class="text-xs text-muted-foreground">{label}</span>
</svelte:element>
