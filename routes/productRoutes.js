const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { getProducts, createProduct, updateProduct, deleteProduct, getLowStockProducts } = require('../controllers/productController');

router.route('/').get(getProducts).post(upload.single('image'), createProduct);
router.route('/:id').put(upload.single('image'), updateProduct).delete(deleteProduct);
router.get('/low-stock', getLowStockProducts);

module.exports = router;