import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { query, where, orderBy, getDocs, collection } from 'firebase/firestore';
import { db } from '../config/firebase';
import { useAuth } from '../contexts/AuthContext';
import { format } from 'date-fns';
import { toast } from 'react-toastify';

function ProfilePage() {
  const navigate = useNavigate();
  const { currentUser } = useAuth();

  const [userPosts, setUserPosts] = useState([]);
  const [likedPosts, setLikedPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('posts');
  const [stats, setStats] = useState({
    totalPosts: 0,
    totalViews: 0,
    totalLikes: 0
  });

  useEffect(() => {
    if (!currentUser) {
      navigate('/login');
      return;
    }

    const fetchUserData = async () => {
      try {
        setLoading(true);
        await Promise.all([
          fetchUserPosts(),
          fetchLikedPosts()
        ]);
      } catch (error) {
        console.error('Error fetching user data:', error);
        toast.error('Failed to load profile data');
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, [currentUser, navigate]);

  const fetchUserPosts = async () => {
    if (!currentUser) return;

    try {
      const postsQuery = query(
        collection(db, 'posts'),
        where('authorId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      
      const postsSnapshot = await getDocs(postsQuery);
      const postsData = postsSnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));

      setUserPosts(postsData);

      // Calculate stats
      const totalViews = postsData.reduce((sum, post) => sum + (post.views || 0), 0);
      const totalLikes = postsData.reduce((sum, post) => sum + (post.likes || 0), 0);
      
      setStats({
        totalPosts: postsData.length,
        totalViews,
        totalLikes
      });

    } catch (error) {
      console.error('Error fetching user posts:', error);
      toast.error('Failed to load your posts');
    }
  };

  const fetchLikedPosts = async () => {
    if (!currentUser) return;

    try {
      // Fetch posts that the user has liked
      const likesQuery = query(
        collection(db, 'likes'),
        where('userId', '==', currentUser.uid),
        orderBy('createdAt', 'desc')
      );
      
      const likesSnapshot = await getDocs(likesQuery);
      const likedPostIds = likesSnapshot.docs.map(doc => doc.data().postId);
      
      if (likedPostIds.length > 0) {
        // Note: This is a simplified approach. In production, you might want to batch these queries
        const likedPostsData = [];
        for (const postId of likedPostIds.slice(0, 10)) { // Limit to 10 for performance
          try {
            const postQuery = query(collection(db, 'posts'), where('__name__', '==', postId));
            const postSnapshot = await getDocs(postQuery);
            if (!postSnapshot.empty) {
              postSnapshot.docs.forEach(doc => {
                likedPostsData.push({ id: doc.id, ...doc.data() });
              });
            }
          } catch (error) {
            console.error('Error fetching liked post:', error);
          }
        }
        setLikedPosts(likedPostsData);
      }
    } catch (error) {
      console.error('Error fetching liked posts:', error);
    }
  };

  const formatDate = (timestamp) => {
    if (!timestamp) return '';
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return format(date, 'MMM d, yyyy');
  };

  const formatJoinDate = () => {
    if (!currentUser?.metadata?.creationTime) return 'Recently';
    return format(new Date(currentUser.metadata.creationTime), 'MMMM yyyy');
  };

  if (!currentUser) {
    return (
      <div className="container text-center py-5">
        <div className="alert alert-warning">
          <h4>Please sign in to view your profile</h4>
          <button className="btn btn-primary mt-3" onClick={() => navigate('/login')}>
            Sign In
          </button>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="d-flex justify-content-center align-items-center" style={{ minHeight: '400px' }}>
        <div className="spinner-border text-primary" role="status">
          <span className="visually-hidden">Loading...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="container" style={{ maxWidth: '900px' }}>
      {/* Profile Header */}
      <div className="card mb-4 shadow-sm">
        <div className="card-body p-4">
          <div className="row align-items-center">
            <div className="col-md-3 text-center mb-3 mb-md-0">
              <div className="position-relative d-inline-block">
                {currentUser.photoURL ? (
                  <img 
                    src={currentUser.photoURL} 
                    alt={currentUser.displayName || 'User'}
                    className="rounded-circle shadow"
                    width="120"
                    height="120"
                    style={{ objectFit: 'cover' }}
                  />
                ) : (
                  <div 
                    className="rounded-circle bg-primary d-flex align-items-center justify-content-center shadow"
                    style={{ width: '120px', height: '120px' }}
                  >
                    <i className="bi bi-person-fill text-white" style={{ fontSize: '3rem' }}></i>
                  </div>
                )}
              </div>
            </div>
            
            <div className="col-md-9">
              <div className="row">
                <div className="col-md-8">
                  <h2 className="mb-2 fw-bold">{currentUser.displayName || 'Anonymous User'}</h2>
                  <p className="text-muted mb-2">
                    <i className="bi bi-envelope me-2"></i>
                    {currentUser.email}
                  </p>
                  <p className="text-muted mb-3">
                    <i className="bi bi-calendar-event me-2"></i>
                    Joined {formatJoinDate()}
                  </p>
                </div>
                
                <div className="col-md-4">
                  <div className="d-grid gap-2">
                    <button className="btn btn-outline-primary">
                      <i className="bi bi-pencil me-2"></i>
                      Edit Profile
                    </button>
                    <button 
                      className="btn btn-gradient"
                      onClick={() => navigate('/create')}
                    >
                      <i className="bi bi-plus-circle me-2"></i>
                      New Post
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Stats Row */}
          <div className="row mt-4 pt-3 border-top">
            <div className="col-md-4 text-center">
              <div className="d-flex flex-column">
                <span className="h4 text-primary mb-0">{stats.totalPosts}</span>
                <small className="text-muted">Posts</small>
              </div>
            </div>
            <div className="col-md-4 text-center">
              <div className="d-flex flex-column">
                <span className="h4 text-success mb-0">{stats.totalViews}</span>
                <small className="text-muted">Total Views</small>
              </div>
            </div>
            <div className="col-md-4 text-center">
              <div className="d-flex flex-column">
                <span className="h4 text-danger mb-0">{stats.totalLikes}</span>
                <small className="text-muted">Total Likes</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="card">
        <div className="card-header bg-white">
          <ul className="nav nav-tabs card-header-tabs">
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'posts' ? 'active' : ''}`}
                onClick={() => setActiveTab('posts')}
              >
                <i className="bi bi-journal-text me-2"></i>
                My Posts ({userPosts.length})
              </button>
            </li>
            <li className="nav-item">
              <button 
                className={`nav-link ${activeTab === 'liked' ? 'active' : ''}`}
                onClick={() => setActiveTab('liked')}
              >
                <i className="bi bi-heart me-2"></i>
                Liked Posts ({likedPosts.length})
              </button>
            </li>
          </ul>
        </div>

        <div className="card-body">
          {/* Posts Tab */}
          {activeTab === 'posts' && (
            <div className="tab-pane fade show active">
                              {userPosts.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-journal-x text-muted" style={{ fontSize: '4rem' }}></i>
                  <h5 className="mt-3 mb-2 text-muted">No posts yet</h5>
                  <p className="text-muted mb-4">Start sharing your thoughts with the community!</p>
                  <button 
                    className="btn btn-primary"
                    onClick={() => navigate('/create')}
                  >
                    <i className="bi bi-plus-circle me-2"></i>
                    Create Your First Post
                  </button>
                </div>
              ) : (
                <div className="row">
                  {userPosts.map((post) => (
                    <div key={post.id} className="col-md-6 mb-4">
                      <div className="card h-100 post-card">
                        {post.imageUrl && (
                          <img 
                            src={post.imageUrl} 
                            alt={post.title}
                            className="card-img-top"
                            style={{ height: '200px', objectFit: 'cover' }}
                          />
                        )}
                        
                        <div className="card-body d-flex flex-column">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <span className="badge bg-primary-subtle text-primary">
                              {post.category?.charAt(0).toUpperCase() + post.category?.slice(1)}
                            </span>
                            <small className="text-muted">{formatDate(post.createdAt)}</small>
                          </div>
                          
                          <h5 className="card-title">
                            <button
                              className="btn btn-link p-0 text-start text-decoration-none fw-bold"
                              onClick={() => navigate(`/post/${post.id}`)}
                              style={{ color: 'inherit' }}
                            >
                              {post.title}
                            </button>
                          </h5>
                          
                          <p className="card-text text-muted flex-grow-1">
                            {post.content ? 
                              post.content.replace(/<[^>]*>/g, '').substring(0, 120) + '...' 
                              : 'No content available'
                            }
                          </p>
                          
                          <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">
                            <div className="d-flex align-items-center gap-3 text-muted">
                              <small>
                                <i className="bi bi-eye me-1"></i>
                                {post.views || 0}
                              </small>
                              <small>
                                <i className="bi bi-heart me-1"></i>
                                {post.likes || 0}
                              </small>
                              <small>
                                <i className="bi bi-chat me-1"></i>
                                {post.comments || 0}
                              </small>
                            </div>
                            
                            <div className="d-flex gap-1">
                              <button 
                                className="btn btn-outline-primary btn-sm"
                                onClick={() => navigate(`/post/${post.id}`)}
                              >
                                <i className="bi bi-eye"></i>
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Liked Posts Tab */}
          {activeTab === 'liked' && (
            <div className="tab-pane fade show active">
              {likedPosts.length === 0 ? (
                <div className="text-center py-5">
                  <i className="bi bi-heart text-muted" style={{ fontSize: '4rem' }}></i>
                  <h5 className="mt-3 mb-2 text-muted">No liked posts yet</h5>
                  <p className="text-muted mb-4">Posts you like will appear here!</p>
                  <button 
                    className="btn btn-outline-primary"
                    onClick={() => navigate('/')}
                  >
                    <i className="bi bi-house me-2"></i>
                    Explore Posts
                  </button>
                </div>
              ) : (
                <div className="row">
                  {likedPosts.map((post) => (
                    <div key={post.id} className="col-md-6 mb-4">
                      <div className="card h-100 post-card">
                        {post.imageUrl && (
                          <img 
                            src={post.imageUrl} 
                            alt={post.title}
                            className="card-img-top"
                            style={{ height: '200px', objectFit: 'cover' }}
                          />
                        )}
                        
                        <div className="card-body d-flex flex-column">
                          <div className="d-flex justify-content-between align-items-start mb-2">
                            <span className="badge bg-primary-subtle text-primary">
                              {post.category?.charAt(0).toUpperCase() + post.category?.slice(1)}
                            </span>
                            <small className="text-muted">{formatDate(post.createdAt)}</small>
                          </div>
                          
                          <h5 className="card-title">
                            <button
                              className="btn btn-link p-0 text-start text-decoration-none fw-bold"
                              onClick={() => navigate(`/post/${post.id}`)}
                              style={{ color: 'inherit' }}
                            >
                              {post.title}
                            </button>
                          </h5>
                          
                          <p className="card-text text-muted flex-grow-1">
                            {post.content ? 
                              post.content.replace(/<[^>]*>/g, '').substring(0, 120) + '...' 
                              : 'No content available'
                            }
                          </p>
                          
                          <div className="d-flex justify-content-between align-items-center mt-auto pt-3 border-top">
                            <div className="d-flex align-items-center gap-3 text-muted">
                              <small>
                                <i className="bi bi-eye me-1"></i>
                                {post.views || 0}
                              </small>
                              <small>
                                <i className="bi bi-heart me-1"></i>
                                {post.likes || 0}
                              </small>
                              <small>
                                <i className="bi bi-chat me-1"></i>
                                {post.comments || 0}
                              </small>
                            </div>
                            
                            <button 
                              className="btn btn-outline-primary btn-sm"
                              onClick={() => navigate(`/post/${post.id}`)}
                            >
                              <i className="bi bi-eye me-1"></i>
                              View
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default ProfilePage;
