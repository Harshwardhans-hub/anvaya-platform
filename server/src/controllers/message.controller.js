const mongoose = require('mongoose');
const Message = require('../models/Message');
const User = require('../models/User');
const Notification = require('../models/Notification');

/**
 * GET /api/messages/partners
 * Returns potential chat partners (alumni for students, students for alumni, all for admin).
 */
const getAvailablePartners = async (req, res) => {
  try {
    const filter =
      req.user.role === 'student'
        ? { role: 'alumni' }
        : req.user.role === 'alumni'
        ? { role: 'student' }
        : { _id: { $ne: req.user._id } };

    const users = await User.find(filter)
      .select('name role avatar company designation branch isVerified')
      .sort({ name: 1 })
      .lean();

    res.status(200).json({ success: true, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Error loading contacts' });
  }
};

/**
 * GET /api/messages/conversations
 * Lists conversation summaries with unread count & last message.
 */
const getConversations = async (req, res) => {
  try {
    const myId = req.user._id;
    const allMsgs = await Message.find({
      $or: [{ sender: myId }, { recipient: myId }],
    })
      .sort({ createdAt: -1 })
      .populate('sender', 'name role avatar isVerified')
      .populate('recipient', 'name role avatar isVerified')
      .lean();

    const map = new Map();
    for (const msg of allMsgs) {
      const iAmSender = String(msg.sender?._id) === String(myId);
      const partner = iAmSender ? msg.recipient : msg.sender;
      if (!partner?._id) continue;

      const key = String(partner._id);
      if (!map.has(key)) {
        map.set(key, {
          partner,
          lastMessage: msg.content,
          lastMessageAt: msg.createdAt,
          unreadCount: !iAmSender && !msg.isRead ? 1 : 0,
        });
      } else if (!iAmSender && !msg.isRead) {
        map.get(key).unreadCount += 1;
      }
    }

    res.status(200).json({ success: true, data: Array.from(map.values()) });
  } catch (error) {
    console.error('Error loading conversations:', error);
    res.status(500).json({ success: false, message: 'Server error loading conversations' });
  }
};

/**
 * GET /api/messages/:userId
 * Fetches thread with partner and marks incoming messages as read.
 */
const getThread = async (req, res) => {
  try {
    const partnerId = req.params.userId;
    if (!mongoose.Types.ObjectId.isValid(partnerId)) {
      return res.status(400).json({ success: false, message: 'Invalid user ID' });
    }

    const partner = await User.findById(partnerId).select('name role avatar isVerified').lean();
    if (!partner) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    await Message.updateMany(
      { sender: partnerId, recipient: req.user._id, isRead: false },
      { $set: { isRead: true } }
    );

    const messages = await Message.find({
      $or: [
        { sender: req.user._id, recipient: partnerId },
        { sender: partnerId, recipient: req.user._id },
      ],
    })
      .sort({ createdAt: 1 })
      .lean();

    res.status(200).json({ success: true, partner, data: messages });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error loading thread' });
  }
};

/**
 * POST /api/messages
 * Sends a direct message to another user.
 */
const sendMessage = async (req, res) => {
  try {
    const { recipientId, content, mentorshipRequestId } = req.body;
    if (!recipientId || !mongoose.Types.ObjectId.isValid(recipientId)) {
      return res.status(400).json({ success: false, message: 'Valid recipientId is required' });
    }
    if (!content || !content.trim()) {
      return res.status(400).json({ success: false, message: 'Message content cannot be empty' });
    }
    if (String(recipientId) === String(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Cannot send a message to yourself' });
    }

    const recipient = await User.findById(recipientId).select('_id name');
    if (!recipient) {
      return res.status(404).json({ success: false, message: 'Recipient not found' });
    }

    const msg = await Message.create({
      sender: req.user._id,
      recipient: recipient._id,
      mentorshipRequest: mentorshipRequestId || undefined,
      content: content.trim(),
    });

    await Notification.create({
      recipient: recipient._id,
      sender: req.user._id,
      type: 'new_message',
      title: `New message from ${req.user.name}`,
      message: content.trim().slice(0, 100),
      relatedId: msg._id,
    });

    res.status(201).json({ success: true, data: msg });
  } catch (error) {
    console.error('Error sending message:', error);
    res.status(500).json({ success: false, message: 'Server error sending message' });
  }
};

module.exports = {
  getAvailablePartners,
  getConversations,
  getThread,
  sendMessage,
};
