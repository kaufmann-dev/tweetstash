<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import Logo from '#lib/components/logo.svelte';
	import { Button } from '#lib/components/ui/button/index.js';

	const messages: Record<number, { title: string; description: string }> = {
		401: {
			title: 'Sign-in required',
			description: 'Your session has ended. Sign in again to continue.'
		},
		403: {
			title: 'Access denied',
			description: 'You do not have permission to open this page.'
		},
		404: {
			title: 'Page not found',
			description: 'This page does not exist. Check the address or go back to your tweets.'
		},
		500: {
			title: 'Something went wrong',
			description: 'The server ran into a problem. Please try again in a moment.'
		}
	};

	const message = $derived(
		messages[page.status] ??
			(page.status >= 500
				? messages[500]
				: { title: 'Request failed', description: 'This request could not be completed.' })
	);
</script>

<svelte:head>
	<title>{message.title} · Tweetstash</title>
</svelte:head>

<div class="flex min-h-dvh items-center justify-center px-4 py-10">
	<main class="flex w-full max-w-80 flex-col gap-6">
		<Logo class="size-10" />
		<div class="flex flex-col gap-2">
			<p class="text-xs text-muted-foreground tabular-nums">Error {page.status}</p>
			<h1 class="text-2xl font-semibold">{message.title}</h1>
			<p class="text-sm text-muted-foreground">{message.description}</p>
		</div>
		{#if page.status === 401}
			<Button href={resolve('/login')} class="w-full">Sign in</Button>
		{:else}
			<Button href={resolve('/(app)')} class="w-full">Back to tweets</Button>
		{/if}
	</main>
</div>
