// TODO: define users routes
const express = require('express');
const router = express.Router();

router.get('/', (req, res) => res.json({ message: 'users list not implemented yet' }));

module.exports = router;
