import Alert from '@mui/material/Alert';
import AppBar from '@mui/material/AppBar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';

interface AppHeaderProps {
  storeName: string;
  wishlistCount: number;
  errorMessage: string | null;
  onOpenWishlist: () => void;
}

export function AppHeader({
  storeName,
  wishlistCount,
  errorMessage,
  onOpenWishlist,
}: AppHeaderProps) {
  return (
    <Box>
      <AppBar position="sticky" elevation={0}>
        <Toolbar sx={{ gap: 2 }}>
          <Typography variant="h6" component="h1" sx={{ flexGrow: 1 }}>
            {storeName || 'Store'}
          </Typography>
          <Badge badgeContent={wishlistCount} color="secondary" showZero>
            <Button
              color="inherit"
              variant="outlined"
              onClick={onOpenWishlist}
              aria-label={`Open wishlist, ${wishlistCount} ${wishlistCount === 1 ? 'item' : 'items'}`}
              sx={{ borderColor: 'rgba(255,255,255,0.45)' }}
            >
              Wishlist
            </Button>
          </Badge>
        </Toolbar>
      </AppBar>
      {errorMessage ? <Alert severity="warning">{errorMessage}</Alert> : null}
    </Box>
  );
}
