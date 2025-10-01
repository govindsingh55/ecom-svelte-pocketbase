/* eslint-disable svelte/no-navigation-without-resolve */
import { goto } from '$app/navigation';
import client from '$lib/pb';
import { ClientResponseError, type BaseAuthStore } from 'pocketbase';
import type PocketBase from 'pocketbase';

class User {
	private client: PocketBase;
	public status: 'loading' | 'authenticated' | 'unauthenticated' | 'error' = $state('loading');
	public authStore: BaseAuthStore = $state(client.authStore);
	public isSuperuser: boolean = $state(false);
	public error: Error | null = $state(null);
	public message: string | null = $state(null);
	public collection: string | null = $state(null);

	constructor(client: PocketBase) {
		this.client = client;
		this.authRefresh();
	}

	async login(args: {
		email: string;
		password: string;
		collection?: string;
	}): Promise<Error | null> {
		try {
			await this.client
				.collection(args.collection || 'users')
				.authWithPassword(args.email, args.password);
			this.status = 'authenticated';
			if (args.collection) {
				this.collection = args.collection;
			}
			return null;
		} catch (error) {
			console.error(error);
			if (error instanceof ClientResponseError) {
				this.status = 'error';
				this.error = error as Error;
				this.message = error.message;
			}
			return error as Error;
		}
	}

	async logout() {
		try {
			await this.authStore.clear();
			this.status = 'unauthenticated';
			return null;
		} catch (error) {
			console.error(error);
			if (error instanceof ClientResponseError) {
				this.status = 'error';
				this.error = error as Error;
				this.message = error.message;
			}
			return error as Error;
		}
	}

	async authRefresh() {
		try {
			await this.client
				.collection(this.client.authStore.record?.collectionName || 'users')
				.authRefresh();
			this.status = 'authenticated';
		} catch (error) {
			console.error(error);
			if (error instanceof ClientResponseError && error.status === 401) {
				this.status = 'unauthenticated';
				this.authStore.clear();
				if (location.pathname.includes('/admin')) {
					goto('/admin/login');
				} else {
					goto('/login');
				}
			}
		}
	}
}

export default new User(client);
