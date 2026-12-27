<script lang="ts">
	import type { SVGAttributes } from 'svelte/elements';

	let props: SVGAttributes<SVGSVGElement> = $props();
</script>

<!-- The mark from assets/favicon.svg, inline so that it follows the app's theme. -->
<svg
	viewBox="0 0 32 32"
	fill="none"
	stroke="currentColor"
	stroke-width="3"
	aria-hidden="true"
	{...props}
>
	<path d="M13.5 3L9.5 29M23.5 3L19.5 29M3.5 11H29M3 21H28.5" />
</svg>
