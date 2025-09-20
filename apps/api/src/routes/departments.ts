import { Router } from 'express';
import Department from '../models/Department';
import { authenticate, authorize } from '../middleware/auth';
import { validateDepartmentCreation, handleValidationErrors } from '../middleware/validation';
import { ApiResponse } from '../types';

const router = Router();

// Get all departments (public route)
router.get('/', async (req, res) => {
  try {
    const departments = await Department.findActive();
    
    res.status(200).json({
      success: true,
      message: 'Departments retrieved successfully',
      data: { departments }
    } as ApiResponse);
  } catch (error) {
    console.error('Get departments error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving departments'
    } as ApiResponse);
  }
});

// Get department by ID (public route)
router.get('/:id', async (req, res) => {
  try {
    const department = await Department.findById(req.params.id).populate('staff', 'name phone role');
    
    if (!department) {
      res.status(404).json({
        success: false,
        message: 'Department not found'
      } as ApiResponse);
      return;
    }
    
    res.status(200).json({
      success: true,
      message: 'Department retrieved successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Get department by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while retrieving department'
    } as ApiResponse);
  }
});

// Admin routes
router.use(authenticate);
router.use(authorize('admin'));

// Create department
router.post('/', validateDepartmentCreation, handleValidationErrors, async (req, res) => {
  try {
    const department = new Department(req.body);
    await department.save();
    
    res.status(201).json({
      success: true,
      message: 'Department created successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Create department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating department'
    } as ApiResponse);
  }
});

// Update department
router.put('/:id', async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    if (!department) {
      res.status(404).json({
        success: false,
        message: 'Department not found'
      } as ApiResponse);
      return;
    }
    
    res.status(200).json({
      success: true,
      message: 'Department updated successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Update department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating department'
    } as ApiResponse);
  }
});

// Delete department (soft delete)
router.delete('/:id', async (req, res) => {
  try {
    const department = await Department.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true }
    );
    
    if (!department) {
      res.status(404).json({
        success: false,
        message: 'Department not found'
      } as ApiResponse);
      return;
    }
    
    res.status(200).json({
      success: true,
      message: 'Department deactivated successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Delete department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting department'
    } as ApiResponse);
  }
});

// Add staff to department
router.post('/:id/staff', async (req, res) => {
  try {
    const { staffId } = req.body;
    const department = await Department.findById(req.params.id);
    
    if (!department) {
      res.status(404).json({
        success: false,
        message: 'Department not found'
      } as ApiResponse);
      return;
    }
    
    await department.addStaff(staffId);
    
    res.status(200).json({
      success: true,
      message: 'Staff added to department successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Add staff to department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding staff to department'
    } as ApiResponse);
  }
});

// Remove staff from department
router.delete('/:id/staff/:staffId', async (req, res) => {
  try {
    const department = await Department.findById(req.params.id);
    
    if (!department) {
      res.status(404).json({
        success: false,
        message: 'Department not found'
      } as ApiResponse);
      return;
    }
    
    await department.removeStaff(req.params.staffId);
    
    res.status(200).json({
      success: true,
      message: 'Staff removed from department successfully',
      data: { department }
    } as ApiResponse);
  } catch (error) {
    console.error('Remove staff from department error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while removing staff from department'
    } as ApiResponse);
  }
});

export default router;
