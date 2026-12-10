import React, { useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  Grid,
  Tab,
  Tabs,
  Typography,
} from '@mui/material';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext';
import { authFetchJson } from '../utils/apiClient';

const MyActivity = ({ theme }) => {
  const { getAuthHeaders } = useAuth();
  const [tab, setTab] = useState('matches');
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState('');
  const [activity, setActivity] = useState({ foundReports: [], lostReports: [], claimedItems: [] });
  const [matches, setMatches] = useState([]);

  useEffect(() => {
    const controller = new AbortController();

    async function loadDashboard() {
      setLoading(true);
      setErrorMsg('');
      try {
        const [activityData, matchData] = await Promise.all([
          authFetchJson('/api/myActivity', getAuthHeaders, { method: 'GET', signal: controller.signal }),
          authFetchJson('/api/matches', getAuthHeaders, { method: 'GET', signal: controller.signal }),
        ]);

        if (!controller.signal.aborted) {
          setActivity({
            foundReports: activityData?.foundReports || [],
            lostReports: activityData?.lostReports || [],
            claimedItems: activityData?.claimedItems || [],
          });
          setMatches(matchData?.matches || []);
        }
      } catch (err) {
        if (!controller.signal.aborted) {
          setErrorMsg(err.message || 'Unable to load activity and matches.');
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }

    loadDashboard();
    return () => controller.abort();
  }, [getAuthHeaders]);

  const isDark = theme === 'dark';

  return (
    <Box
      sx={{
        maxWidth: 1100,
        mx: 'auto',
        px: 2,
        py: 4,
        mb: 12,
        color: isDark ? '#f5f5f5' : '#222',
      }}
    >
      <Typography variant="h4" component="h1" align="center" sx={{ fontWeight: 700, mb: 1 }}>
        My Activity &amp; Smart Matches
      </Typography>
      <Typography variant="body1" align="center" sx={{ mb: 3, color: isDark ? '#ccc' : '#555' }}>
        Track items you reported, items you claimed, and automatic potential matches between lost and found reports.
      </Typography>

      {errorMsg && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {errorMsg}
        </Alert>
      )}

      <Tabs
        value={tab}
        onChange={(_e, next) => setTab(next)}
        centered
        textColor="secondary"
        indicatorColor="secondary"
        sx={{ mb: 3 }}
      >
        <Tab label={`Smart Matches (${matches.length})`} value="matches" />
        <Tab label={`My Lost Reports (${activity.lostReports.length})`} value="lost" />
        <Tab label={`My Found Reports (${activity.foundReports.length})`} value="found" />
        <Tab label={`My Claims (${activity.claimedItems.length})`} value="claimed" />
      </Tabs>

      {loading ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 6 }} role="status" aria-label="Loading activity">
          <CircularProgress color="secondary" />
        </Box>
      ) : (
        <>
          {tab === 'matches' && (
            <Grid container spacing={2}>
              {matches.length === 0 ? (
                <Grid item xs={12}>
                  <Alert severity="info">
                    No automatic lost-and-found matches yet. Check the Found Items gallery or report a missing item.
                  </Alert>
                </Grid>
              ) : (
                matches.map((match) => (
                  <Grid item xs={12} md={6} key={`${match.lostItemId}-${match.foundItemId}`}>
                    <Card sx={{ backgroundColor: isDark ? '#2a2a2a' : '#fff', color: isDark ? '#f5f5f5' : '#222' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Chip label={`${match.subcategory || match.category}`} color="secondary" size="small" />
                          <Chip label={`${match.score}% match`} color="success" size="small" variant="outlined" />
                        </Box>
                        <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                          Found Item: {match.foundDescription}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 0.5, color: isDark ? '#ccc' : '#555' }}>
                          Place: {match.foundPlace || 'Not specified'} | Date: {match.foundDate || 'N/A'}
                        </Typography>
                        <Typography variant="body2" sx={{ mt: 1, color: isDark ? '#bbb' : '#666' }}>
                          Matches lost report: {match.lostDescription}
                        </Typography>
                        <Button
                          component={Link}
                          to={`/details/${match.foundItemId}`}
                          variant="contained"
                          color="secondary"
                          size="small"
                          sx={{ mt: 2, textTransform: 'none' }}
                        >
                          Inspect &amp; Claim
                        </Button>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          )}

          {tab === 'lost' && (
            <Grid container spacing={2}>
              {activity.lostReports.length === 0 ? (
                <Grid item xs={12}>
                  <Alert severity="info">You have not reported any lost items yet.</Alert>
                </Grid>
              ) : (
                activity.lostReports.map((item) => (
                  <Grid item xs={12} md={6} key={item._id}>
                    <Card sx={{ backgroundColor: isDark ? '#2a2a2a' : '#fff', color: isDark ? '#f5f5f5' : '#222' }}>
                      <CardContent>
                        <Typography variant="h6">{item.subcategory || item.category}</Typography>
                        <Typography variant="body2" sx={{ my: 1 }}>{item.description}</Typography>
                        <Typography variant="caption" display="block">
                          Lost at {item.place || 'unspecified location'} on {item.date || 'N/A'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          )}

          {tab === 'found' && (
            <Grid container spacing={2}>
              {activity.foundReports.length === 0 ? (
                <Grid item xs={12}>
                  <Alert severity="info">You have not reported any found items yet.</Alert>
                </Grid>
              ) : (
                activity.foundReports.map((item) => (
                  <Grid item xs={12} md={6} key={item._id}>
                    <Card sx={{ backgroundColor: isDark ? '#2a2a2a' : '#fff', color: isDark ? '#f5f5f5' : '#222' }}>
                      <CardContent>
                        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 1 }}>
                          <Typography variant="h6">{item.subcategory || item.category}</Typography>
                          <Chip
                            label={item.isClaimed ? 'Claimed' : 'Available'}
                            color={item.isClaimed ? 'success' : 'secondary'}
                            size="small"
                          />
                        </Box>
                        <Typography variant="body2" sx={{ my: 1 }}>{item.description}</Typography>
                        <Typography variant="caption" display="block">
                          Found at {item.place || 'unspecified location'} on {item.date || 'N/A'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          )}

          {tab === 'claimed' && (
            <Grid container spacing={2}>
              {activity.claimedItems.length === 0 ? (
                <Grid item xs={12}>
                  <Alert severity="info">You have not claimed any items yet.</Alert>
                </Grid>
              ) : (
                activity.claimedItems.map((item) => (
                  <Grid item xs={12} md={6} key={item._id}>
                    <Card sx={{ backgroundColor: isDark ? '#2a2a2a' : '#fff', color: isDark ? '#f5f5f5' : '#222' }}>
                      <CardContent>
                        <Typography variant="h6">{item.subcategory || item.category}</Typography>
                        <Typography variant="body2" sx={{ my: 1 }}>{item.description}</Typography>
                        <Typography variant="caption" display="block">
                          Found at {item.place || 'unspecified location'} | Claimed on{' '}
                          {item.claimedAt ? new Date(item.claimedAt).toLocaleDateString() : 'N/A'}
                        </Typography>
                      </CardContent>
                    </Card>
                  </Grid>
                ))
              )}
            </Grid>
          )}
        </>
      )}
    </Box>
  );
};

export default MyActivity;
