import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Drawer from '@mui/material/Drawer';
import Typography from '@mui/material/Typography';
import type { Product } from '../../types/product';
import type { LoadStatus } from '../catalog/useCatalog';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

interface WishlistDrawerProps {
  open: boolean;
  items: Product[];
  status: LoadStatus;
  loadError: string | null;
  pendingIds: ReadonlySet<number>;
  onClose: () => void;
  onRetry: () => void;
  onRemove: (productId: number) => void;
}

export function WishlistDrawer({
  open,
  items,
  status,
  loadError,
  pendingIds,
  onClose,
  onRetry,
  onRemove,
}: WishlistDrawerProps) {
  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: { width: { xs: '100%', sm: 400 }, p: 3 } } }}
    >
      <Box
        sx={{ display: 'flex', justifyContent: 'space-between', gap: 2, mb: 2 }}
      >
        <Typography variant="h5" component="h2">
          Wishlist
        </Typography>
        <Button onClick={onClose}>Close</Button>
      </Box>

      {status === 'error' ? (
        <Alert
          severity="error"
          action={
            <Button color="inherit" onClick={onRetry}>
              Retry
            </Button>
          }
        >
          {loadError}
        </Alert>
      ) : null}

      {status === 'ready' && items.length === 0 ? (
        <Typography color="text.secondary">
          Your wishlist is empty. Save products from the catalog to see them
          here.
        </Typography>
      ) : null}

      <Box
        component="ul"
        sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2 }}
      >
        {items.map((item) => (
          <Box
            component="li"
            key={item.id}
            sx={{
              display: 'grid',
              gap: 1,
              pb: 2,
              borderBottom: '1px solid',
              borderColor: 'divider',
            }}
          >
            <Typography variant="subtitle1" component="h3">
              {item.name}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {item.type} · {currency.format(item.price)}
            </Typography>
            <Button
              variant="outlined"
              color="secondary"
              disabled={pendingIds.has(item.id)}
              onClick={() => onRemove(item.id)}
            >
              {pendingIds.has(item.id) ? 'Removing...' : 'Remove'}
            </Button>
          </Box>
        ))}
      </Box>
    </Drawer>
  );
}
