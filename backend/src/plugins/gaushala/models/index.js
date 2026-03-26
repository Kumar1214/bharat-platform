const { sequelize } = require('../../../config/database');

const GaushalaModel = require('./Gaushala');
const CowModel = require('./Cow');
const AdoptionModel = require('./Adoption');

// Initialize models
const Gaushala = GaushalaModel(sequelize);
const Cow = CowModel(sequelize);
const Adoption = AdoptionModel(sequelize);

// Define associations
Gaushala.hasMany(Cow, { foreignKey: 'gaushalaId', as: 'cows' });
Cow.belongsTo(Gaushala, { foreignKey: 'gaushalaId', as: 'gaushala' });

Gaushala.hasMany(Adoption, { foreignKey: 'gaushalaId', as: 'adoptions' });
Adoption.belongsTo(Gaushala, { foreignKey: 'gaushalaId', as: 'gaushala' });

Cow.hasMany(Adoption, { foreignKey: 'cowId', as: 'adoptions' });
Adoption.belongsTo(Cow, { foreignKey: 'cowId', as: 'cow' });

module.exports = {
    Gaushala,
    Cow,
    Adoption
};
