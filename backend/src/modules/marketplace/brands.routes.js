const express = require('express');
const router = express.Router();
const {
    getBrands,
    getBrand,
    createBrand,
    updateBrand,
    deleteBrand
} = require('./brand.controller');
const { protect, authorize } = require('../../shared/middleware/protect');

router.route('/')
    .get(getBrands)
    .post(protect, authorize('admin', 'vendor'), createBrand);

router.route('/:id')
    .get(getBrand)
    .put(protect, authorize('admin', 'vendor'), updateBrand)
    .delete(protect, authorize('admin'), deleteBrand);

module.exports = router;
