<script lang="ts">
	import { goto } from '$app/navigation';
	import AppSidebar from '$lib/components/dashboard/app-sidebar.svelte';
	import SiteHeader from '$lib/components/dashboard/site-header.svelte';
	import * as Sidebar from '$lib/components/ui/sidebar/index.js';
	import user from '$lib/user.svelte';
	import { toast } from 'svelte-sonner';
	import type { LayoutProps } from './$types';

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
	<Sidebar.Provider
		style="--sidebar-width: calc(var(--spacing) * 72); --header-height: calc(var(--spacing) * 12);"
	>
		<AppSidebar variant="inset" />
		<Sidebar.Inset>
			<SiteHeader />
			<div class="flex flex-1 flex-col">
				<div class="@container/main flex flex-1 flex-col gap-2">
					<div class="flex flex-col gap-4 py-4 md:gap-6 md:py-6">
						{@render children()}
					</div>
				</div>
			</div>
		</Sidebar.Inset>
	</Sidebar.Provider>
{/if}
