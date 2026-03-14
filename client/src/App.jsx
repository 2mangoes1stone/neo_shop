import { useState } from 'react';
import { useQuery, useMutation } from '@apollo/client';
import {
  Box, Drawer, AppBar, Toolbar, Typography, List, ListItemButton,
  ListItemText, IconButton, TextField, Button, Divider, Tooltip,
  CircularProgress,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import { GET_SHOPPING_LISTS } from './graphql/queries.js';
import { CREATE_SHOPPING_LIST, DELETE_SHOPPING_LIST } from './graphql/mutations.js';
import { ShoppingListView } from './components/ShoppingListView.jsx';

const DRAWER_WIDTH = 272;

export default function App() {
  const [selectedId, setSelectedId] = useState(null);
  const [newListName, setNewListName] = useState('');

  const { data, loading } = useQuery(GET_SHOPPING_LISTS);

  const [createList] = useMutation(CREATE_SHOPPING_LIST, {
    refetchQueries: [GET_SHOPPING_LISTS],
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
    <Box sx={{ display: 'flex', minHeight: '100vh' }}>
      {/* Top bar */}
      <AppBar position="fixed" sx={{ zIndex: (t) => t.zIndex.drawer + 1, bgcolor: 'primary.main' }}>
        <Toolbar gap={1}>
          <ShoppingCartIcon sx={{ mr: 1 }} />
          <Typography variant="h6" sx={{ flexGrow: 1, letterSpacing: '-0.5px' }}>
            neo_shop
          </Typography>
          <Typography variant="caption" sx={{ opacity: 0.7 }}>
            Woolworths vs Coles
          </Typography>
        </Toolbar>
      </AppBar>

      {/* Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          width: DRAWER_WIDTH,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: DRAWER_WIDTH,
            boxSizing: 'border-box',
            bgcolor: 'background.paper',
            borderRight: '1px solid',
            borderColor: 'divider',
            pt: '64px',
          },
        }}
      >
        <Box sx={{ p: 2 }}>
          <Typography variant="overline" color="text.secondary" sx={{ pl: 1 }}>
            My Lists
          </Typography>

          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', mt: 2 }}>
              <CircularProgress size={24} />
            </Box>
          ) : (
            <List dense disablePadding sx={{ mt: 0.5 }}>
              {data?.shoppingLists?.map((list) => (
                <ListItemButton
                  key={list.id}
                  selected={list.id === selectedId}
                  onClick={() => setSelectedId(list.id)}
                  sx={{ borderRadius: 2, mb: 0.5 }}
                >
                  <ListItemText
                    primary={list.name}
                    secondary={`${list.items.length} item${list.items.length !== 1 ? 's' : ''}`}
                    primaryTypographyProps={{ fontSize: '0.9rem', fontWeight: list.id === selectedId ? 600 : 400 }}
                  />
                  <Tooltip title="Delete list">
                    <IconButton
                      size="small"
                      onClick={(e) => { e.stopPropagation(); deleteList({ variables: { id: list.id } }); }}
                      sx={{ opacity: 0.4, '&:hover': { opacity: 1, color: 'error.main' } }}
                    >
                      <DeleteOutlineIcon fontSize="small" />
                    </IconButton>
                  </Tooltip>
                </ListItemButton>
              ))}
            </List>
          )}

          <Divider sx={{ my: 2 }} />

          <Box component="form" onSubmit={handleCreate} sx={{ display: 'flex', gap: 1 }}>
            <TextField
              size="small"
              placeholder="New list name"
              value={newListName}
              onChange={(e) => setNewListName(e.target.value)}
              fullWidth
              required
            />
            <Button type="submit" variant="contained" sx={{ minWidth: 0, px: 1.5 }}>
              <AddIcon fontSize="small" />
            </Button>
          </Box>
        </Box>
      </Drawer>

      {/* Main content */}
      <Box component="main" sx={{ flexGrow: 1, pt: '64px', bgcolor: 'background.default', minHeight: '100vh' }}>
        {selectedList ? (
          <ShoppingListView key={selectedList.id} list={selectedList} />
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '80vh', gap: 2 }}>
            <ShoppingCartIcon sx={{ fontSize: 64, color: 'divider' }} />
            <Typography color="text.secondary">
              Select or create a shopping list to get started
            </Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
}
