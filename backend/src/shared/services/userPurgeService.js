const { sequelize } = require('../config/database');
const storageService = require('./storageService');
const logger = require('../../utils/logger');

/**
 * Dynamic imports to avoid circular dependencies and ensure correct paths.
 * We resolve these inside the functions to ensure models are fully registered.
 */
const getModels = () => ({
    User: require('../../modules/identity/User'),
    Product: require('../../modules/marketplace/Product'),
    Order: require('../../modules/marketplace/Order'),
    Course: require('../../models/Course'),
    Exam: require('../../modules/learning/Exam'),
    Quiz: require('../../modules/learning/Quiz'),
    Result: require('../../modules/learning/Result'),
    Question: require('../../modules/learning/Question'),
    Meeting: require('../../modules/learning/Meeting'),
    Music: require('../../modules/entertainment/Music'),
    Podcast: require('../../modules/entertainment/Podcast'),
    Meditation: require('../../modules/entertainment/Meditation'),
    Media: require('../../modules/content/Media'),
    CommunityPost: require('../../modules/content/CommunityPost'),
    Wallet: require('../../modules/finance/Wallet'),
    Transaction: require('../../modules/identity/Transaction'),
    Review: require('../../modules/marketplace/Review'),
    Notification: require('../../modules/notifications/Notification'),
    UserActivity: require('../../modules/admin/UserActivity'),
    VendorProfile: require('../../modules/marketplace/VendorProfile'),
    GaushalaProfile: require('../../modules/marketplace/GaushalaProfile'),
    Feedback: require('../../modules/communication/Feedback')
});

/**
 * User Purge Service
 * Handles absolute deletion of user data from DB and Storage.
 * Compliant with "Shunya System" security audit requirements.
 */
class UserPurgeService {
    /**
     * Completely wipe a user and all associated assets.
     * @param {number} userId - The ID of the user to purge
     */
    async purgeUser(userId) {
        const models = getModels();
        const t = await sequelize.transaction();

        try {
            logger.info(`[Purge] Initiating full wipe for User ID: ${userId}`);

            // 1. Storage Cleanup - Delete all media uploaded by the user
            const userMedia = await models.Media.findAll({ where: { uploadedBy: userId } });
            for (const media of userMedia) {
                try {
                    await storageService.delete(media.url, media.storageProvider);
                    logger.debug(`[Purge] Deleted storage file: ${media.url}`);
                } catch (err) {
                    logger.error(`[Purge] Failed to delete file ${media.url}: ${err.message}`);
                }
            }

            // 2. Database Cleanup 
            // We use specific deletions to ensure data integrity and catch all associations

            // Communication & Notifications
            await models.Feedback.destroy({ where: { userId }, transaction: t });
            await models.Notification.destroy({ where: { userId }, transaction: t });
            await models.UserActivity.destroy({ where: { userId }, transaction: t });

            // Learning & Education
            await models.Result.destroy({ where: { userId }, transaction: t });
            await models.Meeting.destroy({ where: { instructorId: userId }, transaction: t });
            await models.Question.destroy({ where: { creatorId: userId }, transaction: t });
            await models.Quiz.destroy({ where: { creatorId: userId }, transaction: t });
            await models.Exam.destroy({ where: { creatorId: userId }, transaction: t });
            await models.Course.destroy({ where: { instructorId: userId }, transaction: t });

            // Marketplace & E-commerce
            await models.Order.destroy({ where: { userId }, transaction: t });
            await models.Review.destroy({ where: { userId }, transaction: t });
            await models.Product.destroy({ where: { ownerId: userId }, transaction: t });
            await models.VendorProfile.destroy({ where: { userId }, transaction: t });
            await models.GaushalaProfile.destroy({ where: { userId }, transaction: t });

            // Entertainment & Multimedia
            await models.Music.destroy({ where: { artistId: userId }, transaction: t });
            await models.Podcast.destroy({ where: { artistId: userId }, transaction: t });
            await models.Meditation.destroy({ where: { artistId: userId }, transaction: t });

            // Content & Community
            await models.CommunityPost.destroy({ where: { userId }, transaction: t });

            // Finance & Wallet
            await models.Transaction.destroy({ where: { userId }, transaction: t });
            await models.Wallet.destroy({ where: { userId }, transaction: t });

            // Media Meta-records
            await models.Media.destroy({ where: { uploadedBy: userId }, transaction: t });

            // 3. Final Step: The User Identity
            await models.User.destroy({ where: { id: userId }, transaction: t });

            await t.commit();
            logger.info(`[Purge] Successfully wiped all records for User ID: ${userId}`);
            return { success: true, message: 'Your account and all associated data have been permanently deleted.' };

        } catch (error) {
            if (t) await t.rollback();
            logger.error(`[Purge] CRITICAL FAILURE for User ID ${userId}: ${error.message}`);
            throw error;
        }
    }
}

module.exports = new UserPurgeService();
