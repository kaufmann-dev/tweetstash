import { drizzle } from 'drizzle-orm/postgres-js';
import { describe, expect, it, vi } from 'vitest';

vi.mock('#lib/server/db/index.ts', () => ({ db: drizzle.mock() }));
vi.mock('#lib/server/storage.ts', () => ({ mediaDir: '/nonexistent' }));

const { tweetUpdateSet } = await import('./apply.ts');

describe('tweetUpdateSet', () => {
	it('updates the stored columns but not the key or generated ones', () => {
		const columns = Object.keys(tweetUpdateSet);
		expect(columns).toEqual(expect.arrayContaining(['text', 'favoriteCount', 'deletedAt', 'raw']));
		expect(columns).not.toContain('id');
		expect(columns).not.toContain('quotedStatusId');
	});
});
