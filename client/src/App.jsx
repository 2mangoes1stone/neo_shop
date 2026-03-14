import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  Box, Typography, List, IconButton, TextField,
  Button, Tooltip, CircularProgress,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import ReceiptLongRoundedIcon from '@mui/icons-material/ReceiptLongRounded';
import ShoppingCartRoundedIcon from '@mui/icons-material/ShoppingCartRounded';
import { GET_SHOPPING_LISTS } from './graphql/queries.js';
import { CREATE_SHOPPING_LIST, DELETE_SHOPPING_LIST } from './graphql/mutations.js';
import { ShoppingListView } from './components/ShoppingListView.jsx';

const W = 268;

export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [newListName, setNewListName] = useState('');

  const { data, loading } = useQuery(GET_SHOPPING_LISTS);

  const [createList] = useMutation(CREATE_SHOPPING_LIST, {
    refetchQueries: [GET_SHOPPING_LISTS],
    awaitRefetchQueries: true,
  });
  const [deleteList] = useMutation(DELETE_SHOPPING_LIST, {
    refetchQueries: [GET_SHOPPING_LISTS],
    onCompleted: () => setSelectedId(null),
  });

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!newListName.trim()) return;
    const { data } = await createList({ variables: { name: newListName.trim() } });
    setSelectedId(data.createShoppingList.id);
    setNewListName('');
  };

  const selectedList = data?.shoppingLists?.find((l) => l.id === selectedId);

  return (
    <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>

      {/* ─── Sidebar ─── */}
      <Box sx={{
        width: W, flexShrink: 0,
        display: 'flex', flexDirection: 'column',
        bgcolor: '#111318',
        borderRight: '1px solid rgba(255,255,255,0.05)',
        height: '100vh',
        overflow: 'hidden',
      }}>
        {/* Brand */}
        <Box sx={{ px: 2.5, pt: 2.5, pb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.25, mb: 0.5 }}>
            <Box sx={{
              width: 32, height: 32, borderRadius: 1.5, flexShrink: 0,
              background: 'linear-gradient(135deg, #5B5BD6 0%, #9B59D0 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              boxShadow: '0 2px 8px rgba(91,91,214,0.4)',
            }}>
              <ShoppingCartRoundedIcon sx={{ fontSize: 16, color: '#fff' }} />
            </Box>
            <Box>
              <Typography sx={{ color: '#fff', fontWeight: 700, fontSize: '0.95rem', lineHeight: 1 }}>
                neo_shop
              </Typography>
              <Typography sx={{ color: 'rgba(255,255,255,0.35)', fontSize: '0.65rem', mt: 0.2 }}>
                Woolworths vs Coles
              </Typography>
            </Box>
          </Box>
        </Box>

        {/* New list form */}
        <Box component="form" onSubmit={handleCreate} sx={{ px: 2, mb: 1.5 }}>
          <Box sx={{ display: 'flex', gap: 0.75 }}>
            <Box sx={{
              flex: 1,
              bgcolor: 'rgba(255,255,255,0.07)',
              border: '1px solid rgba(255,255,255,0.08)',
              borderRadius: 1.5,
              display: 'flex', alignItems: 'center', px: 1.25,
              transition: 'border-color 0.15s',
              '&:focus-within': { borderColor: 'rgba(91,91,214,0.6)', bgcolor: 'rgba(255,255,255,0.09)' },
            }}>
              <input
                value={newListName}
                onChange={(e) => setNewListName(e.target.value)}
                placeholder="New list…"
                required
                style={{
                  flex: 1, background: 'none', border: 'none', outline: 'none',
                  color: '#fff', fontSize: '0.82rem', padding: '7px 0',
                  fontFamily: 'inherit',
                }}
              />
            </Box>
            <button
              type="submit"
              style={{
                width: 32, height: 32, borderRadius: 8, flexShrink: 0,
                background: 'linear-gradient(135deg, #5B5BD6, #9B59D0)',
                border: 'none', cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 2px 6px rgba(91,91,214,0.3)',
              }}
            >
              <AddRoundedIcon sx={{ color: '#fff', fontSize: 17 }} />
            </button>
          </Box>
        </Box>

        {/* Section label */}
        <Typography sx={{
          px: 2.5, mb: 0.5,
          color: 'rgba(255,255,255,0.25)',
          fontSize: '0.62rem', fontWeight: 700,
          textTransform: 'uppercase', letterSpacing: '0.09em',
        }}>
          Lists
        </Typography>

        {/* List items */}
        <Box sx={{ flex: 1, overflowY: 'auto', px: 1.5, pb: 2 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', pt: 3 }}>
              <CircularProgress size={18} sx={{ color: 'rgba(255,255,255,0.2)' }} />
            </Box>
          ) : data?.shoppingLists?.length === 0 ? (
            <Typography sx={{ color: 'rgba(255,255,255,0.2)', fontSize: '0.78rem', px: 1, pt: 0.5 }}>
              No lists yet
            </Typography>
          ) : (
            <List disablePadding>
              {data?.shoppingLists?.map((list) => {
                const active = list.id === selectedId;
                return (
                  <Box
                    key={list.id}
                    onClick={() => setSelectedId(list.id)}
                    sx={{
                      display: 'flex', alignItems: 'center', gap: 1,
                      px: 1.25, py: 0.9,
                      borderRadius: 1.5, mb: 0.25,
                      cursor: 'pointer',
                      bgcolor: active ? 'rgba(91,91,214,0.2)' : 'transparent',
                      border: '1px solid',
                      borderColor: active ? 'rgba(91,91,214,0.35)' : 'transparent',
                      transition: 'all 0.12s',
                      '&:hover': { bgcolor: active ? 'rgba(91,91,214,0.22)' : 'rgba(255,255,255,0.05)' },
                      '&:hover .del': { opacity: 1 },
                    }}
                  >
                    <ReceiptLongRoundedIcon sx={{ fontSize: 14, color: active ? '#9898F0' : 'rgba(255,255,255,0.3)', flexShrink: 0 }} />
                    <Box sx={{ flex: 1, minWidth: 0 }}>
                      <Typography noWrap sx={{ fontSize: '0.83rem', fontWeight: active ? 600 : 400, color: active ? '#fff' : 'rgba(255,255,255,0.65)', lineHeight: 1.3 }}>
                        {list.name}
                      </Typography>
                      <Typography sx={{ fontSize: '0.68rem', color: 'rgba(255,255,255,0.25)' }}>
                        {list.items.length} item{list.items.length !== 1 ? 's' : ''}
                      </Typography>
                    </Box>
                    <Tooltip title="Delete" placement="right">
                      <IconButton
                        className="del"
                        size="small"
                        onClick={(e) => { e.stopPropagation(); deleteList({ variables: { id: list.id } }); }}
                        sx={{ opacity: 0, color: 'rgba(255,255,255,0.3)', transition: 'opacity 0.12s', p: 0.4, '&:hover': { color: '#ff6b6b', bgcolor: 'rgba(255,100,100,0.1)' } }}
                      >
                        <DeleteOutlineRoundedIcon sx={{ fontSize: 14 }} />
                      </IconButton>
                    </Tooltip>
                  </Box>
                );
              })}
            </List>
          )}
        </Box>

        {/* Footer */}
        <Box sx={{ px: 2.5, py: 1.5, borderTop: '1px solid rgba(255,255,255,0.05)' }}>
          <Typography sx={{ fontSize: '0.65rem', color: 'rgba(255,255,255,0.18)' }}>
            Prices sourced live from store websites
          </Typography>
        </Box>
      </Box>

      {/* ─── Main ─── */}
      <Box component="main" sx={{ flex: 1, overflow: 'auto', bgcolor: '#F5F5F7' }}>
        {selectedList ? (
          <ShoppingListView key={selectedList.id} list={selectedList} />
        ) : (
          <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 2 }}>
            <Box sx={{
              width: 80, height: 80, borderRadius: 3,
              background: 'linear-gradient(135deg, #EEF2FF 0%, #E0E7FF 100%)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
            }}>
              <ShoppingCartRoundedIcon sx={{ fontSize: 36, color: '#5B5BD6' }} />
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="h6" sx={{ mb: 0.5 }}>Create your shopping list</Typography>
              <Typography variant="body2" color="text.secondary">
                Type a name in the sidebar and hit + to get started
              </Typography>
            </Box>
          </Box>
        )}
      </Box>
    </Box>
  );
}
