<script lang="ts">
	import type { LayoutProps } from './$types';
	import BottomNavBar from './_components/bottom-nav-bar.svelte';
	import TopNavBar from './_components/top-nav-bar.svelte';
	let { data, children }: LayoutProps = $props();
</script>

<TopNavBar />
{@render children()}
<BottomNavBar />
