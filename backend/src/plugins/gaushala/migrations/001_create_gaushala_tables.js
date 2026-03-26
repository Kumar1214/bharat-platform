// Gaushala Plugin - Database Migration
// Creates tables for Cow, Gaushala, Adoption, and Donation

module.exports = {
    up: async (queryInterface, Sequelize) => {
        // 1. Create Gaushalas table
        await queryInterface.createTable('Gaushalas', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            ownerId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Users',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            registrationNumber: {
                type: Sequelize.STRING,
                unique: true
            },
            panNumber: {
                type: Sequelize.STRING
            },
            section80GNumber: {
                type: Sequelize.STRING,
                comment: '80G registration for tax exemption'
            },
            address: {
                type: Sequelize.TEXT
            },
            city: {
                type: Sequelize.STRING
            },
            state: {
                type: Sequelize.STRING
            },
            pincode: {
                type: Sequelize.STRING(10)
            },
            totalCapacity: {
                type: Sequelize.INTEGER,
                defaultValue: 0
            },
            currentOccupancy: {
                type: Sequelize.INTEGER,
                defaultValue: 0
            },
            verified: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            verificationDocuments: {
                type: Sequelize.JSON
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        // 2. Create Cows table
        await queryInterface.createTable('Cows', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            gaushalaId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Gaushalas',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            name: {
                type: Sequelize.STRING,
                allowNull: false
            },
            breed: {
                type: Sequelize.STRING
            },
            age: {
                type: Sequelize.INTEGER
            },
            gender: {
                type: Sequelize.ENUM('male', 'female'),
                allowNull: false
            },
            healthStatus: {
                type: Sequelize.ENUM('healthy', 'sick', 'recovering'),
                defaultValue: 'healthy'
            },
            photos: {
                type: Sequelize.JSON,
                defaultValue: '[]'
            },
            adoptionStatus: {
                type: Sequelize.ENUM('available', 'adopted', 'sponsored'),
                defaultValue: 'available'
            },
            adoptionFee: {
                type: Sequelize.DECIMAL(10, 2),
                defaultValue: 0
            },
            monthlyCareCost: {
                type: Sequelize.DECIMAL(10, 2),
                defaultValue: 3000
            },
            lastVaccinationDate: {
                type: Sequelize.DATE
            },
            nextVaccinationDate: {
                type: Sequelize.DATE
            },
            medicalHistory: {
                type: Sequelize.TEXT
            },
            shedNumber: {
                type: Sequelize.STRING
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        // 3. Create Adoptions table
        await queryInterface.createTable('Adoptions', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            userId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Users',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            cowId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Cows',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            gaushalaId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Gaushalas',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            adoptionType: {
                type: Sequelize.ENUM('full', 'sponsor'),
                defaultValue: 'sponsor'
            },
            amount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            paymentStatus: {
                type: Sequelize.ENUM('pending', 'paid', 'failed'),
                defaultValue: 'pending'
            },
            paymentId: {
                type: Sequelize.STRING
            },
            startDate: {
                type: Sequelize.DATE
            },
            endDate: {
                type: Sequelize.DATE
            },
            autoRenew: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            agreementSigned: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            agreementUrl: {
                type: Sequelize.STRING
            },
            status: {
                type: Sequelize.ENUM('active', 'completed', 'cancelled'),
                defaultValue: 'active'
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        // 4. Create Donations table
        await queryInterface.createTable('Donations', {
            id: {
                type: Sequelize.INTEGER,
                primaryKey: true,
                autoIncrement: true
            },
            userId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Users',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            gaushalaId: {
                type: Sequelize.INTEGER,
                allowNull: false,
                references: {
                    model: 'Gaushalas',
                    key: 'id'
                },
                onDelete: 'CASCADE'
            },
            amount: {
                type: Sequelize.DECIMAL(10, 2),
                allowNull: false
            },
            purpose: {
                type: Sequelize.ENUM('general', 'feed', 'medical', 'infrastructure'),
                defaultValue: 'general'
            },
            message: {
                type: Sequelize.TEXT
            },
            paymentStatus: {
                type: Sequelize.ENUM('pending', 'paid', 'failed'),
                defaultValue: 'pending'
            },
            paymentId: {
                type: Sequelize.STRING
            },
            certificate80GIssued: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            certificate80GUrl: {
                type: Sequelize.STRING
            },
            certificate80GNumber: {
                type: Sequelize.STRING
            },
            isAnonymous: {
                type: Sequelize.BOOLEAN,
                defaultValue: false
            },
            createdAt: {
                type: Sequelize.DATE,
                allowNull: false
            },
            updatedAt: {
                type: Sequelize.DATE,
                allowNull: false
            }
        });

        // Add indexes for better query performance
        await queryInterface.addIndex('Cows', ['gaushalaId']);
        await queryInterface.addIndex('Cows', ['adoptionStatus']);
        await queryInterface.addIndex('Adoptions', ['userId']);
        await queryInterface.addIndex('Adoptions', ['cowId']);
        await queryInterface.addIndex('Adoptions', ['gaushalaId']);
        await queryInterface.addIndex('Adoptions', ['status']);
        await queryInterface.addIndex('Donations', ['userId']);
        await queryInterface.addIndex('Donations', ['gaushalaId']);
        await queryInterface.addIndex('Donations', ['paymentStatus']);
    },

    down: async (queryInterface, Sequelize) => {
        await queryInterface.dropTable('Donations');
        await queryInterface.dropTable('Adoptions');
        await queryInterface.dropTable('Cows');
        await queryInterface.dropTable('Gaushalas');
    }
};
