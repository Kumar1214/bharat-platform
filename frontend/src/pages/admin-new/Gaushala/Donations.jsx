import React, { useState, useEffect } from 'react';
import { Heart, Check, X, DollarSign, Calendar, User, Building } from 'lucide-react';
import { contentService } from '../../../services/api';
import toast from 'react-hot-toast';

const AdminDonations = () => {
    const [donations, setDonations] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filter, setFilter] = useState('all'); // all, completed, released

    useEffect(() => {
        fetchDonations();
    }, []);

    const fetchDonations = async () => {
        try {
            const response = await contentService.getDonations();
            setDonations(response.data.data || []);
        } catch (error) {
            console.error('Error fetching donations:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleRelease = async (id) => {
        if (window.confirm('Release donation funds to Gaushala?')) {
            try {
                await contentService.releaseDonation(id);
                toast.success('Donation released successfully!');
                fetchDonations();
            } catch (error) {
                console.error('Error releasing donation:', error);
                toast.error('Failed to release donation');
            }
        }
    };

    const filteredDonations = donations.filter(d => {
        if (filter === 'all') return true;
        return d.status === filter;
    });

    const stats = {
        total: donations.reduce((sum, d) => sum + parseFloat(d.amount || 0), 0),
        completed: donations.filter(d => d.status === 'completed').length,
        released: donations.filter(d => d.status === 'released').length,
        pending: donations.filter(d => d.status === 'initiated').length
    };

    if (loading) {
        return <div style={{ padding: '32px', textAlign: 'center' }}>Loading...</div>;
    }

    return (
        <div style={{ backgroundColor: '#F9FAFB', minHeight: '100vh', padding: '32px' }}>
            <div style={{ maxWidth: '1400px', margin: '0 auto' }}>
                <div style={{ marginBottom: '32px' }}>
                    <h1 style={{ fontSize: '2rem', fontWeight: 700, color: '#1F2937', marginBottom: '8px' }}>
                        Donation Management
                    </h1>
                    <p style={{ color: '#6B7280' }}>Manage and release Gaushala donations</p>
                </div>

                {/* Stats Cards */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '32px' }}>
                    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <div style={{ padding: '10px', background: '#FEF3C7', borderRadius: '8px' }}>
                                <DollarSign size={20} color="#F59E0B" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>Total Donations</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>₹{stats.total.toLocaleString()}</div>
                            </div>
                        </div>
                    </div>
                    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <div style={{ padding: '10px', background: '#D1FAE5', borderRadius: '8px' }}>
                                <Check size={20} color="#10B981" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>Completed</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.completed}</div>
                            </div>
                        </div>
                    </div>
                    <div style={{ background: 'white', padding: '24px', borderRadius: '12px', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <div style={{ padding: '10px', background: '#DBEAFE', borderRadius: '8px' }}>
                                <Heart size={20} color="#3B82F6" />
                            </div>
                            <div>
                                <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>Released</div>
                                <div style={{ fontSize: '1.5rem', fontWeight: 700 }}>{stats.released}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div style={{ display: 'flex', gap: '12px', marginBottom: '24px' }}>
                    {['all', 'completed', 'released'].map(f => (
                        <button
                            key={f}
                            onClick={() => setFilter(f)}
                            style={{
                                padding: '8px 16px',
                                background: filter === f ? '#F97316' : 'white',
                                color: filter === f ? 'white' : '#374151',
                                border: '1px solid #E5E7EB',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                fontWeight: 600,
                                textTransform: 'capitalize'
                            }}
                        >
                            {f}
                        </button>
                    ))}
                </div>

                {/* Donations Table */}
                <div style={{ background: 'white', borderRadius: '12px', overflow: 'hidden', boxShadow: '0 2px 8px rgba(0,0,0,0.08)' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                            <tr style={{ background: '#F9FAFB', borderBottom: '1px solid #E5E7EB' }}>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151' }}>ID</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151' }}>Donor</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151' }}>Gaushala</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151' }}>Amount</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151' }}>Date</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151' }}>Status</th>
                                <th style={{ padding: '16px', textAlign: 'left', fontWeight: 600, color: '#374151' }}>Actions</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredDonations.map(donation => (
                                <tr key={donation.id} style={{ borderBottom: '1px solid #E5E7EB' }}>
                                    <td style={{ padding: '16px', color: '#6B7280' }}>#{donation.id}</td>
                                    <td style={{ padding: '16px' }}>
                                        <div style={{ fontWeight: 600 }}>{donation.donorName}</div>
                                        <div style={{ fontSize: '0.875rem', color: '#6B7280' }}>{donation.donorEmail}</div>
                                    </td>
                                    <td style={{ padding: '16px', fontWeight: 500 }}>{donation.gaushala?.name || 'N/A'}</td>
                                    <td style={{ padding: '16px', fontWeight: 700, color: '#059669' }}>₹{parseFloat(donation.amount).toLocaleString()}</td>
                                    <td style={{ padding: '16px', color: '#6B7280', fontSize: '0.875rem' }}>
                                        {new Date(donation.createdAt).toLocaleDateString()}
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        <span style={{
                                            padding: '4px 12px',
                                            borderRadius: '12px',
                                            fontSize: '0.75rem',
                                            fontWeight: 600,
                                            background: donation.status === 'completed' ? '#D1FAE5' : donation.status === 'released' ? '#DBEAFE' : '#FEF3C7',
                                            color: donation.status === 'completed' ? '#065F46' : donation.status === 'released' ? '#1E40AF' : '#92400E'
                                        }}>
                                            {donation.status}
                                        </span>
                                    </td>
                                    <td style={{ padding: '16px' }}>
                                        {donation.status === 'completed' && (
                                            <button
                                                onClick={() => handleRelease(donation.id)}
                                                style={{
                                                    padding: '8px 16px',
                                                    background: '#059669',
                                                    color: 'white',
                                                    border: 'none',
                                                    borderRadius: '6px',
                                                    cursor: 'pointer',
                                                    fontWeight: 600,
                                                    fontSize: '0.875rem'
                                                }}
                                            >
                                                Release Funds
                                            </button>
                                        )}
                                        {donation.status === 'released' && (
                                            <span style={{ color: '#10B981', fontSize: '0.875rem', fontWeight: 600 }}>✓ Released</span>
                                        )}
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                    {filteredDonations.length === 0 && (
                        <div style={{ padding: '48px', textAlign: 'center', color: '#6B7280' }}>
                            No donations found
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default AdminDonations;
