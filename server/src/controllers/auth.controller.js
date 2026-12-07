const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const { validationResult } = require('express-validator');
const User = require('../models/User');
const Notification = require('../models/Notification');
const { sendMail } = require('../utils/mailer');
const {
  createCaptchaChallenge,
  verifyCaptchaChallenge,
} = require('../utils/captcha');

const generateOtp = () => String(crypto.randomInt(100000, 999999));

/**
 * GET /api/auth/captcha
 * Generates a fresh CAPTCHA SVG challenge and signed token.
 */
const getCaptcha = (req, res) => {
  const { captchaToken, svg } = createCaptchaChallenge();
  res.status(200).json({
    success: true,
    data: { captchaToken, svg },
  });
};

/**
 * Auth Controller — Handles registration, login, and profile retrieval.
 *
 * IMPORTANT SECURITY PATTERNS (viva answer):
 * 1. Passwords are hashed by the User model's pre-save hook — we never
 *    store plaintext passwords.
 * 2. We never return password hashes in API responses.
 * 3. JWT tokens are signed with a secret key from .env — never hardcoded.
 * 4. Login uses the same error message for "user not found" and "wrong
 *    password" to prevent email enumeration attacks.
 * 5. The profile endpoint trusts ONLY the token (req.user from middleware),
 *    not any user-supplied ID.
 */

// ──── Helper: Generate JWT Token ────
const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

/**
 * POST /api/auth/register
 * Creates a new user account.
 */
const register = async (req, res) => {
  try {
    // Check for validation errors from express-validator
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({
          field: e.path,
          message: e.msg,
        })),
      });
    }

    const { name, email, password, role, captchaToken, captchaAnswer } = req.body;

    if (!verifyCaptchaChallenge(captchaToken, captchaAnswer)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired CAPTCHA. Please try again.',
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    const allowedRoles = ['student', 'alumni'];
    const userRole = allowedRoles.includes(role) ? role : 'student';
    const otpCode = generateOtp();
    const otpExpires = new Date(Date.now() + 10 * 60 * 1000);

    // Create user (password is hashed by the pre-save hook)
    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      isVerified: userRole !== 'alumni',
      verificationStatus: userRole === 'alumni' ? 'pending' : 'verified',
      emailVerified: false,
      otpCode,
      otpExpires,
    });

    // Notify admins if an alumni registered and awaits institutional verification
    if (userRole === 'alumni') {
      const admins = await User.find({ role: 'admin' }).select('_id');
      if (admins.length > 0) {
        await Notification.insertMany(
          admins.map((adm) => ({
            recipient: adm._id,
            sender: user._id,
            type: 'system',
            title: 'Alumni Verification Pending',
            message: `${user.name} (${user.email}) registered as an Alumni and awaits verification.`,
            relatedId: user._id,
          }))
        );
      }
    }

    await sendMail({
      to: user.email,
      subject: 'ANVAYA — Verify Your Email (OTP)',
      text: `Your ANVAYA 6-digit verification OTP is ${otpCode}. It expires in 10 minutes.`,
    });

    // Generate JWT
    const token = generateToken(user._id);
    const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);

    // Return user data WITHOUT password
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      data: {
        user: user.toSafeObject(),
        token,
        ...(!hasSmtp && process.env.NODE_ENV !== 'production' && { devOtp: otpCode }),
      },
    });
  } catch (error) {
    // Handle Mongoose duplicate key error (race condition)
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email already exists',
      });
    }

    // Handle Mongoose validation errors
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({
        success: false,
        message: messages[0], // Return first validation error
        errors: messages,
      });
    }

    console.error('Registration error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during registration',
    });
  }
};

/**
 * POST /api/auth/login
 * Authenticates a user and returns a JWT.
 */
const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array().map((e) => ({
          field: e.path,
          message: e.msg,
        })),
      });
    }

    const { email, password, role, captchaToken, captchaAnswer } = req.body;

    if (!verifyCaptchaChallenge(captchaToken, captchaAnswer)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired CAPTCHA. Please try again.',
      });
    }

    // Find user and explicitly include the password field
    const user = await User.findOne({ email: email.toLowerCase() }).select(
      '+password'
    );

    // Use the SAME error message whether user doesn't exist or password is wrong
    // This prevents attackers from learning which emails are registered
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Compare provided password with stored hash
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Enforce portal role separation (Student login vs Alumni login vs Admin)
    if (role && user.role !== role) {
      return res.status(403).json({
        success: false,
        message: `This account is registered as ${user.role}. Please use the ${user.role} sign-in portal.`,
      });
    }

    // Generate JWT
    const token = generateToken(user._id);

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toSafeObject(),
        token,
      },
    });
  } catch (error) {
    console.error('Login error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error during login',
    });
  }
};

