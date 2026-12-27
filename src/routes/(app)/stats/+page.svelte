<script lang="ts">
	import { afterNavigate, goto } from '$app/navigation';
	import { resolve } from '$app/paths';
	import { page } from '$app/state';
	import BarChart, { type Bar } from '#lib/components/bar-chart.svelte';
	import StatCard from '#lib/components/stat-card.svelte';
	import TweetCard from '#lib/components/tweet-card.svelte';
	import * as Alert from '#lib/components/ui/alert/index.js';
	import { Button } from '#lib/components/ui/button/index.js';
	import * as Empty from '#lib/components/ui/empty/index.js';
	import * as NativeSelect from '#lib/components/ui/native-select/index.js';
	import { Skeleton } from '#lib/components/ui/skeleton/index.js';
	import { Spinner } from '#lib/components/ui/spinner/index.js';
	import { fetchFresh } from '#lib/fetch-fresh.ts';
	import { formatDay, formatMonth, formatNumber, lastDayOfMonth } from '#lib/format.ts';
	import { DEFAULT_FILTERS, filtersToParams, type TweetFilters } from '#lib/tweet-filters.ts';
	import type { AccountOption, NamedTotal, TweetStats } from '#lib/tweet-types.ts';
	import { getAccounts, getTweetStats } from '../data.remote';

	const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

	const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
	const account = $derived(page.url.searchParams.get('account') ?? '');

	// Loaded per navigation, like the timeline; see the note there.
	let stats = $state.raw<TweetStats | null>(null);
	let accounts = $state.raw<AccountOption[]>([]);
	let loading = $state(true);
	let loadFailed = $state(false);
	let latestLoad = 0;

	async function load() {
		const current = ++latestLoad;
		loading = true;
		loadFailed = false;
		try {
			const [nextStats, accountList] = await Promise.all([
				fetchFresh(getTweetStats({ account, timeZone })),
				fetchFresh(getAccounts())
			]);
			if (current !== latestLoad) return;
			stats = nextStats;
			accounts = accountList;
		} catch {
			if (current === latestLoad) loadFailed = true;
		} finally {
			if (current === latestLoad) loading = false;
		}
	}

	afterNavigate(() => void load());

	function selectAccount(id: string) {
		return goto(resolve(id ? `stats?account=${encodeURIComponent(id)}` : '/(app)/stats'));
	}

	/** Link to the timeline with the stats page's account plus the given filters. */
	function timeline(patch: Partial<TweetFilters>) {
		const query = filtersToParams({ ...DEFAULT_FILTERS, account, ...patch }).toString();
		return query ? resolve(`?${query}`) : resolve('/(app)');
	}

	function tweetCount(total: number) {
		return `${formatNumber(total)} ${total === 1 ? 'tweet' : 'tweets'}`;
	}

	const summary = $derived(
		stats
			? [
					{ label: 'Tweets', value: formatNumber(stats.tweets) },
					{ label: 'Original tweets', value: formatNumber(stats.originals) },
					{ label: 'Replies', value: formatNumber(stats.replies) },
					{ label: 'Retweets', value: formatNumber(stats.retweets) },
					{ label: 'Quotes', value: formatNumber(stats.quotes) },
					{ label: 'With media', value: formatNumber(stats.withMedia) },
					{ label: 'Likes received', value: formatNumber(stats.likes) },
					{ label: 'Retweets received', value: formatNumber(stats.retweeted) },
					{ label: 'Days with tweets', value: formatNumber(stats.activeDays) },
					{
						label: 'Tweets per active day',
						value: stats.activeDays > 0 ? (stats.tweets / stats.activeDays).toFixed(1) : '0'
					}
				]
			: []
	);

	const monthBars = $derived<Bar[]>(
		(stats?.months ?? []).map(({ month, total }) => ({
			key: month,
			label: `${formatMonth(month)}: ${tweetCount(total)}`,
			value: total,
			tick: month.endsWith('-01') ? month.slice(0, 4) : undefined,
			minor: (stats?.months.length ?? 0) > 120 && Number(month.slice(0, 4)) % 2 === 1,
			href: timeline({ from: `${month}-01`, to: lastDayOfMonth(month) })
		}))
	);
	const hourBars = $derived<Bar[]>(
		(stats?.hours ?? []).map((total, hour) => ({
			key: String(hour),
			label: `${String(hour).padStart(2, '0')}:00–${String(hour).padStart(2, '0')}:59: ${tweetCount(total)}`,
			value: total,
			tick: hour % 6 === 0 ? String(hour).padStart(2, '0') : undefined
		}))
	);
	const weekdayBars = $derived<Bar[]>(
		(stats?.weekdays ?? []).map((total, index) => ({
			key: WEEKDAYS[index] ?? String(index),
			label: `${WEEKDAYS[index]}: ${tweetCount(total)}`,
			value: total,
			tick: WEEKDAYS[index]
		}))
	);
</script>

