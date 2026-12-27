<script lang="ts">
	import { resolve } from '$app/paths';
	import LogIn from '@lucide/svelte/icons/log-in';
	import { authClient } from '#lib/auth-client.ts';
	import { OIDC_PROVIDER_ID } from '#lib/auth-provider.ts';
	import Logo from '#lib/components/logo.svelte';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import type { PageProps } from './$types';

	let { data }: PageProps = $props();

	let starting = $state(false);
	let startFailed = $state(false);

	async function signIn() {
		starting = true;
		startFailed = false;
		try {
			const { error } = await authClient.signIn.social({
				provider: OIDC_PROVIDER_ID,
				callbackURL: data.redirectTo,
				errorCallbackURL: `${resolve('/login')}?error=1`
			});
			startFailed = error !== null;
		} catch {
			startFailed = true;
		}
		if (startFailed) starting = false;
	}
</script>

<svelte:head>
	<title>Sign in · Tweetstash</title>
</svelte:head>

<!-- Going back from the identity provider can restore this page with the button still disabled. -->
<svelte:window onpageshow={() => (starting = false)} />

<div class="flex min-h-dvh items-center justify-center px-4 py-10">
	<main class="flex w-full max-w-80 flex-col gap-6">
		<Logo class="size-10" />
		<div class="flex flex-col gap-2">
			<h1 class="text-2xl font-semibold">Tweetstash</h1>
			<p class="text-sm text-muted-foreground">Sign in to browse your tweet archive.</p>
		</div>
		{#if data.failed || startFailed}
			<Alert.Root variant="destructive">
				<Alert.Title>Sign-in did not complete</Alert.Title>
				<Alert.Description>Please try again.</Alert.Description>
			</Alert.Root>
		{/if}
		<Button onclick={signIn} disabled={starting} class="w-full">
			{#if starting}<Spinner aria-hidden="true" />{:else}<LogIn aria-hidden="true" />{/if}
			Sign in
		</Button>
		<footer class="flex gap-4 text-xs text-muted-foreground">
			<a
				class="hover:text-foreground pointer-coarse:py-3"
				href="https://legal.kaufmann.dev/imprint?site=tweets.kaufmann.dev"
			>
				Imprint
			</a>
			<a
				class="hover:text-foreground pointer-coarse:py-3"
				href="https://legal.kaufmann.dev/privacy?site=tweets.kaufmann.dev"
			>
				Privacy
			</a>
		</footer>
	</main>
</div>
