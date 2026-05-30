import { Link } from 'react-router-dom';

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

const DiscussionCard = ({ discussion, currentUser, onDelete }) => {
  const isCreator = currentUser && discussion.author && discussion.author._id === currentUser._id;
  const isJoined =
    currentUser &&
    Array.isArray(discussion.participants) &&
    discussion.participants.some((participant) => participant?._id === currentUser._id);

  const handleDelete = async () => {
    if (!onDelete) {
      return;
    }

    if (!window.confirm('Delete this discussion completely? This cannot be undone.')) {
      return;
    }

    await onDelete(discussion);
  };

  return (
    <article className="discussion-card">
      <div className="discussion-card-header">
        <div>
          <span className="category-badge">{discussion.category}</span>
          <h3>{discussion.title}</h3>
        </div>
        <div className="card-meta-stack">
          {isJoined ? <span className="joined-badge">Joined</span> : null}
          <div className="meta-text">{formatDate(discussion.createdAt)}</div>
        </div>
      </div>

      <p className="discussion-summary">{discussion.description}</p>

      <div className="tag-row">
        {(discussion.tags || []).map((tag) => (
          <span key={tag} className="tag-pill">
            #{tag}
          </span>
        ))}
      </div>

      <div className="discussion-footer">
        <div className="author-row">
          <span className="avatar-circle small">{discussion.author?.name?.charAt(0)?.toUpperCase() || 'A'}</span>
          <div>
            <div className="author-name">{discussion.author?.name || 'Anonymous'}</div>
            <div className="meta-text">{discussion.participants?.length || 0} members</div>
          </div>
        </div>

        <div className="discussion-stats">
          <span>{discussion.commentCount || 0} comments</span>
          <span>{discussion.messageCount || 0} messages</span>
        </div>
      </div>

      <div className="card-actions">
        <Link to={`/discussions/${discussion._id}`} className="btn-primary">
          Open Discussion
        </Link>
        {isCreator ? (
          <button type="button" className="btn-secondary" onClick={handleDelete}>
            Delete Discussion
          </button>
        ) : null}
      </div>
    </article>
  );
};

export default DiscussionCard;
