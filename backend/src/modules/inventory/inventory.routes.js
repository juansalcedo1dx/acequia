// TODO: define inventory routes
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.json({ message: 'inventory list not implemented yet' }));

module.exports = router;
