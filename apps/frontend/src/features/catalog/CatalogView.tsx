import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Container from '@mui/material/Container';
import Typography from '@mui/material/Typography';
import type { Product } from '../../types/product';
import type { LoadStatus } from './useCatalog';
import { ProductCard } from './ProductCard';
import { ProductFilters } from './ProductFilters';

interface CatalogViewProps {
  products: Product[];
  totalCount: number;
  types: string[];
  typeFilter: string;
  search: string;
  status: LoadStatus;
  errorMessage: string | null;
  actionError: string | null;
  pendingIds: ReadonlySet<number>;
  wishlistedIds: ReadonlySet<number>;
  wishlistStatus: LoadStatus;
  onTypeFilterChange: (type: string) => void;
  onSearchChange: (search: string) => void;
  onRetry: () => void;
  onAdd: (productId: number) => void;
  onRemove: (productId: number) => void;
  onDismissActionError: () => void;
}

export function CatalogView({
  products,
  totalCount,
  types,
  typeFilter,
  search,
  status,
  errorMessage,
  actionError,
  pendingIds,
  wishlistedIds,
  wishlistStatus,
  onTypeFilterChange,
  onSearchChange,
  onRetry,
  onAdd,
  onRemove,
  onDismissActionError,
}: CatalogViewProps) {
  return (
    <Container component="main" sx={{ flex: 1, py: 4 }}>
      <Box sx={{ mb: 3, display: 'grid', gap: 1 }}>
        <Typography variant="h4" component="h2">
          Catalog
        </Typography>
        <Typography variant="body1" color="text.secondary">
          {status === 'ready'
            ? `${products.length} of ${totalCount} products`
            : 'Browse the library and save items for later.'}
        </Typography>
      </Box>

      {status === 'ready' ? (
        <ProductFilters
          types={types}
          typeFilter={typeFilter}
          search={search}
          onTypeFilterChange={onTypeFilterChange}
          onSearchChange={onSearchChange}
        />
      ) : null}

      <Box sx={{ mt: 3, display: 'grid', gap: 2 }}>
        {actionError ? (
          <Alert severity="error" onClose={onDismissActionError}>
            {actionError}
          </Alert>
        ) : null}

        {status === 'loading' ? (
          <Box sx={{ display: 'grid', placeItems: 'center', minHeight: 240 }}>
            <CircularProgress aria-label="Loading products" />
          </Box>
        ) : null}

        {status === 'error' ? (
          <Alert
            severity="error"
            action={
              <Button color="inherit" onClick={onRetry}>
                Retry
              </Button>
            }
          >
            {errorMessage}
          </Alert>
        ) : null}

        {status === 'ready' && products.length === 0 ? (
          <Typography role="status" color="text.secondary">
            No products match your filters.
          </Typography>
        ) : null}

        {status === 'ready' && products.length > 0 ? (
          <Box
            sx={{
              display: 'grid',
              gap: 2,
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, 1fr)',
                md: 'repeat(3, 1fr)',
              },
            }}
          >
            {products.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                isWishlisted={wishlistedIds.has(product.id)}
                isPending={pendingIds.has(product.id)}
                actionsDisabled={wishlistStatus !== 'ready'}
                onAdd={onAdd}
                onRemove={onRemove}
              />
            ))}
          </Box>
        ) : null}
      </Box>
    </Container>
  );
}
