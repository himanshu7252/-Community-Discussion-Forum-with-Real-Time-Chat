import { useAuth } from '../context/AuthContext';

const ProfilePage = () => {
  const { user, notifications } = useAuth();

  return (
    <div className="profile-grid">
      <section className="panel-card">
        <div className="profile-header">
          <span className="avatar-circle large">{user?.name?.charAt(0)?.toUpperCase() || 'U'}</span>
          <div>
            <h1>{user?.name}</h1>
            <p>{user?.email}</p>
          </div>
        </div>

        <div className="profile-details">
          <div>
            <span className="meta-text">Role</span>
            <strong>{user?.role || 'member'}</strong>
          </div>
          <div>
            <span className="meta-text">Notifications</span>
            <strong>{notifications.length}</strong>
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div className="panel-heading compact-heading">
          <div>
            <h2>About this project</h2>
            <p>Useful for interviews and GitHub proof of work.</p>
          </div>
        </div>
        <ul className="feature-list">
          <li>JWT-authenticated user flow</li>
          <li>Discussion CRUD APIs</li>
          <li>Comment system</li>
          <li>Socket.IO real-time chat room</li>
          <li>Online users and notification feed</li>
        </ul>
      </section>
    </div>
  );
};

export default ProfilePage;
