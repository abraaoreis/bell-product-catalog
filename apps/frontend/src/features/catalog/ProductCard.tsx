import { useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActions from '@mui/material/CardActions';
import CardContent from '@mui/material/CardContent';
import CardMedia from '@mui/material/CardMedia';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import type { Product } from '../../types/product';

const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
});

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  isPending: boolean;
  actionsDisabled: boolean;
  onAdd: (productId: number) => void;
  onRemove: (productId: number) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  isPending,
  actionsDisabled,
  onAdd,
  onRemove,
}: ProductCardProps) {
  const [imageFailed, setImageFailed] = useState(false);
  const label = actionLabel(isWishlisted, isPending);

  return (
    <Card
      sx={{
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        border: '1px solid',
        borderColor: 'divider',
        boxShadow: 'none',
      }}
    >
      {imageFailed ? (
        <Box
          sx={{
            height: 180,
            display: 'grid',
            placeItems: 'center',
            bgcolor: 'primary.main',
            color: 'primary.contrastText',
          }}
        >
          <Typography variant="body2">{product.type}</Typography>
        </Box>
      ) : (
        <CardMedia
          component="img"
          height="180"
          image={product.image}
          alt={product.name}
          referrerPolicy="no-referrer"
          onError={() => setImageFailed(true)}
          sx={{ objectFit: 'cover' }}
        />
      )}
      <CardContent sx={{ flexGrow: 1 }}>
        <Chip
          label={product.type}
          size="small"
          variant="outlined"
          sx={{ mb: 1.5 }}
        />
        <Typography variant="h6" component="h2" gutterBottom>
          {product.name}
        </Typography>
        <Typography
          variant="body1"
          color="secondary.main"
          sx={{ fontWeight: 700 }}
        >
          {currency.format(product.price)}
        </Typography>
      </CardContent>
      <CardActions sx={{ px: 2, pb: 2 }}>
        <Button
          fullWidth
          variant={isWishlisted ? 'outlined' : 'contained'}
          color={isWishlisted ? 'secondary' : 'primary'}
          disabled={actionsDisabled || isPending}
          aria-label={`${label} ${product.name}`}
          onClick={() =>
            isWishlisted ? onRemove(product.id) : onAdd(product.id)
          }
        >
          {label}
        </Button>
      </CardActions>
    </Card>
  );
}

function actionLabel(isWishlisted: boolean, isPending: boolean): string {
  if (isPending) {
    return isWishlisted ? 'Removing...' : 'Saving...';
  }

  return isWishlisted ? 'Remove' : 'Add to wishlist';
}
