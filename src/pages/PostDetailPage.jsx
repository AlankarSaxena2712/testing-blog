import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, collection, addDoc, query, where, orderBy, onSnapshot, serverTimestamp, increment, deleteDoc } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { toast } from 'react-toastify';
import ReactMarkdown from 'react-markdown';

function PostDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [commentLoading, setCommentLoading] = useState(false);
  const [newComment, setNewComment] = useState('');
  const [liked, setLiked] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchPost = async () => {
      try {
        const postDoc = await getDoc(doc(db, 'posts', id));
        
        if (!postDoc.exists()) {
          setError('Post not found');
          return;
        }

        const postData = { id: postDoc.id, ...postDoc.data() };
        setPost(postData);

        // Increment view count
        try {
          await updateDoc(doc(db, 'posts', id), {
            views: increment(1)
          });
        } catch (viewError) {
          console.error('Error incrementing view count:', viewError);
        }

        // Check if user liked this post
        if (currentUser) {
          try {
            const likeDoc = await getDoc(doc(db, 'likes', `${id}_${currentUser.uid}`));
            setLiked(likeDoc.exists());
          } catch (likeError) {
            console.error('Error checking like status:', likeError);
          }
        }

      } catch (err) {
        console.error('Error fetching post:', err);
        setError('Failed to load post');
      } finally {
        setLoading(false);
      }
    };

    if (id) {
      fetchPost();
    }
  }, [id, currentUser]);

  useEffect(() => {
    if (!id) return;

    const commentsQuery = query(
      collection(db, 'comments'),
      where('postId', '==', id),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(commentsQuery, (snapshot) => {
      const commentsData = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setComments(commentsData);
    }, (error) => {
      console.error('Error listening to comments:', error);
    });

    return () => unsubscribe();
  }, [id]);

  const handleLike = async () => {
    if (!currentUser) {
      toast.error('Please sign in to like posts');
      return;
    }

    try {
      const likeRef = doc(db, 'likes', `${id}_${currentUser.uid}`);
      const postRef = doc(db, 'posts', id);

      if (liked) {
        // Unlike
        await deleteDoc(likeRef);
        await updateDoc(postRef, {
          likes: increment(-1)
        });
        setLiked(false);
        setPost(prev => ({ ...prev, likes: Math.max(0, (prev.likes || 0) - 1) }));
        toast.success('Removed like');
      } else {
        // Like
        await addDoc(collection(db, 'likes'), {
          postId: id,
          userId: currentUser.uid,
          createdAt: serverTimestamp()
        });
        await updateDoc(postRef, {
          likes: increment(1)
        });
        setLiked(true);
        setPost(prev => ({ ...prev, likes: (prev.likes || 0) + 1 }));
        toast.success('Post liked!');
      }
    } catch (err) {
      console.error('Error updating like:', err);
      toast.error('Failed to update like');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    
    if (!currentUser) {
      toast.error('Please sign in to comment');
      return;
    }

    if (!newComment.trim()) return;

    try {
      setCommentLoading(true);

      await addDoc(collection(db, 'comments'), {
        postId: id,
        userId: currentUser.uid,
        authorName: currentUser.displayName || 'Anonymous',
        authorAvatar: currentUser.photoURL,
        content: newComment.trim(),
        createdAt: serverTimestamp()
      });

      // Update comment count in post
      await updateDoc(doc(db, 'posts', id), {
        comments: increment(1)
      });

      setNewComment('');
      setPost(prev => ({ ...prev, comments: (prev.comments || 0) + 1 }));
      toast.success('Comment added!');
    } catch (err) {
      console.error('Error adding comment:', err);
      toast.error('Failed to add comment');
    } finally {
      setCommentLoading(false);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return format(date, 'MMM d, yyyy');
  };

  const formatTimeAgo = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.floor((now - date) / (1000 * 60 * 60));
    
    if (diffInHours < 1) return 'Just now';
    if (diffInHours < 24) return `${diffInHours}h ago`;
    if (diffInHours < 48) return 'Yesterday';
    return formatDate(timestamp);
  };

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="container text-center py-5">
        <div className="alert alert-danger">
          <h4>Error</h4>
          <p>{error}</p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Go Back Home
          </button>
        </div>
      </div>
    );
  }

  if (!post) {
    return (
      <div className="container text-center py-5">
        <h4>Post not found</h4>
        <button className="btn btn-primary" onClick={() => navigate('/')}>
          Go Back Home
        </button>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '800px' }}>
      {/* Post Header */}
      <article className="mb-5">
        <div className="mb-4">
          <nav aria-label="breadcrumb">
            <ol className="breadcrumb">
              <li className="breadcrumb-item">
                <button 
                  className="btn btn-link p-0 text-decoration-none"
                  onClick={() => navigate('/')}
                >
                  <i className="bi bi-house me-1"></i>
                  Home
                </button>
              </li>
              <li className="breadcrumb-item">
                <span className="badge bg-primary-subtle text-primary">
                  {post.category?.charAt(0).toUpperCase() + post.category?.slice(1)}
                </span>
              </li>
              <li className="breadcrumb-item active" aria-current="page">
                {post.title?.substring(0, 50)}{post.title?.length > 50 ? '...' : ''}
              </li>
            </ol>
          </nav>

          <h1 className="display-5 fw-bold mb-4">{post.title}</h1>

          <div className="d-flex align-items-center flex-wrap gap-3 mb-4">
            <div className="d-flex align-items-center">
              <div className="avatar-circle me-2">
                {post.authorAvatar ? (
                  <img 
                    src={post.authorAvatar} 
                    alt={post.authorName}
                    className="rounded-circle"
                    width="40"
                    height="40"
                  />
                ) : (
                  <i className="bi bi-person-circle" style={{ fontSize: '2.5rem' }}></i>
                )}
              </div>
              <div>
                <div className="fw-semibold">{post.authorName}</div>
                <small className="text-muted">{formatDate(post.createdAt)}</small>
              </div>
            </div>

            <div className="d-flex align-items-center gap-3 text-muted">
              <span>
                <i className="bi bi-clock me-1"></i>
                {post.readTime || 1} min read
              </span>
              <span>
                <i className="bi bi-eye me-1"></i>
                {post.views || 0} views
              </span>
            </div>
          </div>

          {/* Tags */}
          {post.tags && post.tags.length > 0 && (
            <div className="mb-4">
              {post.tags.map((tag) => (
                <span key={tag} className="badge bg-secondary me-1 mb-1">
                  #{tag}
                </span>
              ))}
            </div>
          )}

          {/* Featured Image */}
          {post.imageUrl && (
            <div className="mb-4">
              <img
                src={post.imageUrl}
                alt={post.title}
                className="img-fluid rounded shadow"
                style={{ width: '100%', height: '400px', objectFit: 'cover' }}
              />
            </div>
          )}
        </div>

        {/* Post Content */}
        <div className="post-content mb-5">
          <div 
            style={{ 
              lineHeight: '1.7',
              fontSize: '1.1rem'
            }}
          >
            <ReactMarkdown
              components={{
                h1: ({children}) => <h1 className="h2 mb-3 fw-bold text-primary">{children}</h1>,
                h2: ({children}) => <h2 className="h3 mb-3 fw-bold">{children}</h2>,
                h3: ({children}) => <h3 className="h4 mb-2 fw-semibold">{children}</h3>,
                p: ({children}) => <p className="mb-3">{children}</p>,
                blockquote: ({children}) => <blockquote className="border-start border-3 border-primary ps-3 mb-3 fst-italic text-muted">{children}</blockquote>,
                ul: ({children}) => <ul className="mb-3">{children}</ul>,
                ol: ({children}) => <ol className="mb-3">{children}</ol>,
                li: ({children}) => <li className="mb-1">{children}</li>,
                strong: ({children}) => <strong className="fw-bold">{children}</strong>,
                em: ({children}) => <em className="fst-italic">{children}</em>,
                code: ({children}) => <code className="bg-light px-2 py-1 rounded text-danger">{children}</code>,
                pre: ({children}) => <pre className="bg-light p-3 rounded mb-3 overflow-auto">{children}</pre>,
              }}
            >
              {post.content}
            </ReactMarkdown>
          </div>
        </div>

        {/* Post Actions */}
        <div className="d-flex justify-content-between align-items-center py-3 border-top border-bottom mb-4">
          <div className="d-flex align-items-center gap-3">
            <button
              className={`btn ${liked ? 'btn-danger' : 'btn-outline-danger'} d-flex align-items-center`}
              onClick={handleLike}
              disabled={!currentUser}
            >
              <i className={`bi ${liked ? 'bi-heart-fill' : 'bi-heart'} me-1`}></i>
              {post.likes || 0}
            </button>

            <span className="text-muted">
              <i className="bi bi-chat me-1"></i>
              {comments.length} comment{comments.length !== 1 ? 's' : ''}
            </span>
          </div>

          <div className="d-flex gap-2">
            <button className="btn btn-outline-secondary btn-sm">
              <i className="bi bi-share me-1"></i>
              Share
            </button>
          </div>
        </div>
      </article>

      {/* Comments Section */}
      <section>
        <h4 className="mb-4">
          Comments ({comments.length})
        </h4>

        {/* Add Comment Form */}
        {currentUser ? (
          <form onSubmit={handleCommentSubmit} className="mb-4">
            <div className="d-flex gap-3">
              <div className="avatar-circle flex-shrink-0">
                {currentUser.photoURL ? (
                  <img 
                    src={currentUser.photoURL} 
                    alt={currentUser.displayName}
                    className="rounded-circle"
                    width="40"
                    height="40"
                  />
                ) : (
                  <i className="bi bi-person-circle" style={{ fontSize: '2.5rem' }}></i>
                )}
              </div>
              <div className="flex-grow-1">
                <textarea
                  className="form-control"
                  rows="3"
                  placeholder="Write a comment..."
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  disabled={commentLoading}
                  required
                />
                <div className="d-flex justify-content-end mt-2">
                  <button
                    type="submit"
                    className="btn btn-primary"
                    disabled={commentLoading || !newComment.trim()}
                  >
                    {commentLoading ? (
                      <>
                        <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                        Posting...
                      </>
                    ) : (
                      <>
                        <i className="bi bi-send me-1"></i>
                        Post Comment
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </form>
        ) : (
          <div className="alert alert-info mb-4">
            <i className="bi bi-info-circle me-2"></i>
            Please <button className="btn btn-link p-0" onClick={() => navigate('/login')}>sign in</button> to leave a comment.
          </div>
        )}

        {/* Comments List */}
        <div className="comments-list">
          {comments.length === 0 ? (
            <div className="text-center py-5 text-muted">
              <i className="bi bi-chat-text" style={{ fontSize: '3rem' }}></i>
              <p className="mt-3">No comments yet. Be the first to comment!</p>
            </div>
          ) : (
            comments.map((comment) => (
              <div key={comment.id} className="d-flex gap-3 mb-4 p-3 bg-light rounded">
                <div className="avatar-circle flex-shrink-0">
                  {comment.authorAvatar ? (
                    <img 
                      src={comment.authorAvatar} 
                      alt={comment.authorName}
                      className="rounded-circle"
                      width="40"
                      height="40"
                    />
                  ) : (
                    <i className="bi bi-person-circle" style={{ fontSize: '2.5rem' }}></i>
                  )}
                </div>
                <div className="flex-grow-1">
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <h6 className="mb-0 fw-semibold">{comment.authorName}</h6>
                    <small className="text-muted">
                      {formatTimeAgo(comment.createdAt)}
                    </small>
                  </div>
                  <p className="mb-0">{comment.content}</p>
                </div>
              </div>
            ))
          )}
        </div>
      </section>
    </div>
  );
}

export default PostDetailPage;
