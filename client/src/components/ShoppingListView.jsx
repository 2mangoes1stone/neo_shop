import { useState } from 'react';
import { useMutation } from '@apollo/client';
import {
  Box, Typography, List, ListItem, ListItemText, IconButton,
  Button, Divider, Paper, Chip, Alert,
} from '@mui/material';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import CompareArrowsIcon from '@mui/icons-material/CompareArrows';
import { REMOVE_ITEM, COMPARE_PRICES } from '../graphql/mutations.js';
import { ItemInput } from './ItemInput.jsx';
import { ComparisonResult } from './ComparisonResult.jsx';

export function ShoppingListView({ list }) {
  const [comparison, setComparison] = useState(null);
  const [error, setError] = useState(null);

  const [removeItem] = useMutation(REMOVE_ITEM);
  const [comparePrices, { loading: comparing }] = useMutation(COMPARE_PRICES);

  const handleRemove = (itemId) => removeItem({ variables: { listId: list.id, itemId } });

  const handleCompare = async () => {
    setComparison(null);
    setError(null);
    try {
      const { data } = await comparePrices({ variables: { listId: list.id } });
      setComparison(data.comparePrices);
    } catch (e) {
      setError(e.message);
    }
  };

  return (
    <Box sx={{ p: { xs: 2, md: 4 }, maxWidth: 760, mx: 'auto' }}>
      <Typography variant="h5" sx={{ mb: 0.5 }}>{list.name}</Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
        {list.items.length} item{list.items.length !== 1 ? 's' : ''}
      </Typography>

      {/* Items */}
      <Paper variant="outlined" sx={{ mb: 3, borderRadius: 3, overflow: 'hidden' }}>
        {list.items.length === 0 ? (
          <Box sx={{ p: 3, textAlign: 'center' }}>
            <Typography color="text.secondary" variant="body2">
              No items yet — add something below
            </Typography>
          </Box>
        ) : (
          <List disablePadding>
            {list.items.map((item, idx) => (
              <Box key={item.id}>
                <ListItem
                  secondaryAction={
                    <IconButton
                      edge="end"
                      size="small"
                      onClick={() => handleRemove(item.id)}
                      sx={{ color: 'text.disabled', '&:hover': { color: 'error.main' } }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  }
                >
                  <ListItemText
                    primary={item.name}
                    secondary={
                      <Chip
                        label={`${item.quantity}${item.unit ? ` ${item.unit}` : ''}`}
                        size="small"
                        variant="outlined"
                        sx={{ mt: 0.25, height: 20, fontSize: '0.7rem' }}
                      />
                    }
                  />
                </ListItem>
                {idx < list.items.length - 1 && <Divider />}
              </Box>
            ))}
          </List>
        )}
      </Paper>

      {/* Add item */}
      <Box sx={{ mb: 3 }}>
        <Typography variant="overline" color="text.secondary">Add item</Typography>
        <Box sx={{ mt: 1 }}>
          <ItemInput listId={list.id} />
        </Box>
      </Box>

      <Divider sx={{ mb: 3 }} />

      {/* Compare button */}
      <Button
        variant="contained"
        size="large"
        fullWidth
        startIcon={<CompareArrowsIcon />}
        onClick={handleCompare}
        disabled={comparing || list.items.length === 0}
        sx={{ py: 1.5, fontSize: '1rem', borderRadius: 3, mb: 3 }}
      >
        {comparing ? 'Checking prices…' : 'Where should I shop this week?'}
      </Button>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      {comparison && <ComparisonResult result={comparison} />}
    </Box>
  );
}
