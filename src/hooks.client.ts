import type { HandleClientError } from '@sveltejs/kit/hooks';

/** Sessions end after seven days, also in an open tab. A reload lets the server ask for sign-in. */
export const handleError: HandleClientError = ({ kind, error }) => {
	if (kind === 'app' && error.status === 401) location.reload();
};
