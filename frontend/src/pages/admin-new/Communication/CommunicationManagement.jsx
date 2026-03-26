import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Grid,
  TextField,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Typography,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem
} from '@mui/material';
import {
  Send as SendIcon,
  Reply as ReplyIcon,
  Delete as DeleteIcon,
  Close as CloseIcon
} from '@mui/icons-material';
import { feedbackService } from '../../../services/api';
import toast from 'react-hot-toast';

const CommunicationManagement = () => {
  const [feedbacks, setFeedbacks] = useState([]);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [openResponseDialog, setOpenResponseDialog] = useState(false);
  const [selectedFeedback, setSelectedFeedback] = useState(null);
  const [responseText, setResponseText] = useState('');

  // Fetch feedback data from API
  useEffect(() => {
    const fetchFeedbackData = async () => {
      try {
        setLoading(true);
        const response = await feedbackService.getFeedbacks();
        if (response.data) {
          setFeedbacks(response.data.data || response.data || []);
        }
      } catch (error) {
        console.error('Error fetching feedback data:', error);
        toast.error('Failed to load feedback data');
      } finally {
        setLoading(false);
      }
    };

    fetchFeedbackData();
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'new': return 'warning';
      case 'in-progress': return 'info';
      case 'resolved': return 'success';
      case 'read': return 'default';
      case 'unread': return 'secondary';
      default: return 'default';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'low': return 'default';
      case 'medium': return 'warning';
      case 'high': return 'error';
      case 'critical': return 'error';
      default: return 'default';
    }
  };

  const handleOpenResponseDialog = (feedback) => {
    setSelectedFeedback(feedback);
    setOpenResponseDialog(true);
  };

  const handleCloseResponseDialog = () => {
    setOpenResponseDialog(false);
    setSelectedFeedback(null);
    setResponseText('');
  };

  const handleSendResponse = async () => {
    try {
      await feedbackService.respondToFeedback(selectedFeedback.id, responseText);
      toast.success('Response sent successfully');
      // Update the local feedback list to reflect the response
      setFeedbacks(prev => prev.map(fb => 
        fb.id === selectedFeedback.id ? { ...fb, response: responseText, status: 'resolved' } : fb
      ));
      handleCloseResponseDialog();
    } catch (error) {
      console.error('Error sending response:', error);
      toast.error('Failed to send response');
    }
  };

  const filteredFeedbacks = feedbacks.filter(fb => {
    return (
      (!filterStatus || fb.status === filterStatus) &&
      (!filterType || fb.category === filterType)
    );
  });

  return (
    <Box sx={{ padding: 3 }}>
      <Typography variant="h4" gutterBottom>
        Communication Management
      </Typography>

      <Grid container spacing={3}>
        {/* Feedback Management */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardHeader
              title="Feedback Management"
              action={
                <Box display="flex" gap={1}>
                  <FormControl size="small" sx={{ minWidth: 120 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      label="Status"
                    >
                      <MenuItem value="">All</MenuItem>
                      <MenuItem value="new">New</MenuItem>
                      <MenuItem value="in-progress">In Progress</MenuItem>
                      <MenuItem value="resolved">Resolved</MenuItem>
                    </Select>
                  </FormControl>

                  <FormControl size="small" sx={{ minWidth: 150 }}>
                    <InputLabel>Type</InputLabel>
                    <Select
                      value={filterType}
                      onChange={(e) => setFilterType(e.target.value)}
                      label="Type"
                    >
                      <MenuItem value="">All</MenuItem>
                      <MenuItem value="Course Feedback">Course Feedback</MenuItem>
                      <MenuItem value="Technical Support">Technical Support</MenuItem>
                      <MenuItem value="Feature Request">Feature Request</MenuItem>
                      <MenuItem value="Billing Issue">Billing Issue</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              }
            />
            <CardContent>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>User</TableCell>
                      <TableCell>Subject</TableCell>
                      <TableCell>Category</TableCell>
                      <TableCell>Rating</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {filteredFeedbacks.map((feedback) => (
                      <TableRow key={feedback.id}>
                        <TableCell>
                          <div>
                            <div>{feedback.user?.name || feedback.name}</div>
                            <div style={{ fontSize: '0.8rem', color: '#666' }}>
                              {feedback.user?.email || feedback.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{feedback.subject}</TableCell>
                        <TableCell>
                          <Chip
                            label={feedback.category}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          {'★'.repeat(feedback.rating) + '☆'.repeat(5 - feedback.rating)}
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={feedback.status}
                            size="small"
                            color={getStatusColor(feedback.status)}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>{feedback.createdAt}</TableCell>
                        <TableCell>
                          <IconButton
                            size="small"
                            onClick={() => handleOpenResponseDialog(feedback)}
                            disabled={feedback.status === 'resolved'}
                          >
                            <ReplyIcon />
                          </IconButton>
                          <IconButton size="small">
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>

              <Box sx={{ mt: 2, display: 'flex', justifyContent: 'center' }}>
                <Pagination
                  count={totalPages}
                  page={currentPage}
                  onChange={(e, page) => setCurrentPage(page)}
                />
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Message Management */}
        <Grid item xs={12} lg={6}>
          <Card>
            <CardHeader title="Message Management" />
            <CardContent>
              <TableContainer component={Paper}>
                <Table>
                  <TableHead>
                    <TableRow>
                      <TableCell>Sender</TableCell>
                      <TableCell>Subject</TableCell>
                      <TableCell>Type</TableCell>
                      <TableCell>Priority</TableCell>
                      <TableCell>Status</TableCell>
                      <TableCell>Date</TableCell>
                      <TableCell>Actions</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {messages.map((message) => (
                      <TableRow key={message.id}>
                        <TableCell>
                          <div>
                            <div>{message.sender.name}</div>
                            <div style={{ fontSize: '0.8rem', color: '#666' }}>
                              {message.sender.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell>{message.subject}</TableCell>
                        <TableCell>
                          <Chip
                            label={message.type}
                            size="small"
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={message.priority}
                            size="small"
                            color={getPriorityColor(message.priority)}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>
                          <Chip
                            label={message.status}
                            size="small"
                            color={getStatusColor(message.status)}
                            variant="outlined"
                          />
                        </TableCell>
                        <TableCell>{message.createdAt}</TableCell>
                        <TableCell>
                          <IconButton size="small">
                            <ReplyIcon />
                          </IconButton>
                          <IconButton size="small">
                            <DeleteIcon />
                          </IconButton>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </TableContainer>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Response Dialog */}
      <Dialog open={openResponseDialog} onClose={handleCloseResponseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          Respond to Feedback
          <IconButton
            aria-label="close"
            onClick={handleCloseResponseDialog}
            sx={{
              position: 'absolute',
              right: 8,
              top: 8,
              color: (theme) => theme.palette.grey[500],
            }}
          >
            <CloseIcon />
          </IconButton>
        </DialogTitle>
        <DialogContent dividers>
          {selectedFeedback && (
            <>
              <Typography variant="h6" gutterBottom>
                From: {selectedFeedback.user?.name || selectedFeedback.name}
              </Typography>
              <Typography variant="body2" color="textSecondary" gutterBottom>
                {selectedFeedback.user?.email || selectedFeedback.email}
              </Typography>
              <Typography variant="subtitle1" gutterBottom>
                Subject: {selectedFeedback.subject}
              </Typography>
              <Typography variant="body1" gutterBottom>
                {selectedFeedback.message}
              </Typography>

              <TextField
                autoFocus
                margin="dense"
                label="Your Response"
                multiline
                rows={4}
                fullWidth
                variant="outlined"
                value={responseText}
                onChange={(e) => setResponseText(e.target.value)}
                sx={{ mt: 2 }}
              />
            </>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseResponseDialog}>Cancel</Button>
          <Button
            variant="contained"
            onClick={handleSendResponse}
            startIcon={<SendIcon />}
          >
            Send Response
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default CommunicationManagement;