{#snippet heading(title: string, details = '')}
	<div class="flex flex-wrap items-baseline gap-x-2">
		<h2 class="text-base font-semibold">{title}</h2>
		{#if details}<p class="text-xs text-muted-foreground">{details}</p>{/if}
	</div>
{/snippet}

{#snippet ranking(title: string, rows: NamedTotal[], prefix: string)}
	{@const max = Math.max(1, ...rows.map((row) => row.total))}
	<section class="flex min-w-0 flex-col gap-3">
		{@render heading(title)}
		<ol class="flex flex-col gap-3 rounded-lg bg-card p-4 text-sm">
			{#each rows as row (row.name)}
				<li class="flex flex-col gap-1.5">
					<div class="flex items-baseline justify-between gap-3">
						<span class="truncate font-medium">{prefix}{row.name}</span>
						<span class="shrink-0 text-xs text-muted-foreground tabular-nums">
							{formatNumber(row.total)}
						</span>
					</div>
					<div class="h-1.5 rounded-full bg-muted" aria-hidden="true">
						<div
							class="h-full rounded-full bg-muted-foreground"
							style:width={`${(row.total / max) * 100}%`}
						></div>
					</div>
				</li>
			{/each}
		</ol>
	</section>
{/snippet}

<div class="flex flex-col gap-10">
	<div class="flex items-center gap-2">
		<NativeSelect.Root
			class="min-w-0 flex-1"
			aria-label="Account"
			value={account}
			onchange={(event) => selectAccount(event.currentTarget.value)}
		>
			<NativeSelect.Option value="">All accounts</NativeSelect.Option>
			{#each accounts as option (option.id)}
				<NativeSelect.Option value={option.id}>
					@{option.username} · {formatNumber(option.tweets)}
				</NativeSelect.Option>
			{/each}
		</NativeSelect.Root>
		{#if loading}<Spinner class="shrink-0" aria-label="Loading" />{/if}
	</div>

	{#if loadFailed}
		<Alert.Root variant="destructive">
			<Alert.Title>Stats could not be loaded</Alert.Title>
			<Alert.Description>
				<p>Check your connection and try again.</p>
				<Button variant="secondary" class="mt-3" onclick={load}>Try again</Button>
			</Alert.Description>
		</Alert.Root>
	{/if}

	{#if !stats}
		{#if loading}
			<div class="flex flex-col gap-3" aria-hidden="true">
				<Skeleton class="h-40 w-full rounded-lg" />
				<Skeleton class="h-48 w-full rounded-lg" />
				<Skeleton class="h-48 w-full rounded-lg" />
			</div>
		{/if}
	{:else if stats.tweets === 0}
		<Empty.Root>
			<Empty.Description>No tweets to count yet.</Empty.Description>
		</Empty.Root>
	{:else}
		<section class="flex flex-col gap-3">
			{@render heading(
				'Overview',
				stats.months.length > 0
					? `${formatMonth(stats.months[0]?.month ?? '')} – ${formatMonth(stats.months.at(-1)?.month ?? '')}`
					: ''
			)}
			<div class="grid grid-cols-2 gap-3 sm:grid-cols-4">
				{#each summary as item (item.label)}
					<StatCard label={item.label} value={item.value} />
				{/each}
				{#if stats.busiestDay}
					<StatCard
						class="col-span-2"
						label={`Busiest day · ${tweetCount(stats.busiestDay.total)}`}
						value={formatDay(stats.busiestDay.day)}
						href={timeline({ from: stats.busiestDay.day, to: stats.busiestDay.day })}
					/>
				{/if}
			</div>
		</section>

		<section class="flex flex-col gap-3">
			{@render heading('Tweets per month', 'Select a month to open its tweets.')}
			<BarChart bars={monthBars} label="Tweets per month" />
		</section>

		<div class="grid gap-x-3 gap-y-10 sm:grid-cols-2">
			<section class="flex min-w-0 flex-col gap-3">
				{@render heading('Time of day', 'Hours in your time zone.')}
				<BarChart bars={hourBars} label="Tweets per hour of day" />
			</section>
			<section class="flex min-w-0 flex-col gap-3">
				{@render heading('Day of week')}
				<BarChart bars={weekdayBars} label="Tweets per day of week" />
			</section>
		</div>

		{#if stats.repliedTo.length > 0 || stats.clients.length > 0}
			<div class="grid gap-x-3 gap-y-10 sm:grid-cols-2">
				{#if stats.repliedTo.length > 0}
					{@render ranking('Most replied to', stats.repliedTo, '@')}
				{/if}
				{#if stats.clients.length > 0}
					{@render ranking('Posted from', stats.clients, '')}
				{/if}
			</div>
		{/if}

		{#if stats.topLiked.length > 0}
			<section class="flex flex-col gap-3">
				<div class="flex items-center justify-between gap-2">
					{@render heading('Most liked')}
					<Button variant="secondary" size="sm" href={timeline({ sort: 'likes' })}>See all</Button>
				</div>
				<div class="flex flex-col gap-2">
					{#each stats.topLiked as tweet (tweet.id)}
						<TweetCard {tweet} />
					{/each}
				</div>
			</section>
		{/if}
	{/if}
</div>
