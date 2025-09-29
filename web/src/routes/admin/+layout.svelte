<script lang="ts">
	import type { LayoutProps } from './$types';
	import user from '$lib/user.svelte';
	import { goto } from '$app/navigation';
	import { toast } from 'svelte-sonner';
	let { data, children }: LayoutProps = $props();

	let loading = $state(true);

	$effect.pre(() => {
		if (!user.authStore.isValid || !user.authStore.isSuperuser) {
			user.logout().finally(() => {
				toast.error('You are not authorized to access this page');
				goto('/admin/login');
			});
		}
		if (user.authStore.isValid && user.authStore.isSuperuser) {
		}
		loading = false;
	});
</script>

{#if loading}
	<div class="flex h-screen w-screen items-center justify-center">
		<div class="border-primary h-10 w-10 animate-spin rounded-full border-b-2 border-t-2"></div>
	</div>
{:else}
	{@render children()}
{/if}
