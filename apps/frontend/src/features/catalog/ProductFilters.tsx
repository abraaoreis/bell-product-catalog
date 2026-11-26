import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';

interface ProductFiltersProps {
  types: string[];
  typeFilter: string;
  search: string;
  onTypeFilterChange: (type: string) => void;
  onSearchChange: (search: string) => void;
}

export function ProductFilters({
  types,
  typeFilter,
  search,
  onTypeFilterChange,
  onSearchChange,
}: ProductFiltersProps) {
  const options = ['all', ...types];

  return (
    <Box sx={{ display: 'grid', gap: 2 }}>
      <TextField
        label="Search products"
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        fullWidth
      />
      <Box
        role="group"
        aria-label="Product type"
        sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}
      >
        {options.map((option) => {
          const selected = typeFilter === option;
          const label = option === 'all' ? 'All types' : option;

          return (
            <Button
              key={option}
              variant={selected ? 'contained' : 'outlined'}
              aria-pressed={selected}
              onClick={() => onTypeFilterChange(option)}
            >
              {label}
            </Button>
          );
        })}
      </Box>
    </Box>
  );
}
