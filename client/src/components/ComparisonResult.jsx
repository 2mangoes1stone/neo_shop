import {
  Box, Typography, Card, CardContent, Chip, Divider,
  List, ListItem, ListItemText, Alert,
} from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import SavingsIcon from '@mui/icons-material/Savings';

function StoreCard({ result, isWinner }) {
  return (
    <Card
      variant="outlined"
      sx={{
        flex: 1,
        borderRadius: 3,
        borderWidth: isWinner ? 2 : 1,
        borderColor: isWinner ? 'primary.main' : 'divider',
        position: 'relative',
        overflow: 'visible',
      }}
    >
      {isWinner && (
        <Chip
          icon={<CheckCircleIcon />}
          label="Cheaper"
          color="primary"
          size="small"
          sx={{ position: 'absolute', top: -12, left: 16, fontWeight: 600 }}
        />
      )}
      <CardContent sx={{ pt: isWinner ? 3 : 2 }}>
        <Typography variant="overline" color="text.secondary">{result.store}</Typography>
        <Typography variant="h4" fontWeight={700} color={isWinner ? 'primary.main' : 'text.primary'} sx={{ mb: 2 }}>
          ${result.totalPrice.toFixed(2)}
        </Typography>
        <Divider sx={{ mb: 1.5 }} />
        <List dense disablePadding>
          {result.items.map((item) => (
            <ListItem key={item.name} disableGutters sx={{ py: 0.25 }}>
              <ListItemText
                primary={item.name}
                primaryTypographyProps={{ variant: 'body2', color: 'text.secondary' }}
              />
              <Typography variant="body2" fontWeight={500}>
                {item.available ? `$${item.price?.toFixed(2) ?? '—'}` : (
                  <Typography component="span" variant="body2" color="text.disabled">Not found</Typography>
                )}
              </Typography>
            </ListItem>
          ))}
        </List>
      </CardContent>
    </Card>
  );
}

export function ComparisonResult({ result }) {
  const { cheaperStore, savings, woolworths, coles } = result;

  return (
    <Box>
      <Alert
        icon={<SavingsIcon />}
        severity="success"
        sx={{ mb: 3, borderRadius: 3, alignItems: 'center' }}
      >
        <Typography fontWeight={700}>Shop at {cheaperStore} this week</Typography>
        <Typography variant="body2">
          You'll save <strong>${savings.toFixed(2)}</strong> compared to the other store.
        </Typography>
      </Alert>

      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <StoreCard result={woolworths} isWinner={cheaperStore === 'Woolworths'} />
        <StoreCard result={coles} isWinner={cheaperStore === 'Coles'} />
      </Box>
    </Box>
  );
}
