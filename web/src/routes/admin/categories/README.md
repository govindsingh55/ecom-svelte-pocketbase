# Categories Management Route

## Overview
This route provides a comprehensive category management system with full CRUD operations, filtering, searching, and mobile-responsive design. It mirrors the brands route functionality for consistency.

## Features Implemented

### 🎯 Core Functionality
- **Create Categories**: Add new categories with validation
- **Edit Categories**: Update existing category information
- **Delete Categories**: Soft delete (move to trash) or permanent deletion
- **Duplicate Categories**: Create copies of existing categories
- **List Categories**: View all categories with pagination and sorting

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
categories/
├── +page.svelte              # Main page component
├── +page.ts                 # Server-side data loading
├── categories-table.svelte  # Data table component
├── categories-table-skeleton.svelte # Loading skeleton
├── create-category-sheet.svelte    # Create category modal
├── edit-category-sheet.svelte      # Edit category modal
├── delete-category-modal.svelte   # Delete confirmation modal
├── category-form.svelte           # Reusable form component
├── schema.ts                      # TypeScript types
└── README.md                      # This documentation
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
    
    const categories = await pb.collection('categories').getFullList({
        sort: '-created',
        filter: filter || undefined
    });
    
    return { categories };
}
```

### 2. State Management (`+page.svelte`)
```typescript
// Reactive state management
let categories = $state<Category[]>(data.categories);
let loading = $state(false);
let error = $state<string | null>(null);

// Update categories when data changes (e.g., when filters change)
$effect(() => {
    categories = data.categories;
});

// Optimistic updates for better UX
function handleCategoryCreated(newCategory: Category) {
    categories = [newCategory, ...categories];
}

function handleCategoryUpdated(updatedCategory: Category) {
    categories = categories.map(category => 
        category.id === updatedCategory.id ? updatedCategory : category
    );
}
```

### 3. Table Implementation (`categories-table.svelte`)
```typescript
// TanStack Table configuration
const table = createTable({
    data: categories,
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

#### Create Category
```typescript
// URL: ?modal=create
// Opens create-category-sheet.svelte
function openCreateModal() {
    const url = new URL($page.url);
    url.searchParams.set('modal', 'create');
    goto(url.toString(), { replaceState: true });
}
```

#### Edit Category
```typescript
// URL: ?modal=edit&id=categoryId
// Opens edit-category-sheet.svelte with pre-filled data
function openEditModal(category: Category) {
    const url = new URL($page.url);
    url.searchParams.set('modal', 'edit');
    url.searchParams.set('id', category.id);
    goto(url.toString(), { replaceState: true });
}
```

#### Delete Category
```typescript
// URL: ?modal=delete&id=categoryId
// Opens delete-category-modal.svelte with confirmation
function openDeleteModal(category: Category) {
    const url = new URL($page.url);
    url.searchParams.set('modal', 'delete');
    url.searchParams.set('id', category.id);
    goto(url.toString(), { replaceState: true });
}
```

### 6. Delete Functionality
```typescript
// Two deletion modes
async function handleDelete() {
    if (deletePermanently) {
        // Permanently delete from database
        await pb.collection('categories').delete(category.id);
        onSuccess(category, true); // Remove from list
    } else {
        // Move to trash (soft delete)
        await pb.collection('categories').update(category.id, { status: 'trash' });
        onSuccess(category, false); // Update status in list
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
| `search` | Search query | `?search=electronics` |
| `status` | Filter by status | `?status=published` |
| `modal` | Open modal | `?modal=create` |
| `id` | Item ID for edit/delete | `?modal=edit&id=123` |
| `duplicate` | Duplicate item ID | `?duplicate=123` |

## Status Types

| Status | Description | Actions Available |
|--------|-------------|------------------|
| `published` | Live category | Edit, Duplicate, Delete |
| `draft` | Work in progress | Edit, Duplicate, Delete |
| `trash` | Soft deleted | Edit, Duplicate (no Delete) |

## Form Validation

```typescript
// Category schema validation
export const categorySchema = z.object({
    title: z.string().min(1, 'Title is required'),
    status: z.enum(['published', 'draft', 'trash'])
});

// Real-time validation
let errors = $state<Record<string, string>>({});

function validateField(field: string, value: string) {
    try {
        categorySchema.pick({ [field]: true }).parse({ [field]: value });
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
    await pb.collection('categories').create(data);
    toast.success('Category created successfully');
} catch (error) {
    console.error('Error creating category:', error);
    toast.error(error instanceof Error ? error.message : 'Failed to create category');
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

## Differences from Brands Route

While the categories route mirrors the brands functionality, there are some key differences:

### 1. Data Model
```typescript
// Categories may have additional fields in the future
export type Category = {
    id: string;
    title: string;
    status: 'published' | 'draft' | 'trash';
    created: string;
    updated: string;
    // Future: parent_id, description, image_url, etc.
};
```

### 2. Business Logic
- Categories might have hierarchical relationships
- Different validation rules may apply
- Category-specific business rules

### 3. UI Differences
- Category-specific icons and styling
- Different default values
- Category-specific help text

## Future Enhancements

- [ ] Hierarchical categories (parent/child relationships)
- [ ] Category icons and images
- [ ] Category descriptions and metadata
- [ ] Bulk operations (select multiple categories)
- [ ] Export functionality (CSV, PDF)
- [ ] Advanced filtering (date ranges, custom fields)
- [ ] Category analytics and insights
- [ ] Category templates and presets

## Dependencies

- **SvelteKit**: Framework and routing
- **TanStack Table**: Data table functionality
- **PocketBase**: Backend and database
- **Tailwind CSS**: Styling
- **shadcn-svelte**: UI components
- **svelte-sonner**: Toast notifications

## Code Reusability

The categories route shares significant code with the brands route:

### Shared Components
- Form validation logic
- Table configuration patterns
- Modal implementations
- Mobile responsive layouts

### Consistent Patterns
- URL parameter management
- State management approaches
- Error handling strategies
- Loading state implementations

This consistency ensures maintainability and reduces development time for future similar routes.
