export const numberToWords = (amount) => {
    // Handle invalid inputs
    if (amount === undefined || amount === null || isNaN(amount)) return 'Zero Rupees Only';

    const num = Number(amount);
    // Round to 2 decimal places to match invoice display
    const fixed = num.toFixed(2);
    const [wholeStr, decimalStr] = fixed.split('.');

    let whole = parseInt(wholeStr, 10);
    let decimal = parseInt(decimalStr, 10);

    if (whole === 0 && decimal === 0) return 'Zero Rupees Only';

    const words = [
        '', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
        'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'
    ];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const convertChunk = (n) => {
        if (n === 0) return '';
        if (n < 20) return words[n];
        return tens[Math.floor(n / 10)] + (n % 10 !== 0 ? ' ' + words[n % 10] : '');
    };

    const convertWhole = (n) => {
        if (n === 0) return '';
        let str = '';

        // Crores
        const crore = Math.floor(n / 10000000);
        if (crore > 0) {
            str += convertWhole(crore) + ' Crore ';
            n %= 10000000;
        }

        // Lakhs
        const lakh = Math.floor(n / 100000);
        if (lakh > 0) {
            str += convertChunk(lakh) + ' Lakh ';
            n %= 100000;
        }

        // Thousands
        const thousand = Math.floor(n / 1000);
        if (thousand > 0) {
            str += convertChunk(thousand) + ' Thousand ';
            n %= 1000;
        }

        // Hundreds
        const hundred = Math.floor(n / 100);
        if (hundred > 0) {
            str += convertChunk(hundred) + ' Hundred ';
            n %= 100;
        }

        // Remaining
        if (n > 0) {
            str += convertChunk(n);
        }

        return str.trim();
    };

    let result = '';

    if (whole > 0) {
        result += convertWhole(whole) + (whole === 1 ? ' Rupee' : ' Rupees');
    }

    if (decimal > 0) {
        if (result) result += ' and ';
        result += convertChunk(decimal) + ' Paise';
    }

    // Edge case: if whole is 0 but decimal > 0 (e.g. 0.50 -> Fifty Paise Only)
    // The previous logic handled it fine, result starts with 'Fifty Paise'
    // But if we want "Zero Rupees and Fifty Paise", usually just "Fifty Paise" is fine.
    // However, for consistency with checks:
    if (whole === 0 && decimal > 0) {
        // result is just "... Paise"
    }

    return result + ' Only';
};
export const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return 'Invalid Date';

    return new Intl.DateTimeFormat('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
    }).format(date);
};
