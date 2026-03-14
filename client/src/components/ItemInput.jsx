import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { Box, TextField, Button, InputAdornment } from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';
import { ADD_ITEM } from '../graphql/mutations.js';

export function ItemInput({ listId }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [unit, setUnit] = useState('');

  const [addItem, { loading }] = useMutation(ADD_ITEM);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addItem({
      variables: {
        listId,
        item: { name: name.trim(), quantity: Number(quantity), unit: unit || null },
      },
    });
    setName('');
    setQuantity(1);
    setUnit('');
  };

  return (
    <Box
      component="form"
      onSubmit={handleSubmit}
      sx={{ display: 'flex', gap: 1.5, alignItems: 'flex-start', flexWrap: 'wrap' }}
    >
      <TextField
        size="small"
        label="Item"
        placeholder="e.g. Full cream milk"
        value={name}
        onChange={(e) => setName(e.target.value)}
        required
        sx={{ flex: '2 1 180px' }}
      />
      <TextField
        size="small"
        label="Qty"
        type="number"
        inputProps={{ min: 0.1, step: 0.1 }}
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        sx={{ flex: '0 1 80px' }}
      />
      <TextField
        size="small"
        label="Unit"
        placeholder="L, kg…"
        value={unit}
        onChange={(e) => setUnit(e.target.value)}
        sx={{ flex: '0 1 90px' }}
      />
      <Button
        type="submit"
        variant="outlined"
        disabled={loading}
        startIcon={<AddShoppingCartIcon />}
        sx={{ height: 40, flex: '0 0 auto' }}
      >
        {loading ? 'Adding…' : 'Add'}
      </Button>
    </Box>
  );
}
