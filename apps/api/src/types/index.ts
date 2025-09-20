import { Request } from 'express';
import { Document } from 'mongoose';

// User Types
export interface IUser extends Document {
  phone: string;
  name: string;
  otp?: string;
  otpExpires?: Date;
  isVerified: boolean;
  role: 'citizen' | 'admin' | 'department_staff';
  reports: IReport[];
  createdAt: Date;
  updatedAt: Date;
}

// Report Types
export interface IReport extends Document {
  reportedBy: IUser['_id'];
  photoUrl?: string;
  voiceNoteUrl?: string;
  location: {
    lat: number;
    long: number;
    address?: string;
  };
  description: string;
  status: 'Pending' | 'InProgress' | 'Resolved' | 'Rejected';
  department?: IDepartment['_id'];
  assignedTo?: IUser['_id'];
  priority: 'Low' | 'Medium' | 'High' | 'Critical';
  category: string;
  tags: string[];
  estimatedResolutionTime?: Date;
  actualResolutionTime?: Date;
  adminNotes?: string;
  citizenFeedback?: {
    rating: number;
    comment?: string;
  };
  createdAt: Date;
  updatedAt: Date;
}

// Department Types
export interface IDepartment extends Document {
  name: string;
  description?: string;
  contactInfo: {
    phone?: string;
    email?: string;
    address?: string;
  };
  staff: IUser['_id'][];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Authentication Types
export interface AuthRequest extends Request {
  user?: IUser;
}

export interface JWTPayload {
  userId: string;
  phone: string;
  role: string;
}

// API Response Types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
  pagination?: {
    page: number;
    limit: number;
    total: number;
    pages: number;
  };
}

// Report Filter Types
export interface ReportFilters {
  status?: string;
  department?: string;
  priority?: string;
  category?: string;
  dateFrom?: Date;
  dateTo?: Date;
  location?: {
    lat: number;
    long: number;
    radius: number; // in kilometers
  };
}

// File Upload Types
export interface UploadedFile {
  fieldname: string;
  originalname: string;
  encoding: string;
  mimetype: string;
  size: number;
  destination: string;
  filename: string;
  path: string;
  buffer: Buffer;
}

// Notification Types
export interface INotification extends Document {
  userId: IUser['_id'];
  title: string;
  message: string;
  type: 'report_update' | 'assignment' | 'system';
  data?: any;
  isRead: boolean;
  createdAt: Date;
}

// Analytics Types
export interface ReportAnalytics {
  totalReports: number;
  reportsByStatus: Record<string, number>;
  reportsByDepartment: Record<string, number>;
  reportsByPriority: Record<string, number>;
  reportsByCategory: Record<string, number>;
  averageResolutionTime: number;
  reportsByDate: Array<{
    date: string;
    count: number;
  }>;
  topReportedAreas: Array<{
    location: string;
    count: number;
  }>;
}
