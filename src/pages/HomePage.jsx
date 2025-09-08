import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { collection, query, orderBy, limit, getDocs, startAfter, where } from 'firebase/firestore';
import { db } from '../config/firebase';
import { format } from 'date-fns';
import { useAuth } from '../contexts/AuthContext';

function HomePage() {
  const { currentUser } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [lastVisible, setLastVisible] = useState(null);
  
  const postsPerPage = 6;
  const categories = ['all', 'technology', 'lifestyle', 'travel', 'food', 'business', 'health'];

  const fetchPosts = async (page = 1, searchQuery = '') => {
    try {
      setLoading(true);
      let q = query(
        collection(db, 'posts'),
        orderBy('createdAt', 'desc'),
        limit(postsPerPage)
      );

      if (selectedCategory !== 'all') {
        q = query(
          collection(db, 'posts'),
          where('category', '==', selectedCategory),
          orderBy('createdAt', 'desc'),
          limit(postsPerPage)
        );
      }

      if (page > 1 && lastVisible) {
        q = query(q, startAfter(lastVisible));
      }

      const querySnapshot = await getDocs(q);
      const fetchedPosts = [];
      
      querySnapshot.forEach((doc) => {
        fetchedPosts.push({ id: doc.id, ...doc.data() });
      });

      const filteredPosts = searchQuery
        ? fetchedPosts.filter(post =>
            post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
            post.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
          )
        : fetchedPosts;

      setPosts(filteredPosts);
      setLastVisible(querySnapshot.docs[querySnapshot.docs.length - 1]);
      setTotalPages(Math.ceil(20 / postsPerPage));
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [selectedCategory]);

  const handleSearch = (event) => {
    const value = event.target.value;
    setSearchTerm(value);
    setCurrentPage(1);
    fetchPosts(1, value);
  };

  const handleCategoryChange = (event) => {
    setSelectedCategory(event.target.value);
    setCurrentPage(1);
    setSearchTerm('');
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    fetchPosts(page, searchTerm);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const truncateContent = (content, maxLength = 150) => {
    // Content is now plain text (no HTML to strip)
    return content.length > maxLength
      ? content.substring(0, maxLength) + '...'
      : content;
  };

  const displayPosts = posts.length > 0 ? posts : [];

  return (
    <div>
      {/* Hero Section */}
      <div className="hero-section gradient-primary text-white text-center py-5 mb-5 rounded">
        <div className="container">
          <h1 className="display-4 fw-bold mb-3">Welcome to BlogHub</h1>
          <p className="lead fs-5 mb-0" style={{ maxWidth: '600px', margin: '0 auto' }}>
            Discover amazing stories, insights, and ideas from our community of writers
          </p>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="row mb-4 g-3">
        <div className="col-md-8">
          <div className="input-group">
            <span className="input-group-text">
              <i className="bi bi-search"></i>
            </span>
            <input
              type="text"
              className="form-control"
              placeholder="Search articles..."
              value={searchTerm}
              onChange={handleSearch}
            />
          </div>
        </div>
        <div className="col-md-4">
          <select
            className="form-select"
            value={selectedCategory}
            onChange={handleCategoryChange}
          >
            {categories.map((category) => (
              <option key={category} value={category}>
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Posts Grid */}
      <div className="row g-4 mb-4">
        {loading
          ? Array.from(new Array(6)).map((_, index) => (
              <div key={index} className="col-lg-4 col-md-6">
                <div className="card h-100">
                  <div className="placeholder-glow">
                    <div className="placeholder" style={{ height: '200px' }}></div>
                  </div>
                  <div className="card-body">
                    <h5 className="placeholder-glow">
                      <span className="placeholder col-8"></span>
                    </h5>
                    <p className="placeholder-glow">
                      <span className="placeholder col-12"></span>
                      <span className="placeholder col-8"></span>
                      <span className="placeholder col-6"></span>
                    </p>
                    <div className="d-flex align-items-center">
                      <span className="placeholder placeholder rounded-circle me-2" style={{ width: '40px', height: '40px' }}></span>
                      <div className="placeholder-glow flex-grow-1">
                        <span className="placeholder col-6"></span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ))
          : displayPosts.map((post) => (
              <div key={post.id} className="col-lg-4 col-md-6">
                <Link to={`/post/${post.id}`} className="text-decoration-none">
                  <div className="card h-100 card-hover">
                    {post.imageUrl && (
                      <img
                        src={post.imageUrl}
                        className="card-img-top"
                        alt={post.title}
                        style={{ height: '200px', objectFit: 'cover' }}
                      />
                    )}
                    <div className="card-body d-flex flex-column">
                      <h5 className="card-title fw-bold text-dark">{post.title}</h5>
                      <p className="card-text text-muted flex-grow-1">
                        {truncateContent(post.content)}
                      </p>

                      {post.tags && (
                        <div className="mb-3">
                          {post.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="tag me-1">
                              {tag}
                            </span>
                          ))}
                        </div>
                      )}

                      <div className="d-flex align-items-center mt-auto">
                        {post.authorAvatar ? (
                          <img
                            src={post.authorAvatar}
                            alt={post.authorName}
                            className="avatar avatar-sm me-2"
                          />
                        ) : (
                          <div className="avatar avatar-sm me-2">
                            {post.authorName?.charAt(0) || <i className="bi bi-person"></i>}
                          </div>
                        )}
                        <div className="flex-grow-1">
                          <small className="d-block text-dark fw-medium">
                            {post.authorName}
                          </small>
                          <div className="d-flex align-items-center text-muted small">
                            <i className="bi bi-clock me-1"></i>
                            <span>
                              {post.createdAt?.toDate
                                ? format(post.createdAt.toDate(), 'MMM dd, yyyy')
                                : format(new Date(), 'MMM dd, yyyy')}
                            </span>
                            {post.readTime && (
                              <span className="ms-2">• {post.readTime} min read</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </Link>
              </div>
            ))}
      </div>

      {/* No posts message */}
      {!loading && displayPosts.length === 0 && (
        <div className="text-center py-5">
          <h5 className="text-muted">No posts found</h5>
          <p className="text-muted">
            Try adjusting your search criteria or check back later.
          </p>
        </div>
      )}

      {/* Pagination */}
      {displayPosts.length > 0 && totalPages > 1 && (
        <div className="d-flex justify-content-center mt-5">
          <nav aria-label="Page navigation">
            <ul className="pagination">
              <li className={`page-item ${currentPage === 1 ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => handlePageChange(currentPage - 1)}
                  disabled={currentPage === 1}
                >
                  Previous
                </button>
              </li>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                <li key={page} className={`page-item ${currentPage === page ? 'active' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => handlePageChange(page)}
                  >
                    {page}
                  </button>
                </li>
              ))}
              <li className={`page-item ${currentPage === totalPages ? 'disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => handlePageChange(currentPage + 1)}
                  disabled={currentPage === totalPages}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>
      )}

      {/* Floating Action Button for authenticated users */}
      {currentUser && (
        <Link to="/create" className="fab no-print">
          <i className="bi bi-pencil-square"></i>
        </Link>
      )}
    </div>
  );
}

export default HomePage;
