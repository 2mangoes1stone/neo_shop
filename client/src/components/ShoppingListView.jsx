import { useState } from 'react';
import { useMutation } from '@apollo/client';
import { Box, Typography, IconButton, Button, Tooltip, CircularProgress, Alert } from '@mui/material';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import StorefrontRoundedIcon from '@mui/icons-material/StorefrontRounded';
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
    <Box sx={{ maxWidth: 780, mx: 'auto', px: { xs: 2, sm: 4 }, py: 4 }} className="fade-up">

      {/* Header */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h5" sx={{ mb: 0.5 }}>{list.name}</Typography>
        <Typography variant="body2" color="text.secondary">
          {list.items.length === 0 ? 'Add groceries below to get started' : `${list.items.length} item${list.items.length !== 1 ? 's' : ''} in this list`}
        </Typography>
      </Box>

      {/* Items card */}
      <Box sx={{
        bgcolor: '#fff',
        border: '1px solid rgba(0,0,0,0.07)',
        borderRadius: 3,
        mb: 2,
        overflow: 'hidden',
        boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.04)',
      }}>
        {/* Column headers */}
        <Box sx={{
          display: 'flex', alignItems: 'center',
          px: 2.5, py: 1.25,
          bgcolor: '#FAFAFA',
          borderBottom: '1px solid rgba(0,0,0,0.07)',
        }}>
          <Typography sx={{ flex: 1, fontSize: '0.7rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.07em' }}>
            Item
          </Typography>
          <Typography sx={{ width: 80, fontSize: '0.7rem', fontWeight: 700, color: '#9CA3AF', textTransform: 'uppercase', letterSpacing: '0.07em', textAlign: 'right', mr: 1 }}>
            Qty
          </Typography>
          <Box sx={{ width: 28 }} />
        </Box>

        {/* Empty state */}
        {list.items.length === 0 && (
          <Box sx={{ px: 2.5, py: 4, textAlign: 'center' }}>
            <Typography sx={{ color: '#D1D5DB', fontSize: '0.85rem' }}>
              No items yet
            </Typography>
          </Box>
        )}

        {/* Item rows */}
        {list.items.map((item, idx) => (
          <Box
            key={item.id}
            sx={{
              display: 'flex', alignItems: 'center',
              px: 2.5, py: 1.5,
              borderBottom: idx < list.items.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none',
              transition: 'background 0.1s',
              '&:hover': { bgcolor: '#FAFBFF' },
              '&:hover .row-del': { opacity: 1 },
            }}
          >
            {/* Colour dot */}
            <Box sx={{ width: 7, height: 7, borderRadius: '50%', bgcolor: '#5B5BD6', mr: 1.75, flexShrink: 0, opacity: 0.45 }} />
            {/* Name */}
            <Typography sx={{ flex: 1, fontSize: '0.9rem', fontWeight: 500, color: '#111' }}>
              {item.name}
            </Typography>
            {/* Qty */}
            <Box sx={{
              width: 80, textAlign: 'right', mr: 1,
            }}>
              <Box component="span" sx={{
                display: 'inline-block',
                px: 1.25, py: 0.25,
                bgcolor: '#F0F0FF',
                color: '#5B5BD6',
                borderRadius: 1,
                fontSize: '0.75rem',
                fontWeight: 700,
              }}>
                {item.quantity}{item.unit ? ` ${item.unit}` : ''}
              </Box>
            </Box>
            {/* Delete */}
            <Tooltip title="Remove" placement="left">
              <IconButton
                className="row-del"
                size="small"
                onClick={() => handleRemove(item.id)}
                sx={{ opacity: 0, transition: 'opacity 0.1s', p: 0.5, color: '#D1D5DB', '&:hover': { color: '#EF4444', bgcolor: '#FFF0F0' } }}
              >
                <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
              </IconButton>
            </Tooltip>
          </Box>
        ))}

        {/* Inline add row */}
        <Box sx={{ borderTop: list.items.length > 0 ? '1px solid rgba(0,0,0,0.05)' : 'none' }}>
          <ItemInput listId={list.id} />
        </Box>
      </Box>

      {/* Compare CTA */}
      <Box sx={{ mt: 3 }}>
        <button
          onClick={handleCompare}
          disabled={comparing || list.items.length === 0}
          style={{
            width: '100%',
            padding: '16px 24px',
            borderRadius: 14,
            border: 'none',
            cursor: list.items.length === 0 ? 'not-allowed' : 'pointer',
            background: list.items.length === 0
              ? '#E5E7EB'
              : 'linear-gradient(135deg, #5B5BD6 0%, #9B59D0 50%, #5B5BD6 100%)',
            backgroundSize: '200% 100%',
            color: list.items.length === 0 ? '#9CA3AF' : '#fff',
            fontSize: '1rem',
            fontWeight: 700,
            fontFamily: 'inherit',
            letterSpacing: '-0.02em',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 8,
            boxShadow: list.items.length === 0 ? 'none' : '0 4px 16px rgba(91,91,214,0.35)',
            transition: 'all 0.2s',
            animation: !comparing && list.items.length > 0 ? 'pulse-ring 2.5s infinite' : 'none',
          }}
        >
          {comparing
            ? <><CircularProgress size={18} sx={{ color: 'rgba(255,255,255,0.8)', mr: 1 }} /> Checking prices…</>
            : <><StorefrontRoundedIcon style={{ fontSize: 20 }} /> Where should I shop this week?</>
          }
        </button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mt: 2, borderRadius: 2 }}>{error}</Alert>
      )}

      {comparison && (
        <Box sx={{ mt: 4 }} className="fade-up">
          <ComparisonResult result={comparison} />
        </Box>
      )}
    </Box>
  );
}
