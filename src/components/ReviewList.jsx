import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { mockWorlds } from '../data/mockData'
import './ReviewList.css'

function ReviewList() {
  const [filter, setFilter] = useState('pending')
  const [searchType, setSearchType] = useState('cid')
  const [searchQuery, setSearchQuery] = useState('')
  const [lightboxImage, setLightboxImage] = useState(null)
  const navigate = useNavigate()

  const filtered = mockWorlds.filter((world) => {
    // Status filter
    if (filter === 'pending' && world.status !== 'pending') return false
    if (filter === 'reviewed' && !['approved', 'rejected', 'revision'].includes(world.status)) return false

    // Search filter
    if (searchQuery.trim()) {
      const query = searchQuery.trim().toLowerCase()
      if (searchType === 'cid') {
        return world.cid.toLowerCase().includes(query)
      } else {
        return world.creator.uid.toLowerCase().includes(query)
      }
    }

    return true
  })

  const getStatusBadge = (status) => {
    const map = {
      pending: { label: 'Pending', className: 'badge-pending' },
      approved: { label: 'Approved', className: 'badge-approved' },
      rejected: { label: 'Rejected', className: 'badge-rejected' },
      revision: { label: 'Needs Revision', className: 'badge-revision' },
    }
    const info = map[status] || map.pending
    return <span className={`badge ${info.className}`}>{info.label}</span>
  }

  const getRiskBadge = (level) => {
    const map = {
      low: { label: 'Low Risk', className: 'risk-low' },
      medium: { label: 'Medium Risk', className: 'risk-medium' },
      high: { label: 'High Risk', className: 'risk-high' },
    }
    const info = map[level] || map.low
    return <span className={`risk-badge ${info.className}`}>{info.label}</span>
  }

  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  return (
    <div className="review-list">
      <div className="list-header">
        <h2>Review Queue</h2>
        <div className="filter-tabs">
          {[
            { key: 'pending', label: 'Pending' },
            { key: 'reviewed', label: 'Reviewed' },
            { key: 'all', label: 'All' },
          ].map((tab) => (
            <button
              key={tab.key}
              className={`tab ${filter === tab.key ? 'active' : ''}`}
              onClick={() => setFilter(tab.key)}
            >
              {tab.label}
              {tab.key === 'pending' && (
                <span className="count">
                  {mockWorlds.filter((s) => s.status === 'pending').length}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      <div className="search-bar">
        <select
          className="search-type"
          value={searchType}
          onChange={(e) => setSearchType(e.target.value)}
        >
          <option value="cid">CID</option>
          <option value="uid">Creator UID</option>
        </select>
        <input
          className="search-input"
          type="text"
          placeholder={searchType === 'cid' ? 'Search by CID...' : 'Search by Creator UID...'}
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
        />
        {searchQuery && (
          <button className="search-clear" onClick={() => setSearchQuery('')}>
            &times;
          </button>
        )}
      </div>

      <div className="card-list">
        {filtered.map((world) => (
          <div key={world.id} className="world-card">
            <div
              className="card-cover"
              onClick={(e) => {
                e.stopPropagation()
                setLightboxImage(world.coverImage)
              }}
            >
              <img src={world.coverImage} alt={world.title} />
              <div className="cover-zoom-hint">Click to enlarge</div>
            </div>
            <div className="card-content" onClick={() => navigate(`/review/${world.id}`)}>
              <div className="card-top-row">
                <div className="card-title-area">
                  <h3 className="card-title">{world.title}</h3>
                  <span className="card-cid">{world.cid}</span>
                </div>
                <div className="card-badges">
                  <span className={`badge-rating badge-${world.contentRating}`}>
                    {world.contentRating.toUpperCase()}
                  </span>
                  {getStatusBadge(world.status)}
                </div>
              </div>
              <p className="card-desc">{world.projectInfo.description}</p>
              <div className="card-tags">
                {world.projectInfo.tags.map((tag) => (
                  <span key={tag} className="tag">{tag}</span>
                ))}
              </div>
              <div className="card-meta">
                <div className="meta-row">
                  <span className="meta-label">Creator</span>
                  <span className="meta-value">{world.creator.name} <span className="uid">({world.creator.uid})</span></span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">AI Risk</span>
                  <span className="meta-value risk-area">
                    {getRiskBadge(world.aiRiskAssessment.level)}
                    {world.aiRiskAssessment.tags.map((t) => (
                      <span key={t} className="risk-tag">{t}</span>
                    ))}
                  </span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Submitted</span>
                  <span className="meta-value">{formatDate(world.submittedAt)}</span>
                </div>
                <div className="meta-row">
                  <span className="meta-label">Updated</span>
                  <span className="meta-value">{world.updatedAt ? formatDate(world.updatedAt) : '-'}</span>
                </div>
              </div>
            </div>
          </div>
        ))}
        {filtered.length === 0 && (
          <div className="empty-state">No worlds found</div>
        )}
      </div>

      {lightboxImage && (
        <div className="lightbox" onClick={() => setLightboxImage(null)}>
          <div className="lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImage} alt="Cover preview" />
            <button className="lightbox-close" onClick={() => setLightboxImage(null)}>
              &times;
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default ReviewList
