const express = require('express');
const router = express.Router();

router.post('/', (req, res) => {
    res.json({ message: 'Route reservations OK' });
});

module.exports = router;
