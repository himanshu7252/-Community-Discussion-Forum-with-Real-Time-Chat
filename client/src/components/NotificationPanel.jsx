import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { joinDiscussion } from '../services/api';

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

const NotificationPanel = () => {
  const { notifications, unreadCount, readNotification, readAllNotifications, user, token, socket } = useAuth();
  const navigate = useNavigate();

  const handleJoin = async (notification, e) => {
    // prevent the parent button click which marks the notification read
    if (e && e.stopPropagation) e.stopPropagation();

    if (!token) {
      navigate('/login');
      return;
    }

    try {
      // mark notification read locally/UI
      await readNotification(notification._id);

      // call API to join discussion (adds participant)
      await joinDiscussion(notification.referenceId, token);

      // notify server via socket to join the room for real-time chat
      if (socket && socket.emit) {
        socket.emit('join_discussion', {
          discussionId: notification.referenceId,
          userId: user?._id,
          userName: user?.name,
        });
      }

      // navigate to the discussion detail page
      navigate(`/discussions/${notification.referenceId}`);
    } catch (err) {
      // best-effort: navigate anyway
      navigate(`/discussions/${notification.referenceId}`);
    }
  };

  const handleNotificationClick = async (notification) => {
    if (!token) {
      navigate('/login');
      return;
    }

    try {
      await readNotification(notification._id);
    } catch (err) {
      // ignore
    }

    const refType = notification.referenceType ? String(notification.referenceType).toLowerCase() : '';

    if (refType === 'discussion' && notification.referenceId) {
      try {
        await joinDiscussion(notification.referenceId, token);
        if (socket && socket.emit) {
          socket.emit('join_discussion', {
            discussionId: notification.referenceId,
            userId: user?._id,
            userName: user?.name,
          });
        }
      } catch (err) {
        // ignore join errors
      }

      navigate(`/discussions/${notification.referenceId}`);
    }
  };

  return (
    <section className="panel-card notification-panel">
      <div className="panel-heading">
        <div>
          <h2>Notifications</h2>
          <p>Live alerts for discussions and comments.</p>
        </div>
        <button type="button" className="btn-secondary compact" onClick={readAllNotifications}>
          Mark all read
        </button>
      </div>

      <div className="notification-count">{unreadCount} unread</div>

      <div className="notification-list">
        {notifications.length === 0 ? (
          <div className="empty-state compact">No notifications yet.</div>
        ) : (
          notifications.slice(0, 5).map((notification) => (
            <button
              key={notification._id}
              type="button"
              className={`notification-item ${notification.read ? 'read' : 'unread'}`}
              onClick={() => handleNotificationClick(notification)}
            >
              <div className="notification-text">{notification.text}</div>
              <div className="meta-text">{formatDate(notification.createdAt)}</div>
              {String(notification.referenceType || '').toLowerCase() === 'discussion' && notification.referenceId && (
                <button
                  type="button"
                  className="btn-primary compact notification-join"
                  onClick={(e) => handleJoin(notification, e)}
                >
                  Join
                </button>
              )}
            </button>
          ))
        )}
      </div>
    </section>
  );
};

export default NotificationPanel;
