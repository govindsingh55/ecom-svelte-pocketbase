# Brands Management Route

## Overview
This route provides a comprehensive brand management system with full CRUD operations, filtering, searching, and mobile-responsive design.

## Features Implemented

### 🎯 Core Functionality
- **Create Brands**: Add new brands with validation
- **Edit Brands**: Update existing brand information
- **Delete Brands**: Soft delete (move to trash) or permanent deletion
- **Duplicate Brands**: Create copies of existing brands
- **List Brands**: View all brands with pagination and sorting

### 🔍 Search & Filtering
- **Real-time Search**: Debounced search with server-side filtering
- **Status Filtering**: Filter by Published, Draft, or Trash status
- **URL Parameters**: Shareable URLs with search and filter state
- **Server-side Processing**: Efficient filtering on the backend

### 📱 Responsive Design
- **Desktop View**: Full table layout with all columns
- **Mobile View**: Card-based layout optimized for touch
- **Adaptive Toolbar**: Different layouts for mobile/desktop
- **Touch-friendly**: Large buttons and proper spacing

### 🎨 UI Components
- **Data Table**: TanStack Table with sorting and pagination
- **Modal Dialogs**: Create, Edit, and Delete confirmations
- **Form Validation**: Real-time validation with error messages
- **Loading States**: Skeleton loaders and progress indicators
- **Toast Notifications**: Success/error feedback

## File Structure

```
brands/
├── +page.svelte              # Main page component
├── +page.ts                 # Server-side data loading
├── brands-table.svelte      # Data table component
├── brands-table-skeleton.svelte # Loading skeleton
├── create-brand-sheet.svelte    # Create brand modal
├── edit-brand-sheet.svelte      # Edit brand modal
├── delete-brand-modal.svelte   # Delete confirmation modal
├── brand-form.svelte           # Reusable form component
├── schema.ts                    # TypeScript types
└── README.md                    # This documentation
```

## How It Works

### 1. Data Loading (`+page.ts`)
```typescript
// Server-side data fetching with filtering
export async function load({ url }) {
    const search = url.searchParams.get('search') || '';
    const status = url.searchParams.get('status') || 'all';
    
    // Build filter string for PocketBase
    let filter = '';
    if (search) filter += `title ~ "${search}"`;
    if (status !== 'all') {
        const statusFilter = `status = "${status}"`;
        filter += filter ? ` && ${statusFilter}` : statusFilter;
    }
    
    const brands = await pb.collection('brands').getFullList({
        sort: '-created',
        filter: filter || undefined
    });
    
    return { brands };
}
```

### 2. State Management (`+page.svelte`)
```typescript
// Reactive state management
let brands = $state<Brand[]>(data.brands);
let loading = $state(false);
let error = $state<string | null>(null);

// Update brands when data changes (e.g., when filters change)
$effect(() => {
    brands = data.brands;
});

// Optimistic updates for better UX
function handleBrandCreated(newBrand: Brand) {
    brands = [newBrand, ...brands];
}

function handleBrandUpdated(updatedBrand: Brand) {
    brands = brands.map(brand => 
        brand.id === updatedBrand.id ? updatedBrand : brand
    );
}
```

### 3. Table Implementation (`brands-table.svelte`)
```typescript
// TanStack Table configuration
const table = createTable({
    data: brands,
    columns: [
        {
            accessorKey: 'title',
            header: 'Name',
            cell: ({ row }) => row.original.title
        },
        {
            accessorKey: 'status',
            header: 'Status',
            cell: ({ row }) => render(StatusBadge, { row })
        },
        // ... more columns
    ],
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel()
});
```

### 4. Search & Filtering
```typescript
// Debounced search implementation
let searchTimeout: NodeJS.Timeout;
function handleSearchInput(value: string) {
    clearTimeout(searchTimeout);
    searchTimeout = setTimeout(() => {
        updateSearchParam(value);
    }, 300);
}

// URL parameter management
function updateSearchParam(value: string) {
    const url = new URL($page.url);
    if (value) {
        url.searchParams.set('search', value);
    } else {
        url.searchParams.delete('search');
    }
    goto(url.toString(), { 
        replaceState: true, 
        noScroll: true, 
        invalidateAll: true 
    });
}
```

### 5. CRUD Operations

