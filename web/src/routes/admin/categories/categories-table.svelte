<script lang="ts" module>
	import type { ColumnDef } from "@tanstack/table-core";
	import type { Category } from "./schema";
	import { renderComponent, renderSnippet } from "$lib/components/ui/data-table/index.js";
	import DataTableCheckbox from "$lib/components/dashboard/data-table-checkbox.svelte";
	import { createRawSnippet } from "svelte";

	export const columns: ColumnDef<Category>[] = [
		{
			id: "select",
			header: ({ table }) =>
				renderComponent(DataTableCheckbox, {
					checked: table.getIsAllPageRowsSelected(),
					indeterminate:
						table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected(),
					onCheckedChange: (value) => table.toggleAllPageRowsSelected(!!value),
					"aria-label": "Select all",
				}),
			cell: ({ row }) =>
				renderComponent(DataTableCheckbox, {
					checked: row.getIsSelected(),
					onCheckedChange: (value) => row.toggleSelected(!!value),
					"aria-label": "Select row",
				}),
			enableSorting: false,
			enableHiding: false,
		},
		{
			accessorKey: "title",
			header: "Category Name",
			enableHiding: false,
		},
	{
		accessorKey: "status",
		header: "Status",
	},
	{
		accessorKey: "created",
		header: () =>
			renderSnippet(
				createRawSnippet(() => ({
					render: () => '<div class="w-full text-right">Created</div>',
				}))
			),
	},
	{
		accessorKey: "updated",
		header: () =>
			renderSnippet(
				createRawSnippet(() => ({
					render: () => '<div class="w-full text-right">Updated</div>',
				}))
			),
	},
	{
		id: "actions",
		header: () =>
			renderSnippet(
				createRawSnippet(() => ({
					render: () => '<div class="w-full text-right"></div>',
				}))
			),
	},
	];
</script>

