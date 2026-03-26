export const formatCurrency = (amount) => {
    // Handle invalid inputs gracefully
    if (amount === undefined || amount === null || isNaN(amount)) {
        return new Intl.NumberFormat('en-IN', {
            style: 'currency',
            currency: 'INR',
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }).format(0);
    }
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
    }).format(amount);
};

export const numberToWords = (amount) => {
    if (amount === undefined || amount === null || isNaN(amount)) return '';

    amount = Number(amount);
    if (amount === 0) return 'Zero Only';

    const units = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];
    const teens = ['Ten', 'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
    const tens = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

    const convertChunk = (n) => {
        let str = '';
        if (n >= 100) {
            str += units[Math.floor(n / 100)] + ' Hundred ';
            n %= 100;
        }
        if (n >= 20) {
            str += tens[Math.floor(n / 10)] + ' ';
            n %= 10;
        }
        if (n >= 10) {
            str += teens[n - 10] + ' ';
            n = 0;
        }
        if (n > 0) {
            str += units[n] + ' ';
        }
        return str.trim();
    };

    const convertInteger = (n) => {
        if (n === 0) return '';
        let str = '';

        // Crores (max handled: 9999 Crores with simple recursion or limiting)
        // For simplicity, treating high crores as a number chunk.
        // Actually, let's just handle up to 99 Crores properly with convertChunk,
        // or if > 99, we might need a recursive call or bigger logic.
        // But let's assume standard limits for invoice.
        // However, robust code handles larger.
        // Recursive approach:

        const crores = Math.floor(n / 10000000);
        if (crores > 0) {
            // Recurse for crores to handle "One Thousand Crore" etc.
            // But to avoid infinite loop if logic is flawed, we can just use convertChunk
            // if we assume < 1000 Crore, or call convertInteger for the crore part?
            // If we call convertInteger(crores), it will append units again?
            // convertInteger(1000) -> "One Thousand". So "One Thousand Crore". This works!

            // To prevent stack overflow or issues, let's limit recursion depth implicitly.
            // If crores < 10000000, calling convertInteger(crores) works fine.
            if (crores >= 10000000) {
                // If amount is > 10^14 (100 Lakh Crore), it's huge. Just return string.
                return n.toString();
            }
            str += convertInteger(crores) + ' Crore ';
            n %= 10000000;
        }

        // Lakhs
        const lakhs = Math.floor(n / 100000);
        if (lakhs > 0) {
            str += convertChunk(lakhs) + ' Lakh ';
            n %= 100000;
        }

        // Thousands
        const thousands = Math.floor(n / 1000);
        if (thousands > 0) {
            str += convertChunk(thousands) + ' Thousand ';
            n %= 1000;
        }

        // Hundreds
        if (n > 0) {
            str += convertChunk(n);
        }

        return str.trim();
    };

    const parts = amount.toFixed(2).split('.');
    let integerPart = Number(parts[0]);
    let decimalPart = Number(parts[1]);

    let words = convertInteger(integerPart);

    if (decimalPart > 0) {
        words += ' and ' + convertChunk(decimalPart) + ' Paise';
    }

    return words + ' Only';
};
