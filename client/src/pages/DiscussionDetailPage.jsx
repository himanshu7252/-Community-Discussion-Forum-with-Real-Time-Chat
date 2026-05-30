import { useEffect, useRef, useState } from 'react';
import { useParams } from 'react-router-dom';
import { createComment, getComments, getDiscussion, getMessages, joinDiscussion } from '../services/api';
import demoDiscussions from '../data/demoDiscussions';
import { useAuth } from '../context/AuthContext';
import { connectSocket } from '../sockets/socket';

const formatDate = (value) =>
  new Date(value).toLocaleString('en-IN', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

const DiscussionDetailPage = () => {
  const { id } = useParams();
  const { token, user } = useAuth();
  const [discussion, setDiscussion] = useState(null);
  const [comments, setComments] = useState([]);
  const [messages, setMessages] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [messageText, setMessageText] = useState('');
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [typingUser, setTypingUser] = useState('');
  const [loading, setLoading] = useState(true);
  const typingTimer = useRef(null);

  useEffect(() => {
    let active = true;

    const loadData = async () => {
      try {
        // If unauthenticated and this is a demo discussion, use demo data
        if (!token) {
          const demo = demoDiscussions.find((d) => d._id === id);
          if (demo) {
            setDiscussion(demo);
            setComments([]);
            setMessages([]);
            return;
          }
        }

        const [discussionResponse, commentsResponse, messagesResponse] = await Promise.all([
          getDiscussion(id, token),
          getComments(id, token),
          getMessages(id, token),
        ]);

        if (!active) {
          return;
        }

        setDiscussion(discussionResponse.discussion);
        setComments(commentsResponse.comments || []);
        setMessages(messagesResponse.messages || []);
        await joinDiscussion(id, token);
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadData();

    const socket = connectSocket();
    socket.emit('join_discussion', {
      discussionId: id,
      userId: user?._id,
      userName: user?.name,
    });

    const handleMessage = (incomingMessage) => {
      if (String(incomingMessage.discussion) === id) {
        setMessages((previous) => [...previous, incomingMessage]);
      }
    };

    const handleTyping = ({ userName, typing }) => {
      setTypingUser(typing ? userName : '');
    };

    const handleOnlineUsers = ({ users }) => {
      setOnlineUsers(users || []);
    };

    socket.on('message:received', handleMessage);
    socket.on('typing', handleTyping);
    socket.on('discussion:online_users', handleOnlineUsers);

    return () => {
      active = false;
      socket.off('message:received', handleMessage);
      socket.off('typing', handleTyping);
      socket.off('discussion:online_users', handleOnlineUsers);
    };
  }, [id, token, user]);

  const handleCommentSubmit = async (event) => {
    event.preventDefault();
    if (!commentText.trim()) {
      return;
    }

    const response = await createComment(id, { content: commentText }, token);
    setComments((previous) => [...previous, response.comment]);
    setCommentText('');
  };

  const handleMessageChange = (event) => {
    const value = event.target.value;
    setMessageText(value);

    const socket = connectSocket();
    socket.emit('typing', { discussionId: id, userName: user?.name, typing: true });

    if (typingTimer.current) {
      clearTimeout(typingTimer.current);
    }

    typingTimer.current = setTimeout(() => {
      socket.emit('typing', { discussionId: id, userName: user?.name, typing: false });
    }, 900);
  };

  const handleMessageSubmit = (event) => {
    event.preventDefault();
    if (!messageText.trim()) {
      return;
    }

    const socket = connectSocket();
    socket.emit('send_message', {
      discussionId: id,
      senderId: user?._id,
      senderName: user?.name,
      content: messageText,
    });
    setMessageText('');
  };

  if (loading) {
    return <div className="empty-state">Loading discussion thread...</div>;
  }

  if (!discussion) {
    return <div className="empty-state">Discussion not found.</div>;
  }

  return (
    <div className="detail-grid">
      <section className="detail-main panel-card">
        <div className="detail-header">
          <div>
            <span className="category-badge">{discussion.category}</span>
            <h1>{discussion.title}</h1>
            <p>{discussion.description}</p>
          </div>
          <div className="detail-meta">
            <div>Author: {discussion.author?.name}</div>
            <div>Created: {formatDate(discussion.createdAt)}</div>
          </div>
        </div>

        <div className="live-strip">
          <span>{onlineUsers.length} online user(s)</span>
          {typingUser ? <span>{typingUser} is typing...</span> : <span>Chat is live</span>}
        </div>

        <div className="tag-row">
          {(discussion.tags || []).map((tag) => (
            <span key={tag} className="tag-pill">
              #{tag}
            </span>
          ))}
        </div>

        <section className="sub-panel">
          <div className="panel-heading compact-heading">
            <h2>Comments</h2>
            <p>Threaded context for the discussion.</p>
          </div>

          <div className="message-list comments-list">
            {comments.length === 0 ? (
              <div className="empty-state compact">No comments yet. Start the thread.</div>
            ) : (
              comments.map((comment) => (
                <article key={comment._id} className="message-card comment-card">
                  <div className="message-topline">
                    <strong>{comment.author?.name}</strong>
                    <span>{formatDate(comment.createdAt)}</span>
                  </div>
                  <p>{comment.content}</p>
                </article>
              ))
            )}
          </div>

          <form className="inline-form" onSubmit={handleCommentSubmit}>
            <textarea
              rows="3"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(event) => setCommentText(event.target.value)}
            />
            <button type="submit" className="btn-primary">
              Post comment
            </button>
          </form>
        </section>
      </section>

      <aside className="detail-side panel-card">
        <div className="panel-heading compact-heading">
          <h2>Real-time chat</h2>
          <p>Socket.IO updates stream instantly.</p>
        </div>

        <div className="message-list chat-list">
          {messages.map((message) => (
            <article key={message._id} className="message-card">
              <div className="message-topline">
                <strong>{message.sender?.name}</strong>
                <span>{formatDate(message.createdAt)}</span>
              </div>
              <p>{message.content}</p>
            </article>
          ))}
        </div>

        <form className="stack-form chat-form" onSubmit={handleMessageSubmit}>
          <textarea
            rows="4"
            placeholder="Type a live message..."
            value={messageText}
            onChange={handleMessageChange}
          />
          <button type="submit" className="btn-primary">
            Send message
          </button>
        </form>
      </aside>
    </div>
  );
};

export default DiscussionDetailPage;