<script lang="ts">
	import {
		getCoreRowModel,
		getFacetedRowModel,
		getFacetedUniqueValues,
		getFilteredRowModel,
		getPaginationRowModel,
		getSortedRowModel,
		type ColumnFiltersState,
		type PaginationState,
		type Row,
		type RowSelectionState,
		type SortingState,
		type VisibilityState,
	} from "@tanstack/table-core";
	import { createSvelteTable } from "$lib/components/ui/data-table/data-table.svelte.js";
	import * as Table from "$lib/components/ui/table/index.js";
	import * as DropdownMenu from "$lib/components/ui/dropdown-menu/index.js";
	import { Button } from "$lib/components/ui/button/index.js";
	import * as Select from "$lib/components/ui/select/index.js";
	import { Label } from "$lib/components/ui/label/index.js";
	import { Badge } from "$lib/components/ui/badge/index.js";
	import { Input } from "$lib/components/ui/input/index.js";
	import { FlexRender } from "$lib/components/ui/data-table/index.js";
	import LayoutColumnsIcon from "@tabler/icons-svelte/icons/layout-columns";
	import ChevronDownIcon from "@tabler/icons-svelte/icons/chevron-down";
	import PlusIcon from "@tabler/icons-svelte/icons/plus";
	import ChevronsLeftIcon from "@tabler/icons-svelte/icons/chevrons-left";
	import ChevronLeftIcon from "@tabler/icons-svelte/icons/chevron-left";
	import ChevronRightIcon from "@tabler/icons-svelte/icons/chevron-right";
	import ChevronsRightIcon from "@tabler/icons-svelte/icons/chevrons-right";
	import DotsVerticalIcon from "@tabler/icons-svelte/icons/dots-vertical";
	import CircleCheckFilledIcon from "@tabler/icons-svelte/icons/circle-check-filled";
	import CircleXFilledIcon from "@tabler/icons-svelte/icons/circle-x-filled";
	import ClockIcon from "@tabler/icons-svelte/icons/clock";
	import LoaderIcon from "@tabler/icons-svelte/icons/loader";
	import SearchIcon from "@tabler/icons-svelte/icons/search";
	import { page } from "$app/stores";
	import { goto, invalidateAll } from "$app/navigation";

	let { data }: { data: Category[] } = $props();
	let pagination = $state<PaginationState>({ pageIndex: 0, pageSize: 10 });
	let sorting = $state<SortingState>([]);
	let columnFilters = $state<ColumnFiltersState>([]);
	let rowSelection = $state<RowSelectionState>({});
	let columnVisibility = $state<VisibilityState>({});

	const table = createSvelteTable({
		get data() {
			return data;
		},
		columns,
		state: {
			get pagination() {
				return pagination;
			},
			get sorting() {
				return sorting;
			},
			get columnVisibility() {
				return columnVisibility;
			},
			get rowSelection() {
				return rowSelection;
			},
			get columnFilters() {
				return columnFilters;
			},
		},
		getRowId: (row) => row.id,
		enableRowSelection: true,
		getCoreRowModel: getCoreRowModel(),
		getPaginationRowModel: getPaginationRowModel(),
		getSortedRowModel: getSortedRowModel(),
		getFacetedRowModel: getFacetedRowModel(),
		getFacetedUniqueValues: getFacetedUniqueValues(),
		getFilteredRowModel: getFilteredRowModel(),
		onPaginationChange: (updater) => {
			if (typeof updater === "function") {
				pagination = updater(pagination);
			} else {
				pagination = updater;
			}
		},
		onSortingChange: (updater) => {
			if (typeof updater === "function") {
				sorting = updater(sorting);
			} else {
				sorting = updater;
			}
		},
		onColumnFiltersChange: (updater) => {
			if (typeof updater === "function") {
				columnFilters = updater(columnFilters);
			} else {
				columnFilters = updater;
			}
		},
		onColumnVisibilityChange: (updater) => {
			if (typeof updater === "function") {
				columnVisibility = updater(columnVisibility);
			} else {
				columnVisibility = updater;
			}
		},
		onRowSelectionChange: (updater) => {
			if (typeof updater === "function") {
				rowSelection = updater(rowSelection);
			} else {
				rowSelection = updater;
			}
		},
	});

	// Search with debouncing - updates URL for server-side filtering
	let searchValue = $state<string>($page.url.searchParams.get("search") || "");
	let isSearching = $state<boolean>(false);
	let debounceTimer: ReturnType<typeof setTimeout>;

	// Sync search value with URL changes
	$effect(() => {
		const urlSearch = $page.url.searchParams.get("search") || "";
		if (searchValue !== urlSearch) {
			searchValue = urlSearch;
		}
	});

	function handleSearchInput(value: string) {
		searchValue = value;
		isSearching = true;
		clearTimeout(debounceTimer);
		debounceTimer = setTimeout(() => {
			updateSearchParam(value);
			isSearching = false;
		}, 300);
	}

	async function updateSearchParam(value: string) {
		const url = new URL($page.url);
		if (value) {
			url.searchParams.set("search", value);
		} else {
			url.searchParams.delete("search");
		}
		await goto(url.toString(), { keepFocus: true, noScroll: true, invalidateAll: true });
	}

	// Status filter with URL search params
	let statusFilter = $state<string>($page.url.searchParams.get("status") || "all");
	
	// Sync status filter with URL changes
	$effect(() => {
		const currentStatus = $page.url.searchParams.get("status") || "all";
		if (statusFilter !== currentStatus) {
			statusFilter = currentStatus;
		}
	});

	async function updateStatusFilter(newStatus: string) {
		const url = new URL($page.url);
		if (newStatus === "all") {
			url.searchParams.delete("status");
		} else {
			url.searchParams.set("status", newStatus);
		}
		await goto(url.toString(), { keepFocus: true, noScroll: true, invalidateAll: true });
	}

	function openCreateModal() {
		const url = new URL($page.url);
		// Preserve existing search and status params
		url.searchParams.set("modal", "create");
		goto(url.toString(), { replaceState: true, noScroll: true, keepFocus: true });
	}

	function openEditModal(category: Category) {
		const url = new URL($page.url);
		// Preserve existing search and status params
		url.searchParams.set("modal", "edit");
		url.searchParams.set("id", category.id);
		goto(url.toString(), { replaceState: true, noScroll: true, keepFocus: true });
	}

	function duplicateCategory(category: Category) {
		const url = new URL($page.url);
		// Preserve existing search and status params
		url.searchParams.set("modal", "create");
		url.searchParams.set("duplicate", category.id);
		goto(url.toString(), { replaceState: true, noScroll: true, keepFocus: true });
	}

	function openDeleteModal(category: Category) {
		const url = new URL($page.url);
		// Preserve existing search and status params
		url.searchParams.set("modal", "delete");
		url.searchParams.set("id", category.id);
		goto(url.toString(), { replaceState: true, noScroll: true, keepFocus: true });
	}
</script>

