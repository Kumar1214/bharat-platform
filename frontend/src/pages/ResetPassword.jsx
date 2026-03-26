import React, { useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Input from '../components/Input';
import Button from '../components/Button';
import { toast } from 'react-hot-toast';

const ResetPassword = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const { resetPasswordFromBackend } = useAuth(); // We'll add this to context next

    const token = searchParams.get('token');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!token) {
            toast.error('Invalid reset link');
            return;
        }

        if (password !== confirmPassword) {
            toast.error('Passwords do not match');
            return;
        }

        if (password.length < 6) {
            toast.error('Password must be at least 6 characters');
            return;
        }

        setLoading(true);
        try {
            await resetPasswordFromBackend(token, password);
            toast.success('Password reset successfully!');
            setTimeout(() => {
                navigate('/login');
            }, 2000);
        } catch (error) {
            toast.error(error.message || 'Failed to reset password');
        } finally {
            setLoading(false);
        }
    };

    if (!token) {
        return (
            <div className="container mt-lg" style={{ maxWidth: '400px', padding: 'var(--spacing-xl)', textAlign: 'center' }}>
                <div className="card" style={{ padding: 'var(--spacing-xl)' }}>
                    <h2 style={{ color: '#DC2626' }}>Invalid Link</h2>
                    <p>This password reset link is invalid or missing a token.</p>
                    <Button onClick={() => navigate('/login')} style={{ marginTop: '16px' }}>Go to Login</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="container mt-lg" style={{ maxWidth: '400px', display: 'flex', flexDirection: 'column', minHeight: '60vh', justifyContent: 'center' }}>
             <div className="card" style={{ padding: 'var(--spacing-xl)' }}>
                <div style={{ textAlign: 'center', marginBottom: 'var(--spacing-lg)' }}>
                    <img src="/bharat-logo.png" alt="Gaugyan" style={{ height: '60px', width: 'auto', margin: '0 auto', display: 'block' }} />
                </div>

                <h2 style={{ textAlign: 'center', marginBottom: 'var(--spacing-lg)' }}>Reset Password</h2>

                <form onSubmit={handleSubmit}>
                    <Input
                        label="New Password"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        required
                        placeholder="Enter new password"
                    />

                    <Input
                        label="Confirm Password"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        placeholder="Confirm new password"
                    />

                    <Button type="submit" fullWidth disabled={loading}>
                        {loading ? 'Resetting...' : 'Reset Password'}
                    </Button>
                </form>
            </div>
        </div>
    );
};

export default ResetPassword;
