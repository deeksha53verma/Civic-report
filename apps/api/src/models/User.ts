import mongoose, { Schema } from 'mongoose';
import bcrypt from 'bcryptjs';
import { IUser } from '../types';

const userSchema = new Schema<IUser>({
  phone: {
    type: String,
    required: [true, 'Phone number is required'],
    unique: true,
    match: [/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number']
  },
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters long'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  otp: {
    type: String,
    select: false // Don't include OTP in queries by default
  },
  otpExpires: {
    type: Date,
    select: false
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  role: {
    type: String,
    enum: ['citizen', 'admin', 'department_staff'],
    default: 'citizen'
  },
  reports: [{
    type: Schema.Types.ObjectId,
    ref: 'Report'
  }]
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for faster queries
userSchema.index({ phone: 1 });
userSchema.index({ role: 1 });
userSchema.index({ isVerified: 1 });

// Virtual for user's report count
userSchema.virtual('reportCount').get(function() {
  return this.reports.length;
});

// Method to generate OTP
userSchema.methods.generateOTP = function(): string {
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  this.otp = otp;
  this.otpExpires = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes
  return otp;
};

// Method to verify OTP
userSchema.methods.verifyOTP = function(otp: string): boolean {
  if (!this.otp || !this.otpExpires) {
    return false;
  }
  
  if (this.otpExpires < new Date()) {
    return false;
  }
  
  return this.otp === otp;
};

// Method to clear OTP after verification
userSchema.methods.clearOTP = function(): void {
  this.otp = undefined;
  this.otpExpires = undefined;
};

// Pre-save middleware to hash OTP (if needed for security)
userSchema.pre('save', async function(next) {
  if (this.isModified('otp') && this.otp) {
    // For OTP, we might want to store it as plain text for easy verification
    // But in production, consider hashing it
    next();
  } else {
    next();
  }
});

// Static method to find user by phone
userSchema.statics.findByPhone = function(phone: string) {
  return this.findOne({ phone });
};

// Static method to create admin user
userSchema.statics.createAdmin = async function(phone: string, name: string) {
  const admin = new this({
    phone,
    name,
    role: 'admin',
    isVerified: true
  });
  return await admin.save();
};

export default mongoose.model<IUser>('User', userSchema);
