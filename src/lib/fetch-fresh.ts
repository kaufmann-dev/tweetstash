import type { RemoteQuery } from '$app/server';

/**
 * Asks the server for a query's result. A plain `await` outside a component can return the previous
 * result, even a failure, because SvelteKit caches it until the browser collects the garbage.
 */
export async function fetchFresh<T>(query: RemoteQuery<T>): Promise<T> {
	await query.refresh();
	return query;
}
