import React, { createContext, useContext, useState } from 'react';
import PropTypes from 'prop-types';

const CurrencyContext = createContext();

export const useCurrency = () => {
    const context = useContext(CurrencyContext);
    if (!context) {
        throw new Error('useCurrency must be used within a CurrencyProvider');
    }
    return context;
};

export const CurrencyProvider = ({ children }) => {
    // Strictly INR for Indian market
    const currency = 'INR';

    // Helper to format price using Indian numbering system
    const formatPrice = (amountInINR) => {
        if (amountInINR === undefined || amountInINR === null) return '₹0.00';

        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(amountInINR);
    };

    // Helper to just get the value
    const convertPrice = (amountInINR) => {
        return parseFloat(amountInINR || 0).toFixed(2);
    };

    const value = React.useMemo(() => ({
        currency,
        formatPrice,
        convertPrice,
        allCurrencies: ['INR']
    }), [currency]);

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    );
};

CurrencyProvider.propTypes = {
    children: PropTypes.node.isRequired
};
