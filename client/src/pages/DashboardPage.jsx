import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { deleteDiscussion, getDiscussions } from '../services/api';
import { useAuth } from '../context/AuthContext';
import DiscussionCard from '../components/DiscussionCard';
import NotificationPanel from '../components/NotificationPanel';
import demoDiscussions from '../data/demoDiscussions';

const DashboardPage = () => {
  const { token, user, notifications, refreshNotifications } = useAuth();
  const [discussions, setDiscussions] = useState(demoDiscussions);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    if (!token) {
      // keep demo discussions for unauthenticated users
      setLoading(false);
      return;
    }

    let isActive = true;

    const loadDiscussions = async () => {
      try {
        const response = await getDiscussions(token);
        if (isActive) {
          setDiscussions(response.discussions?.length ? response.discussions : demoDiscussions);
        }
      } catch (error) {
        if (isActive) {
          setDiscussions(demoDiscussions);
        }
      } finally {
        if (isActive) {
          setLoading(false);
        }
      }
    };

    loadDiscussions();
    refreshNotifications().catch(() => undefined);

    return () => {
      isActive = false;
    };
  }, [token, refreshNotifications]);

  const filteredDiscussions = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) {
      return discussions;
    }

    return discussions.filter((discussion) => {
      const searchable = [discussion.title, discussion.description, discussion.category, ...(discussion.tags || [])]
        .join(' ')
        .toLowerCase();
      return searchable.includes(term);
    });
  }, [discussions, searchTerm]);

  const joinedDiscussions = useMemo(() => {
    if (!user?._id) {
      return [];
    }

    return filteredDiscussions.filter((discussion) =>
      Array.isArray(discussion.participants)
        ? discussion.participants.some((participant) => participant?._id === user._id)
        : false
    );
  }, [filteredDiscussions, user]);

  const otherDiscussions = useMemo(
    () => filteredDiscussions.filter((discussion) => !joinedDiscussions.some((item) => item._id === discussion._id)),
    [filteredDiscussions, joinedDiscussions]
  );

  const handleDeleteDiscussion = async (discussion) => {
    if (!token || !discussion?._id) {
      return;
    }

    await deleteDiscussion(discussion._id, token);
    setDiscussions((previous) => previous.filter((item) => item._id !== discussion._id));
  };

  const stats = [
    { label: 'Discussions', value: discussions.length },
    { label: 'Unread alerts', value: notifications.filter((item) => !item.read).length },
    { label: 'Active user', value: user?.name || 'Guest' },
  ];

  return (
    <div className="dashboard-grid">
      <section className="dashboard-main">
        <div className="hero-panel">
          <div>
            <span className="hero-badge">Full-stack proof of work</span>
            <h1>Community Discussion Forum with Real-Time Chat</h1>
            <p>
              Create discussions, join rooms, post comments, and watch live chat and notifications
              update instantly.
            </p>
          </div>
          <Link to="/discussions/new" className="btn-primary">
            Create discussion
          </Link>
        </div>

        <div className="stats-row">
          {stats.map((stat) => (
            <div key={stat.label} className="stat-card">
              <div className="stat-value">{stat.value}</div>
              <div className="stat-label">{stat.label}</div>
            </div>
          ))}
        </div>

        <div className="panel-card">
          <div className="panel-heading">
            <div>
              <h2>Discussion board</h2>
              <p>Find a conversation and open the live thread.</p>
            </div>
            <input
              type="search"
              className="search-input"
              placeholder="Search discussions, tags, categories"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
            />
          </div>

          {loading ? (
            <div className="empty-state">Loading discussions...</div>
          ) : filteredDiscussions.length === 0 ? (
            <div className="empty-state">No discussions found.</div>
          ) : (
            <div className="discussion-sections">
              {joinedDiscussions.length > 0 ? (
                <section className="discussion-section">
                  <div className="section-heading">
                    <h3>Joined discussions</h3>
                    <p>Threads you already joined will appear here.</p>
                  </div>
                  <div className="discussion-list">
                    {joinedDiscussions.map((discussion) => (
                      <DiscussionCard
                        key={discussion._id}
                        discussion={discussion}
                        currentUser={user}
                        onDelete={handleDeleteDiscussion}
                      />
                    ))}
                  </div>
                </section>
              ) : null}

              <section className="discussion-section">
                <div className="section-heading">
                  <h3>{joinedDiscussions.length > 0 ? 'Other discussions' : 'Discussion board'}</h3>
                  <p>{joinedDiscussions.length > 0 ? 'Open a new room or join another thread.' : 'Find a conversation and open the live thread.'}</p>
                </div>
                <div className="discussion-list">
                  {(joinedDiscussions.length > 0 ? otherDiscussions : filteredDiscussions).map((discussion) => (
                    <DiscussionCard
                      key={discussion._id}
                      discussion={discussion}
                      currentUser={user}
                      onDelete={handleDeleteDiscussion}
                    />
                  ))}
                </div>
              </section>
            </div>
          )}
        </div>
      </section>

      <aside className="dashboard-side">
        <NotificationPanel />
      </aside>
    </div>
  );
};

export default DashboardPage;