<div class="flex w-full flex-col gap-4">
	<!-- Mobile Toolbar -->
	<div class="flex flex-col gap-3 lg:hidden">
		<div class="flex items-center gap-2">
			<div class="relative flex-1">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					{#if isSearching}
						<LoaderIcon class="size-4 animate-spin text-muted-foreground" />
					{:else}
						<SearchIcon class="size-4 text-muted-foreground" />
					{/if}
				</div>
				<Input
					placeholder="Search categories..."
					bind:value={searchValue}
					oninput={(e) => handleSearchInput(e.currentTarget.value)}
					class="h-10 w-full pl-9"
				/>
			</div>
			<Button variant="default" size="icon" class="size-10 shrink-0" onclick={openCreateModal}>
				<PlusIcon class="size-5" />
			</Button>
		</div>
		<Select.Root 
			type="single" 
			value={statusFilter}
			onValueChange={(v) => v && updateStatusFilter(v)}
		>
			<Select.Trigger class="h-10 w-full">
				{statusFilter === "all" ? "All Status" : statusFilter}
			</Select.Trigger>
			<Select.Content>
				<Select.Item value="all">All Status</Select.Item>
				<Select.Item value="published">Published</Select.Item>
				<Select.Item value="draft">Draft</Select.Item>
				<Select.Item value="trash">Trash</Select.Item>
			</Select.Content>
		</Select.Root>
	</div>

	<!-- Desktop Toolbar -->
	<div class="hidden items-center justify-between lg:flex">
		<div class="flex flex-1 items-center gap-2">
			<div class="relative">
				<div class="pointer-events-none absolute inset-y-0 left-0 flex items-center pl-3">
					{#if isSearching}
						<LoaderIcon class="size-4 animate-spin text-muted-foreground" />
					{:else}
						<SearchIcon class="size-4 text-muted-foreground" />
					{/if}
				</div>
				<Input
					placeholder="Filter categories..."
					bind:value={searchValue}
					oninput={(e) => handleSearchInput(e.currentTarget.value)}
					class="h-8 w-[250px] pl-9"
				/>
			</div>
			<Select.Root 
				type="single" 
				value={statusFilter}
				onValueChange={(v) => v && updateStatusFilter(v)}
			>
				<Select.Trigger class="h-8 w-[130px]" size="sm">
					{statusFilter === "all" ? "All Status" : statusFilter}
				</Select.Trigger>
				<Select.Content>
					<Select.Item value="all">All Status</Select.Item>
					<Select.Item value="published">Published</Select.Item>
					<Select.Item value="draft">Draft</Select.Item>
					<Select.Item value="trash">Trash</Select.Item>
				</Select.Content>
			</Select.Root>
		</div>
		<div class="flex items-center gap-2">
			<DropdownMenu.Root>
				<DropdownMenu.Trigger>
					{#snippet child({ props })}
						<Button variant="outline" size="sm" {...props}>
							<LayoutColumnsIcon />
							<span>Customize Columns</span>
							<ChevronDownIcon />
						</Button>
					{/snippet}
				</DropdownMenu.Trigger>
				<DropdownMenu.Content align="end" class="w-56">
					{#each table
						.getAllColumns()
						.filter((col) => typeof col.accessorFn !== "undefined" && col.getCanHide()) as column (column.id)}
						<DropdownMenu.CheckboxItem
							class="capitalize"
							checked={column.getIsVisible()}
							onCheckedChange={(value) => column.toggleVisibility(!!value)}
						>
							{column.id}
						</DropdownMenu.CheckboxItem>
					{/each}
				</DropdownMenu.Content>
			</DropdownMenu.Root>
			<Button variant="outline" size="sm" onclick={openCreateModal}>
				<PlusIcon />
				<span>Add Category</span>
			</Button>
		</div>
	</div>

	<!-- Mobile Card View -->
	<div class="flex flex-col gap-3 lg:hidden">
		{#if table.getRowModel().rows?.length}
			{#each table.getRowModel().rows as row (row.id)}
				<div class="rounded-lg border bg-card p-4">
					<div class="flex items-start justify-between gap-3">
						<div class="flex-1 space-y-2">
							<div class="flex items-center gap-2">
								<h3 class="font-semibold">{row.original.title}</h3>
								{@render StatusBadge({ row })}
							</div>
							<div class="text-muted-foreground space-y-1 text-sm">
								<div class="flex items-center gap-2">
									<span class="text-xs font-medium">Created:</span>
									{new Date(row.original.created).toLocaleDateString("en-US", {
										year: "numeric",
										month: "short",
										day: "numeric",
									})}
								</div>
								<div class="flex items-center gap-2">
									<span class="text-xs font-medium">Updated:</span>
									{new Date(row.original.updated).toLocaleDateString("en-US", {
										year: "numeric",
										month: "short",
										day: "numeric",
									})}
								</div>
							</div>
						</div>
						<DropdownMenu.Root>
							<DropdownMenu.Trigger class="data-[state=open]:bg-muted text-muted-foreground">
								{#snippet child({ props })}
									<Button variant="ghost" size="icon" class="size-9" {...props}>
										<DotsVerticalIcon class="size-5" />
										<span class="sr-only">Open menu</span>
									</Button>
								{/snippet}
							</DropdownMenu.Trigger>
							<DropdownMenu.Content align="end" class="w-40">
								<DropdownMenu.Item onclick={() => openEditModal(row.original)}>
									Edit
								</DropdownMenu.Item>
								<DropdownMenu.Item onclick={() => duplicateCategory(row.original)}>
									Duplicate
								</DropdownMenu.Item>
								{#if row.original.status !== 'trash'}
									<DropdownMenu.Separator />
									<DropdownMenu.Item 
										onclick={() => openDeleteModal(row.original)}
										class="text-destructive hover:bg-destructive hover:text-destructive-foreground focus:bg-destructive focus:text-destructive-foreground"
									>
										Delete
									</DropdownMenu.Item>
								{/if}
							</DropdownMenu.Content>
						</DropdownMenu.Root>
					</div>
				</div>
			{/each}
		{:else}
			<div class="flex h-40 items-center justify-center rounded-lg border">
				<p class="text-muted-foreground text-sm">No categories found.</p>
			</div>
		{/if}
	</div>

	<!-- Desktop Table View -->
	<div class="hidden overflow-hidden rounded-lg border lg:block">
		<div class="overflow-x-auto">
			<Table.Root>
				<Table.Header class="bg-muted sticky top-0 z-10">
					{#each table.getHeaderGroups() as headerGroup (headerGroup.id)}
						<Table.Row>
							{#each headerGroup.headers as header (header.id)}
								<Table.Head colspan={header.colSpan} class="font-bold">
									{#if !header.isPlaceholder}
										<FlexRender
											content={header.column.columnDef.header}
											context={header.getContext()}
										/>
									{/if}
								</Table.Head>
							{/each}
						</Table.Row>
					{/each}
				</Table.Header>
				<Table.Body>
					{#if table.getRowModel().rows?.length}
						{#each table.getRowModel().rows as row (row.id)}
							<Table.Row data-state={row.getIsSelected() && "selected"}>
								{#each row.getVisibleCells() as cell (cell.id)}
									<Table.Cell>
										{#if cell.column.id === "status"}
											{@render StatusBadge({ row })}
										{:else if cell.column.id === "created" || cell.column.id === "updated"}
											{@render DateCell({ value: cell.getValue() as string })}
										{:else if cell.column.id === "actions"}
											{@render ActionsCell({ row })}
										{:else}
											<FlexRender
												content={cell.column.columnDef.cell}
												context={cell.getContext()}
											/>
										{/if}
									</Table.Cell>
								{/each}
							</Table.Row>
						{/each}
					{:else}
						<Table.Row>
							<Table.Cell colspan={columns.length} class="h-24 text-center">
								No categories found.
							</Table.Cell>
						</Table.Row>
					{/if}
				</Table.Body>
			</Table.Root>
		</div>
	</div>

	<!-- Mobile Pagination -->
	<div class="flex flex-col gap-3 lg:hidden">
		<div class="flex items-center justify-between">
			<p class="text-muted-foreground text-sm">
				Page {table.getState().pagination.pageIndex + 1} of {table.getPageCount()}
			</p>
			<Select.Root
				type="single"
				bind:value={
					() => `${table.getState().pagination.pageSize}`,
					(v) => table.setPageSize(Number(v))
				}
			>
				<Select.Trigger class="h-9 w-20">
					{table.getState().pagination.pageSize}
				</Select.Trigger>
				<Select.Content side="top">
					{#each [10, 20, 30, 40, 50] as pageSize (pageSize)}
						<Select.Item value={pageSize.toString()}>
							{pageSize}
						</Select.Item>
					{/each}
				</Select.Content>
			</Select.Root>
		</div>
		<div class="flex items-center justify-between gap-2">
			<Button
				variant="outline"
				size="sm"
				class="flex-1"
				onclick={() => table.previousPage()}
				disabled={!table.getCanPreviousPage()}
			>
				<ChevronLeftIcon />
				Previous
			</Button>
			<Button
				variant="outline"
				size="sm"
				class="flex-1"
				onclick={() => table.nextPage()}
				disabled={!table.getCanNextPage()}
			>
				Next
				<ChevronRightIcon />
			</Button>
		</div>
	</div>

	<!-- Desktop Pagination -->
	<div class="hidden items-center justify-between px-4 lg:flex lg:px-6">
		<div class="text-muted-foreground flex-1 text-sm">
			{table.getFilteredSelectedRowModel().rows.length} of
			{table.getFilteredRowModel().rows.length} row(s) selected.
		</div>
		<div class="flex items-center gap-8">
			<div class="flex items-center gap-2">
				<Label for="rows-per-page" class="text-sm font-medium">Rows per page</Label>
				<Select.Root
					type="single"
					bind:value={
						() => `${table.getState().pagination.pageSize}`,
						(v) => table.setPageSize(Number(v))
					}
				>
					<Select.Trigger size="sm" class="w-20" id="rows-per-page">
						{table.getState().pagination.pageSize}
					</Select.Trigger>
					<Select.Content side="top">
						{#each [10, 20, 30, 40, 50] as pageSize (pageSize)}
							<Select.Item value={pageSize.toString()}>
								{pageSize}
							</Select.Item>
						{/each}
					</Select.Content>
				</Select.Root>
			</div>
			<div class="flex items-center justify-center text-sm font-medium">
				Page {table.getState().pagination.pageIndex + 1} of
				{table.getPageCount()}
			</div>
			<div class="flex items-center gap-2">
				<Button
					variant="outline"
					class="size-8"
					size="icon"
					onclick={() => table.setPageIndex(0)}
					disabled={!table.getCanPreviousPage()}
				>
					<span class="sr-only">Go to first page</span>
					<ChevronsLeftIcon />
				</Button>
				<Button
					variant="outline"
					class="size-8"
					size="icon"
					onclick={() => table.previousPage()}
					disabled={!table.getCanPreviousPage()}
				>
					<span class="sr-only">Go to previous page</span>
					<ChevronLeftIcon />
				</Button>
				<Button
					variant="outline"
					class="size-8"
					size="icon"
					onclick={() => table.nextPage()}
					disabled={!table.getCanNextPage()}
				>
					<span class="sr-only">Go to next page</span>
					<ChevronRightIcon />
				</Button>
				<Button
					variant="outline"
					class="size-8"
					size="icon"
					onclick={() => table.setPageIndex(table.getPageCount() - 1)}
					disabled={!table.getCanNextPage()}
				>
					<span class="sr-only">Go to last page</span>
					<ChevronsRightIcon />
				</Button>
			</div>
		</div>
	</div>
</div>

{#snippet StatusBadge({ row }: { row: Row<Category> })}
	<Badge
		variant="outline"
		class="text-muted-foreground px-1.5 capitalize"
	>
		{#if row.original.status === "published"}
			<CircleCheckFilledIcon class="fill-green-500 dark:fill-green-400" />
		{:else if row.original.status === "draft"}
			<ClockIcon class="text-yellow-500 dark:text-yellow-400" />
		{:else}
			<CircleXFilledIcon class="fill-red-500 dark:fill-red-400" />
		{/if}
		{row.original.status}
	</Badge>
{/snippet}

{#snippet DateCell({ value }: { value: string })}
	<div class="text-right text-sm">
		{new Date(value).toLocaleDateString("en-US", {
			year: "numeric",
			month: "short",
			day: "numeric",
		})}
	</div>
{/snippet}

{#snippet ActionsCell({ row }: { row: any })}
	<div class="flex justify-end">
		<DropdownMenu.Root>
			<DropdownMenu.Trigger class="data-[state=open]:bg-muted text-muted-foreground flex size-8">
				{#snippet child({ props })}
					<Button variant="ghost" size="icon" {...props}>
						<DotsVerticalIcon />
						<span class="sr-only">Open menu</span>
					</Button>
				{/snippet}
			</DropdownMenu.Trigger>
			<DropdownMenu.Content align="end" class="w-32">
				<DropdownMenu.Item onclick={() => openEditModal(row.original)}>
					Edit
				</DropdownMenu.Item>
				<DropdownMenu.Item onclick={() => duplicateCategory(row.original)}>
					Duplicate
				</DropdownMenu.Item>
				{#if row.original.status !== 'trash'}
					<DropdownMenu.Separator />
					<DropdownMenu.Item 
						onclick={() => openDeleteModal(row.original)}
						class="text-destructive hover:bg-destructive hover:text-destructive-foreground focus:bg-destructive focus:text-destructive-foreground"
					>
						Delete
					</DropdownMenu.Item>
				{/if}
			</DropdownMenu.Content>
		</DropdownMenu.Root>
	</div>
{/snippet}