#### Create Brand
```typescript
// URL: ?modal=create
// Opens create-brand-sheet.svelte
function openCreateModal() {
    const url = new URL($page.url);
    url.searchParams.set('modal', 'create');
    goto(url.toString(), { replaceState: true });
}
```

#### Edit Brand
```typescript
// URL: ?modal=edit&id=brandId
// Opens edit-brand-sheet.svelte with pre-filled data
function openEditModal(brand: Brand) {
    const url = new URL($page.url);
    url.searchParams.set('modal', 'edit');
    url.searchParams.set('id', brand.id);
    goto(url.toString(), { replaceState: true });
}
```

#### Delete Brand
```typescript
// URL: ?modal=delete&id=brandId
// Opens delete-brand-modal.svelte with confirmation
function openDeleteModal(brand: Brand) {
    const url = new URL($page.url);
    url.searchParams.set('modal', 'delete');
    url.searchParams.set('id', brand.id);
    goto(url.toString(), { replaceState: true });
}
```

### 6. Delete Functionality
```typescript
// Two deletion modes
async function handleDelete() {
    if (deletePermanently) {
        // Permanently delete from database
        await pb.collection('brands').delete(brand.id);
        onSuccess(brand, true); // Remove from list
    } else {
        // Move to trash (soft delete)
        await pb.collection('brands').update(brand.id, { status: 'trash' });
        onSuccess(brand, false); // Update status in list
    }
}
```

### 7. Mobile Responsiveness
```svelte
<!-- Desktop Table View -->
<div class="hidden lg:block">
    <Table>
        <!-- Full table implementation -->
    </Table>
</div>

<!-- Mobile Card View -->
<div class="flex flex-col gap-3 lg:hidden">
    {#each table.getRowModel().rows as row}
        <div class="rounded-lg border bg-card p-4">
            <!-- Card layout with actions -->
        </div>
    {/each}
</div>
```

## URL Parameters

| Parameter | Description | Example |
|-----------|-------------|---------|
| `search` | Search query | `?search=nike` |
| `status` | Filter by status | `?status=published` |
| `modal` | Open modal | `?modal=create` |
| `id` | Item ID for edit/delete | `?modal=edit&id=123` |
| `duplicate` | Duplicate item ID | `?duplicate=123` |

## Status Types

| Status | Description | Actions Available |
|--------|-------------|------------------|
| `published` | Live brand | Edit, Duplicate, Delete |
| `draft` | Work in progress | Edit, Duplicate, Delete |
| `trash` | Soft deleted | Edit, Duplicate (no Delete) |

## Form Validation

```typescript
// Brand schema validation
export const brandSchema = z.object({
    title: z.string().min(1, 'Title is required'),
    status: z.enum(['published', 'draft', 'trash'])
});

// Real-time validation
let errors = $state<Record<string, string>>({});

function validateField(field: string, value: string) {
    try {
        brandSchema.pick({ [field]: true }).parse({ [field]: value });
        delete errors[field];
    } catch (error) {
        errors[field] = error.errors[0].message;
    }
}
```

## Error Handling

```typescript
// API error handling
try {
    await pb.collection('brands').create(data);
    toast.success('Brand created successfully');
} catch (error) {
    console.error('Error creating brand:', error);
    toast.error(error instanceof Error ? error.message : 'Failed to create brand');
}
```

## Performance Optimizations

1. **Debounced Search**: Prevents excessive API calls
2. **Server-side Filtering**: Reduces data transfer
3. **Optimistic Updates**: Immediate UI feedback
4. **Skeleton Loading**: Better perceived performance
5. **Pagination**: Handles large datasets efficiently

## Accessibility Features

- **Keyboard Navigation**: Full keyboard support
- **Screen Reader Support**: Proper ARIA labels
- **Focus Management**: Logical tab order
- **High Contrast**: Clear visual indicators
- **Touch Targets**: Minimum 44px touch areas

## Future Enhancements

- [ ] Bulk operations (select multiple brands)
- [ ] Export functionality (CSV, PDF)
- [ ] Advanced filtering (date ranges, custom fields)
- [ ] Brand analytics and insights
- [ ] Image upload for brand logos
- [ ] Brand hierarchy (parent/child relationships)

## Dependencies

- **SvelteKit**: Framework and routing
- **TanStack Table**: Data table functionality
- **PocketBase**: Backend and database
- **Tailwind CSS**: Styling
- **shadcn-svelte**: UI components
- **svelte-sonner**: Toast notifications
