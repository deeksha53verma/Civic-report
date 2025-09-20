import mongoose, { Schema } from 'mongoose';
import { IDepartment } from '../types';

const departmentSchema = new Schema<IDepartment>({
  name: {
    type: String,
    required: [true, 'Department name is required'],
    unique: true,
    trim: true,
    minlength: [2, 'Department name must be at least 2 characters long'],
    maxlength: [100, 'Department name cannot exceed 100 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  contactInfo: {
    phone: {
      type: String,
      match: [/^[6-9]\d{9}$/, 'Please enter a valid Indian phone number']
    },
    email: {
      type: String,
      match: [/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/, 'Please enter a valid email']
    },
    address: {
      type: String,
      trim: true,
      maxlength: [200, 'Address cannot exceed 200 characters']
    }
  },
  staff: [{
    type: Schema.Types.ObjectId,
    ref: 'User'
  }],
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Index for faster queries
departmentSchema.index({ name: 1 });
departmentSchema.index({ isActive: 1 });

// Virtual for staff count
departmentSchema.virtual('staffCount').get(function() {
  return this.staff.length;
});

// Virtual for active staff count
departmentSchema.virtual('activeStaffCount').get(function() {
  return this.staff.filter((staff: any) => staff.isActive).length;
});

// Method to add staff member
departmentSchema.methods.addStaff = function(staffId: string) {
  if (!this.staff.includes(staffId)) {
    this.staff.push(staffId);
  }
  return this.save();
};

// Method to remove staff member
departmentSchema.methods.removeStaff = function(staffId: string) {
  this.staff = this.staff.filter((id: any) => id.toString() !== staffId);
  return this.save();
};

// Static method to find active departments
departmentSchema.statics.findActive = function() {
  return this.find({ isActive: true }).populate('staff', 'name phone role');
};

// Static method to create default departments
departmentSchema.statics.createDefaultDepartments = async function() {
  const defaultDepartments = [
    {
      name: 'Sanitation',
      description: 'Handles garbage collection, street cleaning, and waste management',
      contactInfo: {
        phone: '9876543210',
        email: 'sanitation@municipality.gov.in'
      }
    },
    {
      name: 'Public Works',
      description: 'Manages road repairs, potholes, and infrastructure maintenance',
      contactInfo: {
        phone: '9876543211',
        email: 'publicworks@municipality.gov.in'
      }
    },
    {
      name: 'Water Supply',
      description: 'Handles water supply issues, pipe repairs, and water quality',
      contactInfo: {
        phone: '9876543212',
        email: 'watersupply@municipality.gov.in'
      }
    },
    {
      name: 'Electricity',
      description: 'Manages street lighting, power outages, and electrical issues',
      contactInfo: {
        phone: '9876543213',
        email: 'electricity@municipality.gov.in'
      }
    },
    {
      name: 'Traffic',
      description: 'Handles traffic management, signal issues, and road safety',
      contactInfo: {
        phone: '9876543214',
        email: 'traffic@municipality.gov.in'
      }
    }
  ];

  for (const dept of defaultDepartments) {
    const existingDept = await this.findOne({ name: dept.name });
    if (!existingDept) {
      await this.create(dept);
    }
  }
};

export default mongoose.model<IDepartment>('Department', departmentSchema);
