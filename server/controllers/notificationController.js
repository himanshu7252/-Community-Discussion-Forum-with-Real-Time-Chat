const User = require('../models/User');

const listNotifications = async (req, res) => {
  const user = await User.findById(req.user._id).select('notifications');
  const notifications = [...(user?.notifications || [])].sort(
    (left, right) => new Date(right.createdAt) - new Date(left.createdAt)
  );

  res.json({ notifications });
};

const markNotificationRead = async (req, res) => {
  const user = await User.findById(req.user._id);
  const notification = user.notifications.id(req.params.notificationId);

  if (!notification) {
    return res.status(404).json({ message: 'Notification not found' });
  }

  notification.read = true;
  await user.save();

  res.json({ message: 'Notification marked as read' });
};

const markAllNotificationsRead = async (req, res) => {
  const user = await User.findById(req.user._id);
  user.notifications.forEach((notification) => {
    notification.read = true;
  });
  await user.save();

  res.json({ message: 'All notifications marked as read' });
};

module.exports = {
  listNotifications,
  markNotificationRead,
  markAllNotificationsRead,
};
