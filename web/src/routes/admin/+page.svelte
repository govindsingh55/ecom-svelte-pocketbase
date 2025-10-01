<script lang="ts">
	import ChartAreaInteractive from '$lib/components/dashboard/chart-area-interactive.svelte';
	import DataTable from '$lib/components/dashboard/data-table.svelte';
	import SectionCards from '$lib/components/dashboard/section-cards.svelte';
	import type { PageProps } from './$types';
	import fakedata from './data.js';
	import SeedCollections from '$lib/components/dashboard/seed-collections.svelte';

	let { data }: PageProps = $props();
</script>

<div class="px-4 lg:px-6">
	<SeedCollections />
</div>
<SectionCards />
<div class="px-4 lg:px-6">
	<ChartAreaInteractive />
</div>
<DataTable data={fakedata} />
