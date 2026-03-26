import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Button,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab
} from '@mui/material';
import {
  AttachMoney as MoneyIcon,
  AccountBalance as BankIcon,
  Receipt as ReceiptIcon,
  TrendingUp as TrendingUpIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { financeService } from '../../../services/api';
import toast from 'react-hot-toast';

const FinanceManagement = () => {
  const [activeTab, setActiveTab] = useState(0);
  const [financialOverview, setFinancialOverview] = useState({
    totalRevenue: 0,
    pendingPayouts: 0,
    todaysRevenue: 0,
    monthlyRevenue: 0
  });

  const [payouts, setPayouts] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedPayout, setSelectedPayout] = useState(null);
  const [payoutStatus, setPayoutStatus] = useState('');
  const [payoutNotes, setPayoutNotes] = useState('');
  const [openPayoutDialog, setOpenPayoutDialog] = useState(false);

  // Fetch finance data from API
  useEffect(() => {
    const fetchFinanceData = async () => {
      try {
        setLoading(true);

        // Fetch financial overview
        const overviewResponse = await financeService.getFinancialOverview();
        if (overviewResponse.data) {
          setFinancialOverview(overviewResponse.data);
        }

        // Fetch transactions
        const transactionsResponse = await financeService.getTransactions();
        if (transactionsResponse.data) {
          setTransactions(transactionsResponse.data.data || transactionsResponse.data || []);
        }

        // Note: Payouts and Wallets would need separate backend endpoints
        // For now, we'll show empty arrays if those endpoints aren't available
      } catch (error) {
        console.error('Error fetching finance data:', error);
        toast.error('Failed to load finance data');
      } finally {
        setLoading(false);
      }
    };

    fetchFinanceData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'warning';
      case 'processed': return 'success';
      case 'completed': return 'success';
      case 'failed': return 'error';
      case 'active': return 'success';
      case 'inactive': return 'default';
      default: return 'default';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'credit': return 'success';
      case 'debit': return 'error';
      default: return 'default';
    }
  };

  const handleOpenPayoutDialog = (payout) => {
    setSelectedPayout(payout);
    setPayoutStatus(payout.status);
    setPayoutNotes(payout.notes);
    setOpenPayoutDialog(true);
  };

  const handleClosePayoutDialog = () => {
    setOpenPayoutDialog(false);
    setSelectedPayout(null);
    setPayoutStatus('');
    setPayoutNotes('');
  };

  const handleUpdatePayout = async () => {
    try {
      await financeService.updatePayoutStatus(selectedPayout.id, payoutStatus, payoutNotes);
      toast.success('Payout status updated successfully');
      // Update local state
      setPayouts(prev => prev.map(p =>
        p.id === selectedPayout.id ? { ...p, status: payoutStatus, notes: payoutNotes } : p
      ));
      handleClosePayoutDialog();
    } catch (error) {
      console.error('Error updating payout:', error);
      toast.error('Failed to update payout status');
    }
  };

  const handleProcessBulkPayouts = async () => {
    try {
      await financeService.processBulkPayouts();
      toast.success('All pending payouts processed successfully');
      // Refresh payouts list
      fetchFinanceData();
    } catch (error) {
      console.error('Error processing bulk payouts:', error);
      toast.error('Failed to process bulk payouts');
    }
  };

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" gutterBottom>
        Finance Management
      </Typography>

      <Grid container spacing={3} sx={{ mb: 3 }}>
        {/* Financial Overview Cards */}
        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <MoneyIcon color="primary" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Total Revenue</Typography>
                  <Typography variant="h4">₹{financialOverview.totalRevenue.toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <BankIcon color="secondary" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Pending Payouts</Typography>
                  <Typography variant="h4">₹{financialOverview.pendingPayouts.toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <ReceiptIcon color="success" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Today's Revenue</Typography>
                  <Typography variant="h4">₹{financialOverview.todaysRevenue.toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card>
            <CardContent>
              <Box display="flex" alignItems="center">
                <TrendingUpIcon color="info" sx={{ fontSize: 40 }} />
                <Box ml={2}>
                  <Typography color="textSecondary" variant="h6">Monthly Revenue</Typography>
                  <Typography variant="h4">₹{financialOverview.monthlyRevenue.toLocaleString()}</Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Tabs for different finance sections */}
      <Card>
        <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
          <Tabs value={activeTab} onChange={(e, newValue) => setActiveTab(newValue)}>
            <Tab label="Payouts" />
            <Tab label="Wallets" />
            <Tab label="Transactions" />
          </Tabs>
        </Box>

        {/* Payouts Tab */}
        {activeTab === 0 && (
          <CardContent>
            <Box display="flex" justifyContent="space-between" mb={2}>
              <Typography variant="h6">Vendor Payouts</Typography>
              <Button
                variant="contained"
                startIcon={<RefreshIcon />}
                onClick={handleProcessBulkPayouts}
              >
                Process All Pending
              </Button>
            </Box>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Vendor</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Requested Date</TableCell>
                    <TableCell>Notes</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {payouts.map((payout) => (
                    <TableRow key={payout.id}>
                      <TableCell>
                        <div>
                          <div>{payout.vendor.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#666' }}>
                            {payout.vendor.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>₹{payout.amount.toLocaleString()}</TableCell>
                      <TableCell>
                        <Chip
                          label={payout.status}
                          size="small"
                          color={getStatusColor(payout.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{payout.requestedAt}</TableCell>
                      <TableCell>{payout.notes}</TableCell>
                      <TableCell>
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleOpenPayoutDialog(payout)}
                        >
                          Update
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}

        {/* Wallets Tab */}
        {activeTab === 1 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>Vendor Wallets</Typography>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Vendor</TableCell>
                    <TableCell>Balance</TableCell>
                    <TableCell>Currency</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Last Updated</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {wallets.map((wallet) => (
                    <TableRow key={wallet.id}>
                      <TableCell>
                        <div>
                          <div>{wallet.user.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#666' }}>
                            {wallet.user.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>₹{wallet.balance.toLocaleString()}</TableCell>
                      <TableCell>{wallet.currency}</TableCell>
                      <TableCell>
                        <Chip
                          label={wallet.status}
                          size="small"
                          color={getStatusColor(wallet.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{wallet.lastUpdated}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}

        {/* Transactions Tab */}
        {activeTab === 2 && (
          <CardContent>
            <Typography variant="h6" gutterBottom>User Transactions</Typography>

            <TableContainer component={Paper}>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>User</TableCell>
                    <TableCell>Type</TableCell>
                    <TableCell>Amount</TableCell>
                    <TableCell>Description</TableCell>
                    <TableCell>Reference</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {transactions.map((transaction) => (
                    <TableRow key={transaction.id}>
                      <TableCell>
                        <div>
                          <div>{transaction.user.name}</div>
                          <div style={{ fontSize: '0.8rem', color: '#666' }}>
                            {transaction.user.email}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={transaction.type}
                          size="small"
                          color={getTypeColor(transaction.type)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>₹{transaction.amount.toLocaleString()}</TableCell>
                      <TableCell>{transaction.description}</TableCell>
                      <TableCell>{transaction.referenceId}</TableCell>
                      <TableCell>
                        <Chip
                          label={transaction.status}
                          size="small"
                          color={getStatusColor(transaction.status)}
                          variant="outlined"
                        />
                      </TableCell>
                      <TableCell>{transaction.createdAt}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </CardContent>
        )}
      </Card>

      {/* Payout Update Dialog */}
      <Dialog open={openPayoutDialog} onClose={handleClosePayoutDialog} maxWidth="sm" fullWidth>
        <DialogTitle>Update Payout Status</DialogTitle>
        <DialogContent dividers>
          {selectedPayout && (
            <>
              <Typography variant="h6" gutterBottom>
                Vendor: {selectedPayout.vendor.name}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                Email: {selectedPayout.vendor.email}
              </Typography>
              <Typography variant="subtitle1" gutterBottom>
                Amount: ₹{selectedPayout.amount.toLocaleString()}
              </Typography>

              <FormControl fullWidth margin="normal">
                <InputLabel>Status</InputLabel>
                <Select
                  value={payoutStatus}
                  onChange={(e) => setPayoutStatus(e.target.value)}
                  label="Status"
                >
                  <MenuItem value="pending">Pending</MenuItem>
                  <MenuItem value="processed">Processed</MenuItem>
                  <MenuItem value="failed">Failed</MenuItem>
                </Select>
              </FormControl>

              <TextField
                margin="dense"
                label="Notes"
                fullWidth
                variant="outlined"
                value={payoutNotes}
                onChange={(e) => setPayoutNotes(e.target.value)}
                multiline
                rows={3}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleClosePayoutDialog}>Cancel</Button>
          <Button variant="contained" onClick={handleUpdatePayout}>
            Update Status
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default FinanceManagement;