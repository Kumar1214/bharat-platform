const { DataTypes } = require('sequelize');
const { sequelize } = require('../../shared/config/database');

const HsnCode = sequelize.define('HsnCode', {
    id: {
        type: DataTypes.INTEGER,
        primaryKey: true,
        autoIncrement: true
    },
    code: {
        type: DataTypes.STRING(8),
        allowNull: false,
        allowNull: false,
        validate: {
            len: [4, 8],
            isNumeric: true
        }
    },
    description: {
        type: DataTypes.STRING(255),
        allowNull: false
    },
    gstRate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: false,
        defaultValue: 0.00,
        comment: 'GST rate percentage (0, 5, 12, 18, 28)'
    },
    igstRate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Inter-state GST rate'
    },
    cgstRate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: 'Central GST rate'
    },
    sgstRate: {
        type: DataTypes.DECIMAL(5, 2),
        allowNull: true,
        comment: 'State GST rate'
    },
    category: {
        type: DataTypes.STRING(100),
        allowNull: true,
        comment: 'Broad category (Food, Textiles, Electronics, etc.)'
    },
    isActive: {
        type: DataTypes.BOOLEAN,
        defaultValue: true
    },
    isFmcg: {
        type: DataTypes.BOOLEAN,
        defaultValue: false,
        comment: 'Whether this category requires FSSAI'
    },
    notes: {
        type: DataTypes.TEXT,
        allowNull: true
    }
}, {
    tableName: 'hsn_codes',
    timestamps: true,
    indexes: [
        { unique: true, fields: ['code'] },
        { fields: ['category'] },
        { fields: ['gstRate'] }
    ]
});

// Default Indian HSN codes with GST rates
HsnCode.seedData = [
    // Food Products (FMCG)
    { code: '0401', description: 'Milk and milk products (excluding butter and cheese)', gstRate: 0, category: 'Food', isFmcg: true },
    { code: '0402', description: 'Milk and cream, concentrated or containing added sugar', gstRate: 5, category: 'Food', isFmcg: true },
    { code: '0901', description: 'Coffee, roasted or decaffeinated', gstRate: 5, category: 'Food', isFmcg: true },
    { code: '0902', description: 'Tea, whether or not flavored', gstRate: 5, category: 'Food', isFmcg: true },
    { code: '1001', description: 'Wheat and meslin', gstRate: 0, category: 'Food', isFmcg: true },
    { code: '1006', description: 'Rice', gstRate: 0, category: 'Food', isFmcg: true },
    { code: '1101', description: 'Wheat or meslin flour', gstRate: 0, category: 'Food', isFmcg: true },
    { code: '1701', description: 'Cane or beet sugar', gstRate: 5, category: 'Food', isFmcg: true },
    { code: '2106', description: 'Food preparations not elsewhere specified', gstRate: 18, category: 'Food', isFmcg: true },
    { code: '2201', description: 'Waters, including natural or artificial waters', gstRate: 18, category: 'Food', isFmcg: true },

    // Ayurvedic/Herbal Products
    { code: '1211', description: 'Plants and parts of plants for perfumery/pharmacy', gstRate: 5, category: 'Ayurvedic', isFmcg: false },
    { code: '1302', description: 'Vegetable saps and extracts (including Ayurvedic)', gstRate: 12, category: 'Ayurvedic', isFmcg: false },
    { code: '3003', description: 'Medicaments, not in measured doses', gstRate: 12, category: 'Ayurvedic', isFmcg: false },
    { code: '3004', description: 'Medicaments in measured doses', gstRate: 12, category: 'Ayurvedic', isFmcg: false },

    // Books
    { code: '4901', description: 'Printed books, brochures and similar printed matter', gstRate: 0, category: 'Books', isFmcg: false },
    { code: '4902', description: 'Newspapers, journals and periodicals', gstRate: 0, category: 'Books', isFmcg: false },
    { code: '4903', description: 'Children\'s picture, drawing or coloring books', gstRate: 0, category: 'Books', isFmcg: false },

    // Clothing
    { code: '4203', description: 'Articles of apparel and clothing accessories of leather', gstRate: 18, category: 'Clothing', isFmcg: false },
    { code: '6101', description: 'Men\'s overcoats, jackets of knitted fabrics', gstRate: 12, category: 'Clothing', isFmcg: false },
    { code: '6102', description: 'Women\'s overcoats, jackets of knitted fabrics', gstRate: 12, category: 'Clothing', isFmcg: false },
    { code: '6201', description: 'Men\'s overcoats, jackets, cloaks and capes', gstRate: 12, category: 'Clothing', isFmcg: false },
    { code: '6204', description: 'Women\'s suits, dresses, skirts and trousers', gstRate: 12, category: 'Clothing', isFmcg: false },
    { code: '9404', description: 'Mattress supports, mattresses, quilts', gstRate: 18, category: 'Textiles', isFmcg: false },

    // Cow Products (GauSewa)
    { code: '0504', description: 'Guts, bladders and stomachs of animals', gstRate: 5, category: 'Cow Products', isFmcg: false },
    { code: '0506', description: 'Bones and horn-cores, unworked or prepared', gstRate: 5, category: 'Cow Products', isFmcg: false },
    { code: '2103', description: 'Sauces and preparations therefor', gstRate: 12, category: 'Cow Products', isFmcg: false },

    // Handicrafts
    { code: '4202', description: 'Trunks, suit-cases, handbags of leather', gstRate: 18, category: 'Handicrafts', isFmcg: false },
    { code: '4414', description: 'Wooden frames for paintings and photographs', gstRate: 12, category: 'Handicrafts', isFmcg: false },
    { code: '6912', description: 'Ceramic tableware and kitchenware', gstRate: 12, category: 'Handicrafts', isFmcg: false },
    { code: '7113', description: 'Articles of jewelry and parts thereof', gstRate: 3, category: 'Handicrafts', isFmcg: false },

    // Puja Items
    { code: '3401', description: 'Soap and organic surface-active products', gstRate: 18, category: 'Puja Items', isFmcg: false },
    { code: '3307', description: 'Pre-shave, shaving or after-shave preparations', gstRate: 18, category: 'Puja Items', isFmcg: false },
    { code: '9503', description: 'Tricycles, scooters, pedal cars and similar toys', gstRate: 18, category: 'Puja Items', isFmcg: false },
    { code: '3213', description: 'Artists\', students\' or signboard painters\' colors', gstRate: 18, category: 'Puja Items', isFmcg: false },

    // Organic Food
    { code: '0508', description: 'Coral and similar materials, unworked', gstRate: 5, category: 'Organic', isFmcg: true },
    { code: '1210', description: 'Hop cones, fresh or dried', gstRate: 5, category: 'Organic', isFmcg: true },
    { code: '2102', description: 'Yeasts and prepared baking powders', gstRate: 18, category: 'Organic', isFmcg: true },

    // Electronics (rare for Bharat but available)
    { code: '8501', description: 'Electric motors and generators', gstRate: 18, category: 'Electronics', isFmcg: false },
    { code: '8517', description: 'Telephone sets, smartphones', gstRate: 18, category: 'Electronics', isFmcg: false },

    // Default for uncategorized
    { code: '9999', description: 'Miscellaneous goods', gstRate: 18, category: 'Other', isFmcg: false }
];

module.exports = HsnCode;
