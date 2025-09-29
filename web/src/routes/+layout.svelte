<script lang="ts">
	import '../app.css';
	import favicon from '$lib/assets/favicon.svg';
	import user from '$lib/user.svelte';
	import { Toaster } from 'svelte-sonner';
	$inspect(user);
	let { children } = $props();
</script>

<svelte:head>
	<link rel="icon" href={favicon} />
</svelte:head>

<Toaster />

{#if user.status === 'loading'}
	<div class="flex h-screen items-center justify-center">
		<div class="h-32 w-32 animate-spin rounded-full border-b-2 border-t-2 border-gray-900">
			loading...
		</div>
	</div>
{:else}
	{@render children?.()}
{/if}
