const express = require('express');
const router = express.Router();
const { register,verifyOTP,login, getUserById } = require('../controllers/authController/auth');

router.post('/register', register);
//router.post('/verify-otp', verifyOTP);
router.post("/login", login);
//router.get("/user/:id",getUserById)

module.exports = router;