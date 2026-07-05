const express = require('express');
const { body, validationResult } = require('express-validator');
const Team = require('../models/Team');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', async (req, res) => {
  try {
    let query = {};
    
    if (req.user.role === 'user') {
      query['members.user'] = req.user.id;
    }
    
    const teams = await Team.find(query)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar')
      .sort({ createdAt: -1 });
    
    res.status(200).json({
      success: true,
      count: teams.length,
      teams
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');
    
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }
    
    const isMember = team.members.some(
      member => member.user._id.toString() === req.user.id
    ) || team.owner._id.toString() === req.user.id;
    
    if (!isMember && req.user.role === 'user') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this team'
      });
    }
    
    res.status(200).json({
      success: true,
      team
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.post('/', [
  body('name').notEmpty().withMessage('Please add a team name')
], async (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, errors: errors.array() });
  }

  try {
    const { name, description } = req.body;
    
    const team = await Team.create({
      name,
      description,
      owner: req.user.id,
      members: [{ user: req.user.id, role: 'manager' }]
    });
    
    const populatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');
    
    res.status(201).json({
      success: true,
      team: populatedTeam
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.put('/:id', async (req, res) => {
  try {
    let team = await Team.findById(req.params.id);
    
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }
    
    if (team.owner.toString() !== req.user.id && req.user.role === 'user') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this team'
      });
    }
    
    const { name, description } = req.body;
    if (name) team.name = name;
    if (description) team.description = description;
    
    await team.save();
    
    const updatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');
    
    res.status(200).json({
      success: true,
      team: updatedTeam
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }
    
    if (team.owner.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this team'
      });
    }
    
    await team.deleteOne();
    
    res.status(200).json({
      success: true,
      message: 'Team deleted successfully'
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.post('/:id/members', async (req, res) => {
  try {
    const { email, role } = req.body;
    
    const team = await Team.findById(req.params.id);
    
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }
    
    if (team.owner.toString() !== req.user.id) {
      const member = team.members.find(
        m => m.user.toString() === req.user.id && m.role === 'manager'
      );
      
      if (!member && req.user.role === 'user') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to add members'
        });
      }
    }
    
    const user = await User.findOne({ email });
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }
    
    const isMember = team.members.some(
      member => member.user.toString() === user._id.toString()
    );
    
    if (isMember) {
      return res.status(400).json({
        success: false,
        message: 'User is already a member'
      });
    }
    
    team.members.push({ user: user._id, role: role || 'member' });
    await team.save();
    
    const updatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');
    
    res.status(200).json({
      success: true,
      team: updatedTeam
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

router.delete('/:id/members/:userId', async (req, res) => {
  try {
    const team = await Team.findById(req.params.id);
    
    if (!team) {
      return res.status(404).json({
        success: false,
        message: 'Team not found'
      });
    }
    
    if (team.owner.toString() !== req.user.id && req.params.userId !== req.user.id) {
      if (req.user.role === 'user') {
        return res.status(403).json({
          success: false,
          message: 'Not authorized to remove members'
        });
      }
    }
    
    if (team.owner.toString() === req.params.userId) {
      return res.status(400).json({
        success: false,
        message: 'Cannot remove team owner'
      });
    }
    
    team.members = team.members.filter(
      member => member.user.toString() !== req.params.userId
    );
    
    await team.save();
    
    const updatedTeam = await Team.findById(team._id)
      .populate('owner', 'name email avatar')
      .populate('members.user', 'name email avatar');
    
    res.status(200).json({
      success: true,
      team: updatedTeam
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Server error'
    });
  }
});

module.exports = router;
