import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { CircularProgress } from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import { ADD_ITEM } from '../graphql/mutations.js';

const inputStyle = {
  flex: 1,
  background: 'none',
  border: 'none',
  outline: 'none',
  fontSize: '0.88rem',
  fontFamily: 'inherit',
  color: '#111',
  padding: '12px 0',
  minWidth: 0,
};

export function ItemInput({ listId }) {
  const [name, setName] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [unit, setUnit] = useState('');

  const [addItem, { loading }] = useMutation(ADD_ITEM);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    await addItem({
      variables: {
        listId,
        item: { name: name.trim(), quantity: Number(quantity) || 1, unit: unit.trim() || null },
      },
    });
    setName('');
    setQuantity('1');
    setUnit('');
  };

  const sep = { width: 1, alignSelf: 'stretch', bgcolor: 'rgba(0,0,0,0.07)', mx: 0 };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', alignItems: 'center', padding: '0 20px', gap: 0 }}>
      {/* Item name */}
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="Add an item…"
        required
        style={{ ...inputStyle, flex: '1 1 160px', color: '#374151', paddingLeft: 11 }}
      />

      {/* Separator */}
      <div style={{ width: 1, height: 24, background: 'rgba(0,0,0,0.07)', margin: '0 4px' }} />

      {/* Qty */}
      <input
        type="number"
        min="0.1"
        step="0.1"
        value={quantity}
        onChange={(e) => setQuantity(e.target.value)}
        style={{ ...inputStyle, flex: '0 0 52px', textAlign: 'center', color: '#6B7280', fontSize: '0.82rem' }}
      />

      {/* Separator */}
      <div style={{ width: 1, height: 24, background: 'rgba(0,0,0,0.07)', margin: '0 4px' }} />

      {/* Unit */}
      <input
        value={unit}
        onChange={(e) => setUnit(e.target.value)}
        placeholder="unit"
        style={{ ...inputStyle, flex: '0 0 56px', textAlign: 'center', color: '#6B7280', fontSize: '0.82rem' }}
      />

      {/* Add button */}
      <button
        type="submit"
        disabled={loading}
        style={{
          marginLeft: 12,
          width: 30, height: 30,
          borderRadius: 8,
          border: 'none',
          background: loading ? '#E5E7EB' : 'linear-gradient(135deg, #5B5BD6, #9B59D0)',
          color: '#fff',
          cursor: loading ? 'not-allowed' : 'pointer',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          flexShrink: 0,
          boxShadow: '0 2px 6px rgba(91,91,214,0.3)',
          transition: 'opacity 0.15s',
        }}
      >
        {loading
          ? <CircularProgress size={14} sx={{ color: '#9CA3AF' }} />
          : <AddRoundedIcon style={{ fontSize: 17, color: '#fff' }} />
        }
      </button>
    </form>
  );
}
