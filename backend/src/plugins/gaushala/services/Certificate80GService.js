const PDFDocument = require('pdfkit');
const fs = require('fs');
const path = require('path');

class Certificate80GService {
    async generate(donation) {
        try {
            const certificateDir = path.join(process.cwd(), 'uploads/certificates');
            if (!fs.existsSync(certificateDir)) {
                fs.mkdirSync(certificateDir, { recursive: true });
            }

            const filename = `80G_${donation.id}_${Date.now()}.pdf`;
            const filepath = path.join(certificateDir, filename);

            const doc = new PDFDocument({ size: 'A4', margin: 50 });
            const stream = fs.createWriteStream(filepath);
            doc.pipe(stream);

            // Header
            doc.fontSize(20).text('80G TAX EXEMPTION CERTIFICATE', { align: 'center' });
            doc.moveDown();

            // Certificate Number
            doc.fontSize(12).text(`Certificate No: 80G/${donation.id}/${new Date().getFullYear()}`, { align: 'right' });
            doc.moveDown();

            // Donor Details
            doc.fontSize(14).text('Donor Details:', { underline: true });
            doc.fontSize(12);
            doc.text(`Name: ${donation.donorName}`);
            doc.text(`Email: ${donation.donorEmail}`);
            doc.text(`Phone: ${donation.donorPhone}`);
            doc.text(`PAN: ${donation.panNumber}`);
            doc.moveDown();

            // Donation Details
            doc.fontSize(14).text('Donation Details:', { underline: true });
            doc.fontSize(12);
            doc.text(`Amount: ₹${donation.amount}`);
            doc.text(`Date: ${new Date(donation.paidAt).toLocaleDateString('en-IN')}`);
            doc.text(`Transaction ID: ${donation.transactionId}`);
            doc.text(`Purpose: ${donation.purpose || 'General Donation'}`);
            doc.moveDown();

            // Legal Text
            doc.fontSize(10);
            doc.text('This is to certify that the above donation has been received and is eligible for tax deduction under Section 80G of the Income Tax Act, 1961.', { align: 'justify' });
            doc.moveDown();

            // Footer
            doc.fontSize(10).text(`Generated on: ${new Date().toLocaleString('en-IN')}`, { align: 'center' });

            doc.end();

            return new Promise((resolve, reject) => {
                stream.on('finish', () => {
                    resolve({
                        success: true,
                        url: `/uploads/certificates/${filename}`,
                        filepath
                    });
                });
                stream.on('error', reject);
            });
        } catch (error) {
            console.error('80G Certificate generation error:', error);
            throw error;
        }
    }
}

module.exports = new Certificate80GService();
