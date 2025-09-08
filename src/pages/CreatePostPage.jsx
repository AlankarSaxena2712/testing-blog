import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';

function CreatePostPage() {
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: '',
    tags: [],
    readTime: ''
  });
  const [image, setImage] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [newTag, setNewTag] = useState('');

  const { currentUser } = useAuth();
  const navigate = useNavigate();
  const fileInputRef = useRef();

  const categories = [
    'technology',
    'lifestyle',
    'travel',
    'food',
    'business',
    'health',
    'education',
    'entertainment',
    'sports',
    'other'
  ];

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleContentChange = (e) => {
    const content = e.target.value;
    setFormData({
      ...formData,
      content
    });

    // Estimate read time (average reading speed: 200 words per minute)
    const wordCount = content.split(' ').filter(word => word.trim().length > 0).length;
    const estimatedReadTime = Math.max(1, Math.ceil(wordCount / 200));
    setFormData(prev => ({
      ...prev,
      readTime: estimatedReadTime
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) { // 5MB limit
        setError('Image size must be less than 5MB');
        return;
      }

      setImage(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const removeImage = () => {
    setImage(null);
    setImagePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleTagAdd = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim().toLowerCase())) {
      setFormData({
        ...formData,
        tags: [...formData.tags, newTag.trim().toLowerCase()]
      });
      setNewTag('');
    }
  };

  const handleTagDelete = (tagToDelete) => {
    setFormData({
      ...formData,
      tags: formData.tags.filter(tag => tag !== tagToDelete)
    });
  };

  const handleTagKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      handleTagAdd();
    }
  };

  const validateForm = () => {
    if (!formData.title.trim()) {
      setError('Title is required');
      return false;
    }

    if (!formData.content.trim()) {
      setError('Content is required');
      return false;
    }

    if (!formData.category) {
      setError('Category is required');
      return false;
    }

    if (formData.title.length > 100) {
      setError('Title must be less than 100 characters');
      return false;
    }

    return true;
  };

  const uploadImage = async () => {
    if (!image) return null;

    const imageRef = ref(storage, `post-images/${Date.now()}-${image.name}`);
    const snapshot = await uploadBytes(imageRef, image);
    return await getDownloadURL(snapshot.ref);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setError('');
      setLoading(true);

      let imageUrl = null;
      if (image) {
        imageUrl = await uploadImage();
      }

      const postData = {
        title: formData.title.trim(),
        content: formData.content,
        category: formData.category,
        tags: formData.tags,
        imageUrl,
        authorId: currentUser.uid,
        authorName: currentUser.displayName || 'Anonymous',
        authorEmail: currentUser.email,
        authorAvatar: currentUser.photoURL || null,
        readTime: formData.readTime || 1,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        likes: 0,
        views: 0,
        comments: 0
      };

      const docRef = await addDoc(collection(db, 'posts'), postData);
      
      toast.success('Post published successfully!');
      navigate(`/post/${docRef.id}`);
    } catch (err) {
      console.error('Error creating post:', err);
      setError('Failed to publish post. Please try again.');
      toast.error('Failed to publish post');
    } finally {
      setLoading(false);
    }
  };

  if (!currentUser) {
    return (
      <div className="text-center py-5">
        <h3 className="mb-4">Please sign in to create a post</h3>
        <button
          className="btn btn-primary"
          onClick={() => navigate('/login')}
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      <div className="mb-4">
        <h2 className="fw-bold">Create New Post</h2>
        <p className="text-muted">Share your thoughts and ideas with the community</p>
      </div>

      {error && (
        <div className="alert alert-danger mb-4" role="alert">
          <i className="bi bi-exclamation-triangle me-2"></i>
          {error}
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body p-4">
          <form onSubmit={handleSubmit}>
            {/* Title */}
            <div className="mb-4">
              <label htmlFor="title" className="form-label fw-semibold">Post Title *</label>
              <input
                type="text"
                className="form-control form-control-lg"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                disabled={loading}
                placeholder="Write an engaging title..."
                required
              />
            </div>

            <div className="row mb-4">
              {/* Category */}
              <div className="col-md-6 mb-3 mb-md-0">
                <label htmlFor="category" className="form-label fw-semibold">Category *</label>
                <select
                  className="form-select"
                  id="category"
                  name="category"
                  value={formData.category}
                  onChange={handleInputChange}
                  disabled={loading}
                  required
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category.charAt(0).toUpperCase() + category.slice(1)}
                    </option>
                  ))}
                </select>
              </div>

              {/* Tags */}
              <div className="col-md-6">
                <label className="form-label fw-semibold">Tags</label>
                <div className="input-group mb-2">
                  <input
                    type="text"
                    className="form-control"
                    value={newTag}
                    onChange={(e) => setNewTag(e.target.value)}
                    onKeyPress={handleTagKeyPress}
                    disabled={loading}
                    placeholder="Add a tag and press Enter"
                  />
                  <button
                    type="button"
                    className="btn btn-outline-primary"
                    onClick={handleTagAdd}
                    disabled={!newTag.trim() || loading}
                  >
                    Add
                  </button>
                </div>
                {formData.tags.length > 0 && (
                  <div>
                    {formData.tags.map((tag) => (
                      <span key={tag} className="badge bg-primary me-1 mb-1">
                        {tag}
                        <button
                          type="button"
                          className="btn-close btn-close-white ms-1"
                          style={{ fontSize: '0.6em' }}
                          onClick={() => handleTagDelete(tag)}
                          aria-label="Remove tag"
                        ></button>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Image Upload */}
            <div className="mb-4">
              <label className="form-label fw-semibold">Featured Image (Optional)</label>
              <div className="d-flex align-items-center gap-3 mb-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  className="form-control"
                  accept="image/*"
                  onChange={handleImageChange}
                  disabled={loading}
                  style={{ maxWidth: '300px' }}
                />
                {imagePreview && (
                  <button
                    type="button"
                    className="btn btn-outline-danger"
                    onClick={removeImage}
                    disabled={loading}
                  >
                    <i className="bi bi-trash"></i>
                  </button>
                )}
              </div>
              
              {imagePreview && (
                <div className="mb-3">
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="img-thumbnail"
                    style={{ maxWidth: '300px', height: '200px', objectFit: 'cover' }}
                  />
                </div>
              )}
            </div>

            {/* Content Editor */}
            <div className="mb-4">
              <label className="form-label fw-semibold">Content *</label>
              <textarea
                className="form-control"
                rows="12"
                value={formData.content}
                onChange={handleContentChange}
                placeholder="Write your post content here..."
                disabled={loading}
                required
                style={{ minHeight: '300px', resize: 'vertical' }}
              />
              <div className="form-text">
                <small className="text-muted">
                  <i className="bi bi-info-circle me-1"></i>
                  Tip: You can use Markdown syntax for formatting (e.g., **bold**, *italic*, # Heading)
                </small>
              </div>
            </div>

            {/* Read Time Display */}
            {formData.readTime && (
              <div className="mb-4">
                <small className="text-muted">
                  <i className="bi bi-clock me-1"></i>
                  Estimated read time: {formData.readTime} minute{formData.readTime !== 1 ? 's' : ''}
                </small>
              </div>
            )}

            {/* Submit Buttons */}
            <div className="d-flex justify-content-end gap-2">
              <button
                type="button"
                className="btn btn-outline-secondary"
                onClick={() => navigate('/')}
                disabled={loading}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-gradient px-4"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Publishing...
                  </>
                ) : (
                  <>
                    <i className="bi bi-send me-2"></i>
                    Publish Post
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreatePostPage;
