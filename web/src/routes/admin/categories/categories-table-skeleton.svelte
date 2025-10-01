<script lang="ts">
	import { Skeleton } from "$lib/components/ui/skeleton/index.js";
	import * as Table from "$lib/components/ui/table/index.js";
	
	const skeletonClass = "bg-muted";
</script>

<div class="flex w-full flex-col gap-4">
	<!-- Toolbar Skeleton -->
	<div class="flex items-center justify-between">
		<div class="flex flex-1 items-center gap-2">
			<Skeleton class="{skeletonClass} h-8 w-[150px] lg:w-[250px]" />
			<Skeleton class="{skeletonClass} h-8 w-[130px]" />
		</div>
		<div class="flex items-center gap-2">
			<Skeleton class="{skeletonClass} h-8 w-[140px] lg:w-[180px]" />
			<Skeleton class="{skeletonClass} h-8 w-[100px] lg:w-[120px]" />
		</div>
	</div>

	<!-- Table Skeleton -->
	<div class="overflow-hidden rounded-lg border">
		<Table.Root>
			<Table.Header class="bg-muted">
				<Table.Row>
					<Table.Head class="w-12">
						<Skeleton class="{skeletonClass} h-4 w-4" />
					</Table.Head>
					<Table.Head class="font-bold">
						<Skeleton class="{skeletonClass} h-4 w-32" />
					</Table.Head>
					<Table.Head class="font-bold">
						<Skeleton class="{skeletonClass} h-4 w-16" />
					</Table.Head>
					<Table.Head class="font-bold">
						<div class="flex justify-end">
							<Skeleton class="{skeletonClass} h-4 w-16" />
						</div>
					</Table.Head>
					<Table.Head class="font-bold">
						<div class="flex justify-end">
							<Skeleton class="{skeletonClass} h-4 w-16" />
						</div>
					</Table.Head>
					<Table.Head class="font-bold">
						<div class="flex justify-end">
							<Skeleton class="{skeletonClass} h-4 w-4" />
						</div>
					</Table.Head>
				</Table.Row>
			</Table.Header>
			<Table.Body>
				{#each Array(5) as _, i (i)}
					<Table.Row>
						<Table.Cell>
							<Skeleton class="{skeletonClass} h-4 w-4" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton class="{skeletonClass} h-4 w-40" />
						</Table.Cell>
						<Table.Cell>
							<Skeleton class="{skeletonClass} h-6 w-20 rounded-full" />
						</Table.Cell>
						<Table.Cell>
							<div class="flex justify-end">
								<Skeleton class="{skeletonClass} h-4 w-24" />
							</div>
						</Table.Cell>
						<Table.Cell>
							<div class="flex justify-end">
								<Skeleton class="{skeletonClass} h-4 w-24" />
							</div>
						</Table.Cell>
						<Table.Cell>
							<div class="flex justify-end">
								<Skeleton class="{skeletonClass} h-8 w-8 rounded-md" />
							</div>
						</Table.Cell>
					</Table.Row>
				{/each}
			</Table.Body>
		</Table.Root>
	</div>

	<!-- Pagination Skeleton -->
	<div class="flex items-center justify-between px-4 lg:px-6">
		<div class="text-muted-foreground hidden flex-1 text-sm lg:flex">
			<Skeleton class="{skeletonClass} h-4 w-32" />
		</div>
		<div class="flex w-full items-center gap-8 lg:w-fit">
			<div class="hidden items-center gap-2 lg:flex">
				<Skeleton class="{skeletonClass} h-4 w-24" />
				<Skeleton class="{skeletonClass} h-8 w-20" />
			</div>
			<Skeleton class="{skeletonClass} h-4 w-24" />
			<div class="ml-auto flex items-center gap-2 lg:ml-0">
				<Skeleton class="{skeletonClass} hidden size-8 lg:flex" />
				<Skeleton class="{skeletonClass} size-8" />
				<Skeleton class="{skeletonClass} size-8" />
				<Skeleton class="{skeletonClass} hidden size-8 lg:flex" />
			</div>
		</div>
	</div>
</div>

