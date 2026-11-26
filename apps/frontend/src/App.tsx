import Box from '@mui/material/Box';
import { CatalogView } from './features/catalog/CatalogView';
import { useCatalog } from './features/catalog/useCatalog';
import { AppHeader } from './features/store/AppHeader';
import { useStoreName } from './features/store/useStoreName';
import { useWishlist } from './features/wishlist/useWishlist';
import { WishlistDrawer } from './features/wishlist/WishlistDrawer';

function App() {
  const store = useStoreName();
  const catalog = useCatalog();
  const wishlist = useWishlist();

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <AppHeader
        storeName={store.storeName}
        wishlistCount={wishlist.items.length}
        errorMessage={store.errorMessage}
        onOpenWishlist={wishlist.open}
      />
      <CatalogView
        products={catalog.filteredProducts}
        totalCount={catalog.products.length}
        types={catalog.types}
        typeFilter={catalog.typeFilter}
        search={catalog.search}
        status={catalog.status}
        errorMessage={catalog.errorMessage}
        actionError={wishlist.actionError}
        pendingIds={wishlist.pendingIds}
        wishlistedIds={wishlist.ids}
        wishlistStatus={wishlist.status}
        onTypeFilterChange={catalog.setTypeFilter}
        onSearchChange={catalog.setSearch}
        onRetry={catalog.retry}
        onAdd={(productId) => {
          void wishlist.add(productId);
        }}
        onRemove={(productId) => {
          void wishlist.remove(productId);
        }}
        onDismissActionError={wishlist.dismissActionError}
      />
      <WishlistDrawer
        open={wishlist.isOpen}
        items={wishlist.items}
        status={wishlist.status}
        loadError={wishlist.loadError}
        pendingIds={wishlist.pendingIds}
        onClose={wishlist.close}
        onRetry={wishlist.retry}
        onRemove={(productId) => {
          void wishlist.remove(productId);
        }}
      />
    </Box>
  );
}

export default App;
