import mongoose, { Schema } from 'mongoose';
import { IReport } from '../types';

const reportSchema = new Schema<IReport>({
  reportedBy: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'Report must be associated with a user']
  },
  photoUrl: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || /^https?:\/\/.+\.(jpg|jpeg|png|gif|webp)$/i.test(v);
      },
      message: 'Photo URL must be a valid image URL'
    }
  },
  voiceNoteUrl: {
    type: String,
    validate: {
      validator: function(v: string) {
        return !v || /^https?:\/\/.+\.(mp3|wav|mpeg|ogg)$/i.test(v);
      },
      message: 'Voice note URL must be a valid audio URL'
    }
  },
  location: {
    lat: {
      type: Number,
      required: [true, 'Latitude is required'],
      min: [-90, 'Latitude must be between -90 and 90'],
      max: [90, 'Latitude must be between -90 and 90']
    },
    long: {
      type: Number,
      required: [true, 'Longitude is required'],
      min: [-180, 'Longitude must be between -180 and 180'],
      max: [180, 'Longitude must be between -180 and 180']
    },
    address: {
      type: String,
      trim: true,
      maxlength: [200, 'Address cannot exceed 200 characters']
    }
  },
  description: {
    type: String,
    required: [true, 'Description is required'],
    trim: true,
    minlength: [10, 'Description must be at least 10 characters long'],
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  status: {
    type: String,
    enum: ['Pending', 'InProgress', 'Resolved', 'Rejected'],
    default: 'Pending'
  },
  department: {
    type: Schema.Types.ObjectId,
    ref: 'Department'
  },
  assignedTo: {
    type: Schema.Types.ObjectId,
    ref: 'User'
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    default: 'Medium'
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    trim: true,
    enum: [
      'Pothole',
      'Street Light',
      'Garbage',
      'Water Leak',
      'Sewage',
      'Traffic Signal',
      'Road Damage',
      'Tree Fall',
      'Electricity',
      'Other'
    ]
  },
  tags: [{
    type: String,
    trim: true,
    maxlength: [30, 'Tag cannot exceed 30 characters']
  }],
  estimatedResolutionTime: {
    type: Date
  },
  actualResolutionTime: {
    type: Date
  },
  adminNotes: {
    type: String,
    trim: true,
    maxlength: [500, 'Admin notes cannot exceed 500 characters']
  },
  citizenFeedback: {
    rating: {
      type: Number,
      min: [1, 'Rating must be between 1 and 5'],
      max: [5, 'Rating must be between 1 and 5']
    },
    comment: {
      type: String,
      trim: true,
      maxlength: [300, 'Feedback comment cannot exceed 300 characters']
    }
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Geospatial index for location-based queries
reportSchema.index({ 'location.lat': 1, 'location.long': 1 });
reportSchema.index({ status: 1 });
reportSchema.index({ category: 1 });
reportSchema.index({ priority: 1 });
reportSchema.index({ department: 1 });
reportSchema.index({ reportedBy: 1 });
reportSchema.index({ createdAt: -1 });

// Compound indexes for common queries
reportSchema.index({ status: 1, department: 1 });
reportSchema.index({ category: 1, status: 1 });
reportSchema.index({ priority: 1, status: 1 });

// Virtual for resolution time
reportSchema.virtual('resolutionTime').get(function() {
  if (this.actualResolutionTime && this.createdAt) {
    return this.actualResolutionTime.getTime() - this.createdAt.getTime();
  }
  return null;
});

// Virtual for days since report
reportSchema.virtual('daysSinceReport').get(function() {
  return Math.floor((Date.now() - this.createdAt.getTime()) / (1000 * 60 * 60 * 24));
});

// Method to update status
reportSchema.methods.updateStatus = function(newStatus: string, adminNotes?: string) {
  this.status = newStatus;
  if (adminNotes) {
    this.adminNotes = adminNotes;
  }
  
  if (newStatus === 'Resolved') {
    this.actualResolutionTime = new Date();
  }
  
  return this.save();
};

// Method to assign to department
reportSchema.methods.assignToDepartment = function(departmentId: string, assignedTo?: string) {
  this.department = departmentId;
  if (assignedTo) {
    this.assignedTo = assignedTo;
  }
  this.status = 'InProgress';
  return this.save();
};

// Method to add feedback
reportSchema.methods.addFeedback = function(rating: number, comment?: string) {
  this.citizenFeedback = { rating, comment };
  return this.save();
};

// Static method to find reports by location
reportSchema.statics.findByLocation = function(lat: number, long: number, radiusKm: number = 5) {
  // Using MongoDB's geospatial query
  return this.find({
    'location.lat': {
      $gte: lat - (radiusKm / 111), // Rough conversion: 1 degree ≈ 111 km
      $lte: lat + (radiusKm / 111)
    },
    'location.long': {
      $gte: long - (radiusKm / (111 * Math.cos(lat * Math.PI / 180))),
      $lte: long + (radiusKm / (111 * Math.cos(lat * Math.PI / 180)))
    }
  });
};

// Static method to get reports by status
reportSchema.statics.findByStatus = function(status: string) {
  return this.find({ status }).populate('reportedBy', 'name phone').populate('department', 'name');
};

// Static method to get analytics data
reportSchema.statics.getAnalytics = async function() {
  const pipeline = [
    {
      $group: {
        _id: null,
        totalReports: { $sum: 1 },
        reportsByStatus: {
          $push: '$status'
        },
        reportsByCategory: {
          $push: '$category'
        },
        reportsByPriority: {
          $push: '$priority'
        },
        averageResolutionTime: {
          $avg: {
            $cond: [
              { $ne: ['$actualResolutionTime', null] },
              { $subtract: ['$actualResolutionTime', '$createdAt'] },
              null
            ]
          }
        }
      }
    }
  ];

  const result = await this.aggregate(pipeline);
  return result[0] || {
    totalReports: 0,
    reportsByStatus: {},
    reportsByCategory: {},
    reportsByPriority: {},
    averageResolutionTime: 0
  };
};

export default mongoose.model<IReport>('Report', reportSchema);