/**
 * GET /api/auth/me
 * Returns the currently authenticated user's profile.
 * Protected by the auth middleware — req.user is set from the JWT,
 * NOT from any user-supplied parameter.
 */
const getMe = async (req, res) => {
  try {
    // req.user was set by the protect middleware from the verified JWT
    res.status(200).json({
      success: true,
      data: {
        user: req.user.toSafeObject(),
      },
    });
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Server error fetching profile',
    });
  }
};

/**
 * POST /api/auth/send-otp
 * Generates and dispatches a fresh 6-digit email verification OTP for the authenticated user.
 */
const sendOtp = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('+otpCode +otpExpires');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    const otpCode = generateOtp();
    user.otpCode = otpCode;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendMail({
      to: user.email,
      subject: 'ANVAYA — Email Verification OTP',
      text: `Your ANVAYA verification OTP is ${otpCode}. Valid for 10 minutes.`,
    });

    const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);
    res.status(200).json({
      success: true,
      message: '6-digit verification OTP sent to your email',
      data: {
        ...(!hasSmtp && process.env.NODE_ENV !== 'production' && { devOtp: otpCode }),
      },
    });
  } catch (error) {
    console.error('Send OTP error:', error.message);
    res.status(500).json({ success: false, message: 'Server error sending OTP' });
  }
};

/**
 * POST /api/auth/verify-otp
 * Validates 6-digit OTP and marks emailVerified = true.
 */
const verifyOtp = async (req, res) => {
  try {
    const { otp } = req.body;
    if (!otp || !/^\d{6}$/.test(String(otp).trim())) {
      return res.status(400).json({ success: false, message: 'Please enter a valid 6-digit OTP' });
    }

    const user = await User.findById(req.user._id).select('+otpCode +otpExpires');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.otpCode || !user.otpExpires || user.otpExpires < new Date()) {
      return res.status(400).json({ success: false, message: 'OTP has expired. Please request a new one.' });
    }

    if (user.otpCode !== String(otp).trim()) {
      return res.status(400).json({ success: false, message: 'Invalid OTP code' });
    }

    user.emailVerified = true;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Email verified successfully!',
      data: { user: user.toSafeObject() },
    });
  } catch (error) {
    console.error('Verify OTP error:', error.message);
    res.status(500).json({ success: false, message: 'Server error verifying OTP' });
  }
};

/**
 * POST /api/auth/forgot-password
 * Sends a 6-digit password reset OTP to the given email.
 */
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: 'Email is required' });
    }
    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+otpCode +otpExpires');
    if (!user) {
      return res.status(200).json({
        success: true,
        message: 'If an account exists for that email, a reset OTP has been sent.',
      });
    }

    const otpCode = generateOtp();
    user.otpCode = otpCode;
    user.otpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    await sendMail({
      to: user.email,
      subject: 'ANVAYA — Password Reset OTP',
      text: `Your ANVAYA password reset OTP is ${otpCode}. It expires in 10 minutes.`,
    });

    const hasSmtp = Boolean(process.env.SMTP_HOST && process.env.SMTP_USER);
    res.status(200).json({
      success: true,
      message: 'Password reset OTP sent.',
      data: {
        ...(!hasSmtp && process.env.NODE_ENV !== 'production' && { devOtp: otpCode }),
      },
    });
  } catch (error) {
    console.error('Forgot password error:', error.message);
    res.status(500).json({ success: false, message: 'Server error processing request' });
  }
};

/**
 * POST /api/auth/reset-password
 * Verifies reset OTP and sets a new password.
 */
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    if (!email || !otp || !newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Email, 6-digit OTP, and a new password (min 6 chars) are required',
      });
    }

    const user = await User.findOne({ email: String(email).trim().toLowerCase() }).select('+otpCode +otpExpires +password');
    if (!user || !user.otpCode || !user.otpExpires || user.otpExpires < new Date() || user.otpCode !== String(otp).trim()) {
      return res.status(400).json({ success: false, message: 'Invalid or expired reset OTP' });
    }

    user.password = newPassword;
    user.otpCode = undefined;
    user.otpExpires = undefined;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successful. You can now log in with your new password.',
    });
  } catch (error) {
    console.error('Reset password error:', error.message);
    res.status(500).json({ success: false, message: 'Server error resetting password' });
  }
};

module.exports = {
  getCaptcha,
  register,
  login,
  getMe,
  sendOtp,
  verifyOtp,
  forgotPassword,
  resetPassword,
};
