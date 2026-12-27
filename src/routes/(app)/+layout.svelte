<script lang="ts">
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import { toggleMode } from 'mode-watcher';
	import LogOut from '@lucide/svelte/icons/log-out';
	import Moon from '@lucide/svelte/icons/moon';
	import Sun from '@lucide/svelte/icons/sun';
	import { authClient } from '#lib/auth-client.ts';
	import Logo from '#lib/components/logo.svelte';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';
	import type { LayoutProps } from './$types';

	let { children, data }: LayoutProps = $props();

	const links = [
		{ href: resolve('/(app)'), label: 'Tweets' },
		{ href: resolve('/(app)/stats'), label: 'Stats' },
		{ href: resolve('/(app)/import'), label: 'Import' },
		{ href: resolve('/(app)/export'), label: 'Export' }
	];

	let signingOut = $state(false);

	async function signOut() {
		signingOut = true;
		try {
			await authClient.signOut({ callbackURL: resolve('/login') });
		} finally {
			signingOut = false;
		}
	}
</script>

<div class="min-h-dvh">
	<header class="sticky top-0 z-10 bg-background">
		<div class="mx-auto flex h-14 max-w-2xl items-center justify-between gap-2 px-4">
			<a
				href={resolve('/(app)')}
				class="mr-2 hidden items-center gap-2 rounded-md font-semibold sm:flex"
			>
				<Logo class="size-5" />
				Tweetstash
			</a>
			<nav class="flex flex-1 items-center sm:gap-1" aria-label="Main">
				{#each links as link (link.href)}
					<Button
						href={link.href}
						variant="ghost"
						size="sm"
						class="aria-[current=page]:bg-muted aria-[current=page]:font-semibold aria-[current=page]:text-foreground max-sm:px-2 max-[23rem]:px-1.5"
						aria-current={page.url.pathname === link.href ? 'page' : undefined}
					>
						{link.label}
					</Button>
				{/each}
			</nav>
			<div class="-mr-1.5 flex items-center pointer-coarse:-mr-3">
				<Button
					variant="ghost"
					size="icon-sm"
					class="pointer-coarse:max-[23rem]:w-9"
					onclick={toggleMode}
					title="Toggle dark mode"
				>
					<Sun class="dark:hidden" aria-hidden="true" />
					<Moon class="hidden dark:block" aria-hidden="true" />
					<span class="sr-only">Toggle dark mode</span>
				</Button>
				<Button
					variant="ghost"
					size="icon-sm"
					class="pointer-coarse:max-[23rem]:w-9"
					onclick={signOut}
					disabled={signingOut}
					title={`Sign out ${data.user.email}`}
				>
					<LogOut aria-hidden="true" />
					<span class="sr-only">Sign out</span>
				</Button>
			</div>
		</div>
	</header>

	<main class="mx-auto max-w-2xl px-4 pt-4 pb-10">
		<svelte:boundary>
			{@render children()}

			{#snippet pending()}
				<div class="flex flex-col gap-2" aria-busy="true" aria-label="Loading">
					<Skeleton class="h-10 w-full" />
					<Skeleton class="h-32 w-full rounded-lg" />
					<Skeleton class="h-32 w-full rounded-lg" />
				</div>
			{/snippet}

			{#snippet failed(error, reset)}
				<Alert.Root variant="destructive">
					<Alert.Title>This page could not be loaded</Alert.Title>
					<Alert.Description>
						<p>
							{(error as App.Error | undefined)?.message ?? 'Check your connection and try again.'}
						</p>
						<Button variant="secondary" class="mt-3" onclick={reset}>Try again</Button>
					</Alert.Description>
				</Alert.Root>
			{/snippet}
		</svelte:boundary>
	</main>
</div>
