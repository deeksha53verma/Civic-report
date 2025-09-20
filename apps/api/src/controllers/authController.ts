import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { ApiResponse } from '../types';

// Generate JWT token
const generateToken = (userId: string, phone: string, role: string): string => {
  return jwt.sign(
    { userId, phone, role },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRE || '24h' }
  );
};

// Generate refresh token
const generateRefreshToken = (userId: string): string => {
  return jwt.sign(
    { userId },
    process.env.JWT_REFRESH_SECRET!,
    { expiresIn: process.env.JWT_REFRESH_EXPIRE || '7d' }
  );
};

// Send OTP (mock implementation - replace with actual SMS service)
const sendOTP = async (phone: string, otp: string): Promise<boolean> => {
  // In production, integrate with Twilio, AWS SNS, or similar service
  console.log(`OTP for ${phone}: ${otp}`);
  
  // Mock delay to simulate SMS sending
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  return true;
};

export const register = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, name } = req.body;

    // Check if user already exists
    let user = await User.findByPhone(phone);
    
    if (user && user.isVerified) {
      res.status(400).json({
        success: false,
        message: 'User already exists with this phone number'
      } as ApiResponse);
      return;
    }

    // Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    
    if (user) {
      // Update existing unverified user
      user.name = name;
      user.otp = otp;
      user.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
    } else {
      // Create new user
      user = new User({
        phone,
        name,
        otp,
        otpExpires: new Date(Date.now() + 10 * 60 * 1000)
      });
    }

    await user.save();

    // Send OTP
    const otpSent = await sendOTP(phone, otp);
    
    if (!otpSent) {
      res.status(500).json({
        success: false,
        message: 'Failed to send OTP. Please try again.'
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'OTP sent successfully. Please verify your phone number.',
      data: {
        phone,
        expiresIn: 600 // 10 minutes in seconds
      }
    } as ApiResponse);

  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during registration'
    } as ApiResponse);
  }
};

export const verifyOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone, otp } = req.body;

    const user = await User.findByPhone(phone);
    
    if (!user) {
      res.status(400).json({
        success: false,
        message: 'User not found. Please register first.'
      } as ApiResponse);
      return;
    }

    // Verify OTP
    const isValidOTP = user.verifyOTP(otp);
    
    if (!isValidOTP) {
      res.status(400).json({
        success: false,
        message: 'Invalid or expired OTP'
      } as ApiResponse);
      return;
    }

    // Mark user as verified and clear OTP
    user.isVerified = true;
    user.clearOTP();
    await user.save();

    // Generate tokens
    const token = generateToken(user._id.toString(), user.phone, user.role);
    const refreshToken = generateRefreshToken(user._id.toString());

    res.status(200).json({
      success: true,
      message: 'Phone number verified successfully',
      data: {
        user: {
          id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
          isVerified: user.isVerified
        },
        token,
        refreshToken
      }
    } as ApiResponse);

  } catch (error) {
    console.error('OTP verification error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during OTP verification'
    } as ApiResponse);
  }
};

export const resendOTP = async (req: Request, res: Response): Promise<void> => {
  try {
    const { phone } = req.body;

    const user = await User.findByPhone(phone);
    
    if (!user) {
      res.status(400).json({
        success: false,
        message: 'User not found. Please register first.'
      } as ApiResponse);
      return;
    }

    if (user.isVerified) {
      res.status(400).json({
        success: false,
        message: 'User is already verified'
      } as ApiResponse);
      return;
    }

    // Generate new OTP
    const otp = user.generateOTP();
    await user.save();

    // Send OTP
    const otpSent = await sendOTP(phone, otp);
    
    if (!otpSent) {
      res.status(500).json({
        success: false,
        message: 'Failed to send OTP. Please try again.'
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'OTP resent successfully',
      data: {
        phone,
        expiresIn: 600 // 10 minutes in seconds
      }
    } as ApiResponse);

  } catch (error) {
    console.error('Resend OTP error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error during OTP resend'
    } as ApiResponse);
  }
};

export const refreshToken = async (req: Request, res: Response): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(401).json({
        success: false,
        message: 'Refresh token is required'
      } as ApiResponse);
      return;
    }

    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET!) as { userId: string };
    const user = await User.findById(decoded.userId);
    
    if (!user || !user.isVerified) {
      res.status(401).json({
        success: false,
        message: 'Invalid refresh token'
      } as ApiResponse);
      return;
    }

    // Generate new tokens
    const newToken = generateToken(user._id.toString(), user.phone, user.role);
    const newRefreshToken = generateRefreshToken(user._id.toString());

    res.status(200).json({
      success: true,
      message: 'Tokens refreshed successfully',
      data: {
        token: newToken,
        refreshToken: newRefreshToken
      }
    } as ApiResponse);

  } catch (error) {
    console.error('Token refresh error:', error);
    res.status(401).json({
      success: false,
      message: 'Invalid refresh token'
    } as ApiResponse);
  }
};

export const getProfile = async (req: Request, res: Response): Promise<void> => {
  try {
    const user = (req as any).user;
    
    res.status(200).json({
      success: true,
      message: 'Profile retrieved successfully',
      data: {
        user: {
          id: user._id,
          phone: user.phone,
          name: user.name,
          role: user.role,
          isVerified: user.isVerified,
          reportCount: user.reportCount,
          createdAt: user.createdAt
        }
      }
    } as ApiResponse);

  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving profile'
    } as ApiResponse);
  }
};
