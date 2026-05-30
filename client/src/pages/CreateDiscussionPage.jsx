import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { createDiscussion } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CreateDiscussionPage = () => {
  const navigate = useNavigate();
  const { token } = useAuth();
  
  useEffect(() => {
    if (!token) {
      navigate('/login');
    }
  }, [token, navigate]);
  const [formData, setFormData] = useState({ title: '', description: '', category: '', tags: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    setFormData({ ...formData, [event.target.name]: event.target.value });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError('');

    try {
      const response = await createDiscussion(formData, token);
      navigate(`/discussions/${response.discussion._id}`);
    } catch (discussionError) {
      setError(discussionError.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="panel-card form-card">
      <div className="panel-heading">
        <div>
          <h2>Create a new discussion</h2>
          <p>Publish a topic and let the community join immediately.</p>
        </div>
      </div>

      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Title
          <input type="text" name="title" value={formData.title} onChange={handleChange} required />
        </label>
        <label>
          Description
          <textarea name="description" value={formData.description} onChange={handleChange} rows="6" required />
        </label>
        <label>
          Category
          <input type="text" name="category" value={formData.category} onChange={handleChange} placeholder="General, Career, Backend" />
        </label>
        <label>
          Tags
          <input type="text" name="tags" value={formData.tags} onChange={handleChange} placeholder="mern, socket.io, react" />
        </label>
        {error ? <div className="form-error">{error}</div> : null}
        <button type="submit" className="btn-primary" disabled={loading}>
          {loading ? 'Publishing...' : 'Publish discussion'}
        </button>
      </form>
    </div>
  );
};

export default CreateDiscussionPage;
