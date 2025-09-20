import { Request, Response } from 'express';
import Report from '../models/Report';
import Department from '../models/Department';
import { AuthRequest, ApiResponse, ReportFilters } from '../types';

export const createReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!._id;
    const { description, location, category, priority, tags, photoUrl, voiceNoteUrl } = req.body;

    // Create new report
    const report = new Report({
      reportedBy: userId,
      description,
      location,
      category,
      priority: priority || 'Medium',
      tags: tags || [],
      photoUrl,
      voiceNoteUrl
    });

    await report.save();

    // Populate the report with user details
    await report.populate('reportedBy', 'name phone');

    res.status(201).json({
      success: true,
      message: 'Report created successfully',
      data: { report }
    } as ApiResponse);

  } catch (error) {
    console.error('Create report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating report'
    } as ApiResponse);
  }
};

export const getMyReports = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const userId = req.user!._id;
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const status = req.query.status as string;
    const category = req.query.category as string;

    // Build filter object
    const filter: any = { reportedBy: userId };
    if (status) filter.status = status;
    if (category) filter.category = category;

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get reports with pagination
    const reports = await Report.find(filter)
      .populate('department', 'name')
      .populate('assignedTo', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const total = await Report.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: 'Reports retrieved successfully',
      data: { reports },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    } as ApiResponse);

  } catch (error) {
    console.error('Get my reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving reports'
    } as ApiResponse);
  }
};

export const getReportById = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const userId = req.user!._id;
    const userRole = req.user!.role;

    // Find report
    const report = await Report.findById(id)
      .populate('reportedBy', 'name phone')
      .populate('department', 'name contactInfo')
      .populate('assignedTo', 'name phone');

    if (!report) {
      res.status(404).json({
        success: false,
        message: 'Report not found'
      } as ApiResponse);
      return;
    }

    // Check if user can access this report
    if (userRole === 'citizen' && report.reportedBy._id.toString() !== userId.toString()) {
      res.status(403).json({
        success: false,
        message: 'Access denied. You can only view your own reports.'
      } as ApiResponse);
      return;
    }

    res.status(200).json({
      success: true,
      message: 'Report retrieved successfully',
      data: { report }
    } as ApiResponse);

  } catch (error) {
    console.error('Get report by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving report'
    } as ApiResponse);
  }
};

export const getAllReports = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const {
      status,
      department,
      priority,
      category,
      dateFrom,
      dateTo,
      lat,
      long,
      radius
    } = req.query;

    // Build filter object
    const filter: any = {};
    
    if (status) filter.status = status;
    if (department) filter.department = department;
    if (priority) filter.priority = priority;
    if (category) filter.category = category;
    
    // Date range filter
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom as string);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo as string);
    }

    // Location-based filter
    if (lat && long && radius) {
      const latNum = parseFloat(lat as string);
      const longNum = parseFloat(long as string);
      const radiusKm = parseFloat(radius as string);
      
      filter['location.lat'] = {
        $gte: latNum - (radiusKm / 111),
        $lte: latNum + (radiusKm / 111)
      };
      filter['location.long'] = {
        $gte: longNum - (radiusKm / (111 * Math.cos(latNum * Math.PI / 180))),
        $lte: longNum + (radiusKm / (111 * Math.cos(latNum * Math.PI / 180)))
      };
    }

    // Calculate pagination
    const skip = (page - 1) * limit;

    // Get reports with pagination
    const reports = await Report.find(filter)
      .populate('reportedBy', 'name phone')
      .populate('department', 'name')
      .populate('assignedTo', 'name phone')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    // Get total count for pagination
    const total = await Report.countDocuments(filter);

    res.status(200).json({
      success: true,
      message: 'Reports retrieved successfully',
      data: { reports },
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit)
      }
    } as ApiResponse);

  } catch (error) {
    console.error('Get all reports error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving reports'
    } as ApiResponse);
  }
};

export const updateReport = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { status, priority, department, assignedTo, adminNotes, estimatedResolutionTime } = req.body;

    const report = await Report.findById(id);
    
    if (!report) {
      res.status(404).json({
        success: false,
        message: 'Report not found'
      } as ApiResponse);
      return;
    }

    // Update report fields
    if (status) report.status = status;
    if (priority) report.priority = priority;
    if (department) report.department = department;
    if (assignedTo) report.assignedTo = assignedTo;
    if (adminNotes) report.adminNotes = adminNotes;
    if (estimatedResolutionTime) report.estimatedResolutionTime = new Date(estimatedResolutionTime);

    // Set actual resolution time if status is resolved
    if (status === 'Resolved' && !report.actualResolutionTime) {
      report.actualResolutionTime = new Date();
    }

    await report.save();

    // Populate the updated report
    await report.populate('reportedBy', 'name phone');
    await report.populate('department', 'name');
    await report.populate('assignedTo', 'name phone');

    res.status(200).json({
      success: true,
      message: 'Report updated successfully',
      data: { report }
    } as ApiResponse);

  } catch (error) {
    console.error('Update report error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating report'
    } as ApiResponse);
  }
};

export const addFeedback = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;
    const userId = req.user!._id;

    const report = await Report.findById(id);
    
    if (!report) {
      res.status(404).json({
        success: false,
        message: 'Report not found'
      } as ApiResponse);
      return;
    }

    // Check if user is the reporter
    if (report.reportedBy.toString() !== userId.toString()) {
      res.status(403).json({
        success: false,
        message: 'Access denied. You can only provide feedback for your own reports.'
      } as ApiResponse);
      return;
    }

    // Check if report is resolved
    if (report.status !== 'Resolved') {
      res.status(400).json({
        success: false,
        message: 'Feedback can only be provided for resolved reports'
      } as ApiResponse);
      return;
    }

    // Add feedback
    report.citizenFeedback = { rating, comment };
    await report.save();

    res.status(200).json({
      success: true,
      message: 'Feedback added successfully',
      data: { report }
    } as ApiResponse);

  } catch (error) {
    console.error('Add feedback error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding feedback'
    } as ApiResponse);
  }
};

export const getReportAnalytics = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const analytics = await Report.getAnalytics();

    // Get additional analytics
    const reportsByStatus = await Report.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    const reportsByCategory = await Report.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 } } }
    ]);

    const reportsByPriority = await Report.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);

    const reportsByDate = await Report.aggregate([
      {
        $group: {
          _id: {
            year: { $year: '$createdAt' },
            month: { $month: '$createdAt' },
            day: { $dayOfMonth: '$createdAt' }
          },
          count: { $sum: 1 }
        }
      },
      { $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 } },
      { $limit: 30 }
    ]);

    res.status(200).json({
      success: true,
      message: 'Analytics retrieved successfully',
      data: {
        totalReports: analytics.totalReports,
        reportsByStatus: reportsByStatus.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        reportsByCategory: reportsByCategory.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        reportsByPriority: reportsByPriority.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        reportsByDate: reportsByDate.map(item => ({
          date: `${item._id.year}-${item._id.month.toString().padStart(2, '0')}-${item._id.day.toString().padStart(2, '0')}`,
          count: item.count
        })),
        averageResolutionTime: analytics.averageResolutionTime
      }
    } as ApiResponse);

  } catch (error) {
    console.error('Get analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving analytics'
    } as ApiResponse);
  }
};
