const mongoose = require('mongoose');
const Event = require('../models/Event');
const EventRegistration = require('../models/EventRegistration');
const User = require('../models/User');
const Notification = require('../models/Notification');

/**
 * GET /api/events
 */
const getEvents = async (req, res) => {
  try {
    const query = {};
    if (req.user?.role !== 'admin') {
      query.isApproved = true;
    }
    if (req.query.active === 'true') {
      query.isActive = true;
    }
    if (req.query.type && ['Webinar', 'Workshop', 'Meetup'].includes(req.query.type)) {
      query.type = req.query.type;
    }
    if (req.query.search && req.query.search.trim()) {
      const rx = new RegExp(req.query.search.trim(), 'i');
      query.$or = [{ title: rx }, { description: rx }, { speakerBio: rx }];
    }

    const events = await Event.find(query)
      .sort({ isActive: -1, date: 1 })
      .populate('createdBy', 'name role avatar')
      .lean();

    const eventIds = events.map((e) => e._id);
    const registrations = await EventRegistration.find({
      event: { $in: eventIds },
      status: 'Registered',
    }).lean();

    const countMap = new Map();
    const mySet = new Set();
    const myIdStr = req.user?._id ? String(req.user._id) : null;

    for (const reg of registrations) {
      const key = String(reg.event);
      countMap.set(key, (countMap.get(key) || 0) + 1);
      if (myIdStr && String(reg.student) === myIdStr) {
        mySet.add(key);
      }
    }

    const data = events.map((ev) => ({
      ...ev,
      attendeeCount: countMap.get(String(ev._id)) || 0,
      isRegistered: mySet.has(String(ev._id)),
    }));

    res.status(200).json({ success: true, count: data.length, data });
  } catch (error) {
    console.error('Error fetching events:', error);
    res.status(500).json({ success: false, message: 'Server error retrieving events' });
  }
};

/**
 * POST /api/events
 */
const createEvent = async (req, res) => {
  try {
    const { title, type, date, time, mode, meetingLink, location, speakerBio, description } =
      req.body;

    if (!title?.trim() || !date || !time?.trim() || !description?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Title, date, time, and description are required',
      });
    }

    const eventDate = new Date(date);
    if (isNaN(eventDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Invalid event date' });
    }

    // Reject past date (TP-13)
    const todayStart = new Date();
    todayStart.setHours(0, 0, 0, 0);
    if (eventDate < todayStart) {
      return res.status(400).json({
        success: false,
        message: 'Event date cannot be in the past',
      });
    }

    if (mode !== 'in-person' && !meetingLink?.trim()) {
      return res.status(400).json({
        success: false,
        message: 'Meeting or webinar link is required for online events',
      });
    }

    const ev = await Event.create({
      title: title.trim(),
      type: ['Webinar', 'Workshop', 'Meetup'].includes(type) ? type : 'Webinar',
      date: eventDate,
      time: time.trim(),
      mode: mode === 'in-person' ? 'in-person' : 'online',
      meetingLink: (meetingLink || '').trim(),
      location: (location || (mode === 'in-person' ? 'Campus Auditorium' : 'Online')).trim(),
      speakerBio: (speakerBio || '').trim(),
      description: description.trim(),
      createdBy: req.user._id,
      isActive: true,
      isApproved: true,
    });

    const students = await User.find({ role: 'student' }).select('_id').lean();
    if (students.length > 0) {
      await Notification.insertMany(
        students.map((st) => ({
          recipient: st._id,
          sender: req.user._id,
          type: 'event_created',
          title: `New ${ev.type}: ${ev.title}`,
          message: `${req.user.name} scheduled a ${ev.type} on ${eventDate.toLocaleDateString('en-IN')} at ${ev.time}.`,
          relatedId: ev._id,
        }))
      );
    }

    const populated = await Event.findById(ev._id).populate('createdBy', 'name role avatar');
    res.status(201).json({
      success: true,
      message: 'Technical event published successfully!',
      data: populated,
    });
  } catch (error) {
    console.error('Error creating event:', error);
    res.status(500).json({ success: false, message: 'Server error creating event' });
  }
};

/**
 * PUT /api/events/:id/close
 */
const closeEvent = async (req, res) => {
  try {
    const ev = await Event.findById(req.params.id);
    if (!ev) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (String(ev.createdBy) !== String(req.user._id) && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Not authorized to close this event' });
    }
    ev.isActive = false;
    await ev.save();
    res.status(200).json({ success: true, message: 'Event closed', data: ev });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error closing event' });
  }
};

/**
 * POST /api/events/:id/register
 */
const registerForEvent = async (req, res) => {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({ success: false, message: 'Invalid event ID' });
    }

    const ev = await Event.findById(id);
    if (!ev) {
      return res.status(404).json({ success: false, message: 'Event not found' });
    }
    if (!ev.isActive) {
      return res.status(400).json({ success: false, message: 'This event is closed for registration' });
    }

    const existing = await EventRegistration.findOne({ student: req.user._id, event: id });
    if (existing && existing.status === 'Registered') {
      return res.status(400).json({ success: false, message: 'You are already registered for this event' });
    }

    const reg = await EventRegistration.findOneAndUpdate(
      { student: req.user._id, event: id },
      { $set: { status: 'Registered', registeredAt: new Date() } },
      { upsert: true, new: true }
    );

    res.status(201).json({
      success: true,
      message: 'Registered for event successfully!',
      data: reg,
    });
  } catch (error) {
    console.error('Event registration error:', error);
    res.status(500).json({ success: false, message: 'Server error registering for event' });
  }
};

/**
 * DELETE /api/events/:id/register
 */
const cancelEventRegistration = async (req, res) => {
  try {
    const reg = await EventRegistration.findOneAndUpdate(
      { student: req.user._id, event: req.params.id },
      { $set: { status: 'Cancelled' } },
      { new: true }
    );
    if (!reg) {
      return res.status(404).json({ success: false, message: 'Registration not found' });
    }
    res.status(200).json({ success: true, message: 'Event registration cancelled', data: reg });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error cancelling registration' });
  }
};

/**
 * GET /api/events/my-registrations
 */
const getMyRegistrations = async (req, res) => {
  try {
    const regs = await EventRegistration.find({
      student: req.user._id,
      status: 'Registered',
    })
      .populate('event')
      .sort({ registeredAt: -1 })
      .lean();
    res.status(200).json({ success: true, count: regs.length, data: regs });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error fetching registrations' });
  }
};

module.exports = {
  getEvents,
  createEvent,
  closeEvent,
  registerForEvent,
  cancelEventRegistration,
  getMyRegistrations,
};
