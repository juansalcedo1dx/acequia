// TODO: define admin routes
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.json({ message: 'admin list not implemented yet' }));

module.exports = router;
