import { Box, Typography } from '@mui/material';
import TrendingDownRoundedIcon from '@mui/icons-material/TrendingDownRounded';
import TrendingUpRoundedIcon from '@mui/icons-material/TrendingUpRounded';

const STORES = {
  Woolworths: {
    gradient: 'linear-gradient(135deg, #00A94F 0%, #00C563 100%)',
    light: '#E8F7EE',
    border: '#00A94F',
    text: '#007A38',
    shadow: 'rgba(0,169,79,0.25)',
  },
  Coles: {
    gradient: 'linear-gradient(135deg, #C0102A 0%, #E31837 100%)',
    light: '#FEECEF',
    border: '#E31837',
    text: '#A80D24',
    shadow: 'rgba(227,24,55,0.25)',
  },
};

function StoreCard({ result, isWinner, savings }) {
  const s = STORES[result.store] ?? STORES.Woolworths;

  return (
    <Box sx={{
      flex: 1, minWidth: 220,
      borderRadius: 3,
      overflow: 'hidden',
      border: '1px solid',
      borderColor: isWinner ? s.border : 'rgba(0,0,0,0.08)',
      boxShadow: isWinner ? `0 8px 24px ${s.shadow}` : '0 1px 4px rgba(0,0,0,0.05)',
      transition: 'all 0.2s',
    }}>
      {/* Store header */}
      <Box sx={{
        background: isWinner ? s.gradient : '#F9FAFB',
        px: 2.5, py: 2,
      }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1.5 }}>
          <Typography sx={{
            fontSize: '0.72rem', fontWeight: 800,
            textTransform: 'uppercase', letterSpacing: '0.1em',
            color: isWinner ? 'rgba(255,255,255,0.8)' : '#9CA3AF',
          }}>
            {result.store}
          </Typography>
          {isWinner && (
            <Box sx={{
              display: 'flex', alignItems: 'center', gap: 0.5,
              px: 1, py: 0.35,
              bgcolor: 'rgba(255,255,255,0.2)',
              borderRadius: 1,
            }}>
              <TrendingDownRoundedIcon sx={{ fontSize: 12, color: '#fff' }} />
              <Typography sx={{ fontSize: '0.65rem', fontWeight: 700, color: '#fff' }}>
                Best price
              </Typography>
            </Box>
          )}
        </Box>

        <Typography sx={{
          fontSize: '2.5rem', fontWeight: 900, lineHeight: 1,
          color: isWinner ? '#fff' : '#111',
          letterSpacing: '-0.04em',
        }}>
          ${result.totalPrice.toFixed(2)}
        </Typography>

        {isWinner && savings > 0 && (
          <Typography sx={{ fontSize: '0.78rem', color: 'rgba(255,255,255,0.75)', mt: 0.75, fontWeight: 500 }}>
            ${savings.toFixed(2)} cheaper than the alternative
          </Typography>
        )}
        {!isWinner && (
          <Typography sx={{ fontSize: '0.78rem', color: '#9CA3AF', mt: 0.75, display: 'flex', alignItems: 'center', gap: 0.4 }}>
            <TrendingUpRoundedIcon sx={{ fontSize: 14 }} />
            ${savings.toFixed(2)} more expensive
          </Typography>
        )}
      </Box>

      {/* Item breakdown */}
      <Box sx={{ bgcolor: '#fff', px: 2.5, py: 1.5 }}>
        {result.items.map((item, idx) => (
          <Box
            key={item.name}
            sx={{
              display: 'flex', justifyContent: 'space-between', alignItems: 'center',
              py: 0.7,
              borderBottom: idx < result.items.length - 1 ? '1px solid rgba(0,0,0,0.05)' : 'none',
            }}
          >
            <Typography noWrap sx={{ fontSize: '0.82rem', color: '#374151', flex: 1, mr: 2 }}>
              {item.name}
            </Typography>
            <Typography sx={{
              fontSize: '0.82rem', fontWeight: 700, flexShrink: 0,
              color: item.available ? '#111' : '#D1D5DB',
            }}>
              {item.available ? `$${item.price?.toFixed(2) ?? '—'}` : 'Not found'}
            </Typography>
          </Box>
        ))}
      </Box>
    </Box>
  );
}

export function ComparisonResult({ result }) {
  const { cheaperStore, savings, woolworths, coles } = result;
  const s = STORES[cheaperStore] ?? STORES.Woolworths;

  return (
    <Box>
      {/* Hero banner */}
      <Box sx={{
        borderRadius: 3,
        background: s.gradient,
        p: 3,
        mb: 3,
        display: 'flex',
        alignItems: 'center',
        gap: 2,
        boxShadow: `0 8px 28px ${s.shadow}`,
      }}>
        <Box sx={{
          width: 52, height: 52, borderRadius: 2.5, flexShrink: 0,
          bgcolor: 'rgba(255,255,255,0.2)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <TrendingDownRoundedIcon sx={{ color: '#fff', fontSize: 28 }} />
        </Box>
        <Box>
          <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.75rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', mb: 0.25 }}>
            Recommendation
          </Typography>
          <Typography sx={{ color: '#fff', fontWeight: 800, fontSize: '1.2rem', lineHeight: 1.2, letterSpacing: '-0.02em' }}>
            Shop at {cheaperStore} this week
          </Typography>
          <Typography sx={{ color: 'rgba(255,255,255,0.75)', fontSize: '0.85rem', mt: 0.5 }}>
            You'll save <strong style={{ color: '#fff' }}>${savings.toFixed(2)}</strong> on this basket
          </Typography>
        </Box>
      </Box>

      {/* Side-by-side store cards */}
      <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap' }}>
        <StoreCard result={woolworths} isWinner={cheaperStore === 'Woolworths'} savings={savings} />
        <StoreCard result={coles}      isWinner={cheaperStore === 'Coles'}      savings={savings} />
      </Box>
    </Box>
  );
}
