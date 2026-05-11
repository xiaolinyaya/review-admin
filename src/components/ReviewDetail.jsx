import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { mockWorlds, reviewReasons } from '../data/mockData'
import './ReviewDetail.css'

function ReviewDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const world = mockWorlds.find((s) => s.id === id)

  const [decision, setDecision] = useState('')
  const [selectedReasons, setSelectedReasons] = useState([])
  const [note, setNote] = useState('')
  const [activeTab, setActiveTab] = useState('project')
  const [submitted, setSubmitted] = useState(false)
  const [isChangingDecision, setIsChangingDecision] = useState(false)
  const [ratingOverride, setRatingOverride] = useState(null)
  const [languageOverride, setLanguageOverride] = useState(null)

  if (!world) {
    return (
      <div className="not-found">
        <p>World not found</p>
        <button onClick={() => navigate('/review')}>Back to list</button>
      </div>
    )
  }

  const handleReasonToggle = (reason) => {
    setSelectedReasons((prev) =>
      prev.includes(reason)
        ? prev.filter((r) => r !== reason)
        : [...prev, reason]
    )
  }

  const handleSubmit = () => {
    if (!decision) return
    setSubmitted(true)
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

  const reasons = reviewReasons.reject

  const tabs = [
    { key: 'project', label: 'Project Info' },
    { key: 'world', label: 'World Setting' },
    { key: 'characters', label: 'Characters' },
    { key: 'assets', label: 'Assets' },
    { key: 'texts', label: 'Code Texts' },
    { key: 'stats', label: 'Stats' },
  ]

  return (
    <div className="review-detail">
      <div className="detail-top-bar">
        <button className="back-btn" onClick={() => navigate('/review')}>
          &larr; Back to list
        </button>
        <div className="detail-title-area">
          <h2>{world.title}</h2>
          <span className="meta">by {world.creator.name} &middot; Submitted {new Date(world.submittedAt).toLocaleDateString()}</span>
        </div>
      </div>

      <div className="detail-layout">
        {/* Left: Content panels */}
        <div className="detail-content">
          <AiRiskSummary data={world.aiRiskAssessment} onNavigate={setActiveTab} />

          <div className="content-tabs">
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`content-tab ${activeTab === tab.key ? 'active' : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="content-panel">
            {activeTab === 'project' && <ProjectInfo data={world.projectInfo} coverImage={world.coverImage} avatar={world.avatar} createdAt={world.createdAt} updatedAt={world.updatedAt} cid={world.cid} previewUrl={world.previewUrl} contentRating={world.contentRating} language={world.language} languageOverride={languageOverride} onLanguageChange={setLanguageOverride} />}
            {activeTab === 'world' && <WorldSetting data={world.worldSetting} />}
            {activeTab === 'characters' && <Characters data={world.characters} />}
            {activeTab === 'assets' && <Assets data={world.assets} />}
            {activeTab === 'texts' && <CodeTexts data={world.codeTexts} />}
            {activeTab === 'stats' && <WorldStats data={world.stats} />}
          </div>
        </div>

        {/* Right: Review action panel */}
        <div className="review-panel">
          <a href={world.previewUrl} target="_blank" rel="noopener noreferrer" className="btn-play">
            &#9654; Open World Preview
          </a>

          {world.status !== 'pending' && !submitted && !isChangingDecision ? (
            (() => {
              const lastReview = world.reviewHistory
                ? [...world.reviewHistory].reverse().find((h) => h.action === 'approved' || h.action === 'rejected')
                : null
              return (
                <div className="reviewed-panel">
                  <div className="review-current-result">
                    <h3>Current Result</h3>
                    <div className="result-status">
                      <span className={`badge badge-${world.status}`}>
                        {world.status.charAt(0).toUpperCase() + world.status.slice(1)}
                      </span>
                    </div>
                    {lastReview && lastReview.by && (
                      <p className="result-meta">Reviewer: <strong>{lastReview.by}</strong></p>
                    )}
                    {lastReview && (
                      <p className="result-meta">Time: {formatDate(lastReview.at)}</p>
                    )}
                    {lastReview && lastReview.reasons && lastReview.reasons.length > 0 && (
                      <p className="result-meta">Reasons: {lastReview.reasons.join(', ')}</p>
                    )}
                    {lastReview && lastReview.note && (
                      <p className="result-meta">Note: {lastReview.note}</p>
                    )}
                  </div>

                  {world.reviewHistory && world.reviewHistory.length > 0 && (
                    <div className="review-history">
                      <h4>Review History</h4>
                      <div className="history-timeline">
                        {[...world.reviewHistory].reverse().map((item, i) => (
                          <div key={i} className={`history-item history-${item.action}`}>
                            <div className="history-dot"></div>
                            <div className="history-content">
                              <div className="history-title">
                                <strong>{item.action.charAt(0).toUpperCase() + item.action.slice(1)}</strong>
                                {item.by && <span> — {item.by}</span>}
                              </div>
                              <div className="history-time">{formatDate(item.at)}</div>
                              {item.reasons && item.reasons.length > 0 && (
                                <div className="history-detail">Reasons: {item.reasons.join(', ')}</div>
                              )}
                              {item.note && (
                                <div className="history-detail">{item.note}</div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    className="btn-change-decision"
                    onClick={() => setIsChangingDecision(true)}
                  >
                    Change Decision
                  </button>
                </div>
              )
            })()
          ) : submitted ? (
            <div className="submit-success">
              <div className="success-icon">&#10003;</div>
              <h3>Review Submitted</h3>
              <p>Decision: <strong>{decision}</strong></p>
              {ratingOverride && ratingOverride !== world.contentRating && (
                <p>Rating: {world.contentRating.toUpperCase()} → <strong>{ratingOverride.toUpperCase()}</strong></p>
              )}
              {languageOverride && languageOverride !== world.language && (
                <p>Language: {world.language} → <strong>{languageOverride}</strong></p>
              )}
              {selectedReasons.length > 0 && (
                <p>Reasons: {selectedReasons.join(', ')}</p>
              )}
              {note && <p>Note: {note}</p>}
              <button className="btn-primary" onClick={() => navigate('/review')}>
                Back to Queue
              </button>
            </div>
          ) : (
            <>
              {world.reviewHistory && world.reviewHistory.length > 0 && !isChangingDecision && (
                <div className="review-history review-history-pending">
                  <h4>Previous Review History</h4>
                  <div className="history-timeline">
                    {[...world.reviewHistory].reverse().map((item, i) => (
                      <div key={i} className={`history-item history-${item.action}`}>
                        <div className="history-dot"></div>
                        <div className="history-content">
                          <div className="history-title">
                            <strong>{item.action.charAt(0).toUpperCase() + item.action.slice(1)}</strong>
                            {item.by && <span> — {item.by}</span>}
                          </div>
                          <div className="history-time">{formatDate(item.at)}</div>
                          {item.reasons && item.reasons.length > 0 && (
                            <div className="history-detail">Reasons: {item.reasons.join(', ')}</div>
                          )}
                          {item.note && (
                            <div className="history-detail">{item.note}</div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <h3>{isChangingDecision ? 'Change Review Decision' : 'Review Decision'}</h3>

              <div className="decision-buttons">
                <button
                  className={`decision-btn approve ${decision === 'approved' ? 'selected' : ''}`}
                  onClick={() => { setDecision('approved'); setSelectedReasons([]) }}
                >
                  Approve
                </button>
                <button
                  className={`decision-btn reject ${decision === 'rejected' ? 'selected' : ''}`}
                  onClick={() => { setDecision('rejected'); setSelectedReasons([]) }}
                >
                  Reject
                </button>
              </div>

              <div className="rating-override-section">
                <label>Content Category:</label>
                <div className="rating-toggle">
                  {['sfw', 'nsfw'].map((r) => (
                    <button
                      key={r}
                      className={`rating-btn ${r} ${(ratingOverride || world.contentRating) === r ? 'selected' : ''}`}
                      onClick={() => setRatingOverride(r)}
                    >
                      {r.toUpperCase()}
                    </button>
                  ))}
                </div>
                {ratingOverride && ratingOverride !== world.contentRating && (
                  <span className="rating-changed">Changed from {world.contentRating.toUpperCase()}</span>
                )}
              </div>

              {decision === 'rejected' && (
                <div className="reasons-section">
                  <label>Select Reasons:</label>
                  <div className="reasons-list">
                    {reasons.map((reason) => (
                      <label key={reason} className="reason-item">
                        <input
                          type="checkbox"
                          checked={selectedReasons.includes(reason)}
                          onChange={() => handleReasonToggle(reason)}
                        />
                        <span>{reason}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              <div className="note-section">
                <label>Note (optional):</label>
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Add additional notes for the creator..."
                  rows={4}
                />
              </div>

              <button
                className="btn-submit"
                disabled={!decision}
                onClick={handleSubmit}
              >
                Submit Review
              </button>
              {isChangingDecision && (
                <button
                  className="btn-cancel"
                  onClick={() => {
                    setIsChangingDecision(false)
                    setDecision('')
                    setSelectedReasons([])
                    setNote('')
                    setRatingOverride(null)
                    setLanguageOverride(null)
                  }}
                >
                  Cancel
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  )
}

function ProjectInfo({ data, coverImage, avatar, createdAt, updatedAt, cid, previewUrl, contentRating, language, languageOverride, onLanguageChange }) {
  const formatDate = (dateStr) => {
    return new Date(dateStr).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const languages = [
    { code: 'en', label: 'English' },
    { code: 'zh', label: '中文' },
    { code: 'ja', label: '日本語' },
    { code: 'ko', label: '한국어' },
    { code: 'es', label: 'Español' },
    { code: 'fr', label: 'Français' },
    { code: 'de', label: 'Deutsch' },
    { code: 'pt', label: 'Português' },
    { code: 'ru', label: 'Русский' },
    { code: 'ar', label: 'العربية' },
  ]

  const currentLang = languageOverride || language

  return (
    <div className="project-info-layout">
      <div className="project-cover">
        <div className="project-avatar">
          <img src={avatar} alt={data.name} />
        </div>
        <img src={coverImage} alt={data.name} />
      </div>
      <div className="project-details">
        <div className="info-item">
          <label>Title</label>
          <span className="project-title-text">{data.name}</span>
        </div>
        <div className="info-item">
          <label>CID</label>
          <span className="cid-text">{cid}</span>
        </div>
        <div className="info-item-row">
          <div className="info-item">
            <label>Content Category</label>
            <span className={`badge-rating badge-${contentRating}`}>
              {contentRating.toUpperCase()}
            </span>
          </div>
          <div className="info-item">
            <label>Language</label>
            <div className="language-select-wrapper">
              <select
                className="language-select"
                value={currentLang}
                onChange={(e) => onLanguageChange(e.target.value)}
              >
                {languages.map((l) => (
                  <option key={l.code} value={l.code}>{l.label}</option>
                ))}
              </select>
              {languageOverride && languageOverride !== language && (
                <span className="language-changed">Changed</span>
              )}
            </div>
          </div>
        </div>
        <div className="info-item">
          <label>Description</label>
          <span>{data.description}</span>
        </div>
        <div className="info-item">
          <label>Project URL</label>
          <a href={previewUrl} target="_blank" rel="noopener noreferrer" className="project-url">{previewUrl}</a>
        </div>
        <div className="info-item">
          <label>Tags</label>
          <div className="tags">
            {data.tags.map((tag) => (
              <span key={tag} className="tag">{tag}</span>
            ))}
          </div>
        </div>
        <div className="info-item-row">
          <div className="info-item">
            <label>Upload Time</label>
            <span>{formatDate(createdAt)}</span>
          </div>
          <div className="info-item">
            <label>Update Time</label>
            <span>{updatedAt ? formatDate(updatedAt) : '-'}</span>
          </div>
        </div>
      </div>
    </div>
  )
}

function WorldSetting({ data }) {
  return (
    <div className="world-setting-text">
      <p>{data}</p>
    </div>
  )
}

function Characters({ data }) {
  const [expandedIndex, setExpandedIndex] = useState(null)

  const toggleExpand = (index) => {
    setExpandedIndex(expandedIndex === index ? null : index)
  }

  const fields = [
    { key: 'summary', label: 'Summary' },
    { key: 'persona', label: 'Persona' },
    { key: 'appearance', label: 'Appearance' },
    { key: 'roleInWorld', label: 'Role In World' },
    { key: 'greeting', label: 'Greeting' },
    { key: 'dialogStyle', label: 'Dialog Style' },
  ]

  return (
    <div className="characters-list">
      {data.map((char, i) => (
        <div key={i} className={`character-card ${expandedIndex === i ? 'expanded' : ''}`}>
          <div className="char-header" onClick={() => toggleExpand(i)}>
            <div className="char-avatar">
              {char.avatar ? (
                <img src={char.avatar} alt={char.name} />
              ) : (
                <span className="char-avatar-default">{char.name.charAt(0)}</span>
              )}
            </div>
            <strong>{char.name}</strong>
            <span className="char-expand-icon">{expandedIndex === i ? '\u25B2' : '\u25BC'}</span>
          </div>
          {expandedIndex === i && (
            <div className="char-details">
              {fields.map((field) => (
                <div key={field.key} className="char-field">
                  <label>{field.label}</label>
                  <p>{char[field.key]}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

function Assets({ data }) {
  const [lightboxImage, setLightboxImage] = useState(null)
  const [activeVideo, setActiveVideo] = useState(null)

  return (
    <div className="assets-section">
      <div className="asset-meta">
        <span>Total Size: <strong>{data.totalSize}</strong></span>
      </div>

      <div className="asset-group">
        <h4>Images ({data.images.length})</h4>
        <div className="asset-thumbnails">
          {data.images.map((img) => (
            <div key={img.name} className="asset-thumb" onClick={() => setLightboxImage(img.url)}>
              <img src={img.url} alt={img.name} />
              <span className="thumb-name">{img.name}</span>
            </div>
          ))}
        </div>
      </div>

      {data.videos && data.videos.length > 0 && (
        <div className="asset-group">
          <h4>Videos ({data.videos.length})</h4>
          <div className="asset-thumbnails">
            {data.videos.map((vid) => (
              <div key={vid.name} className="asset-thumb video-thumb" onClick={() => setActiveVideo(vid.url)}>
                <img src={vid.thumbnail} alt={vid.name} />
                <div className="video-play-icon">&#9654;</div>
                <span className="thumb-name">{vid.name}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {data.audio && data.audio.length > 0 && (
        <div className="asset-group">
          <h4>Audio ({data.audio.length})</h4>
          <div className="audio-list">
            {data.audio.map((file) => (
              <div key={file.name} className="audio-item">
                <div className="audio-info">
                  <span className="file-icon">&#127925;</span>
                  <span className="audio-name">{file.name}</span>
                </div>
                <audio controls preload="none">
                  <source src={file.url} />
                </audio>
              </div>
            ))}
          </div>
        </div>
      )}

      {lightboxImage && (
        <div className="asset-lightbox" onClick={() => setLightboxImage(null)}>
          <div className="asset-lightbox-content" onClick={(e) => e.stopPropagation()}>
            <img src={lightboxImage} alt="Full size" />
            <button className="asset-lightbox-close" onClick={() => setLightboxImage(null)}>&times;</button>
          </div>
        </div>
      )}

      {activeVideo && (
        <div className="asset-lightbox" onClick={() => setActiveVideo(null)}>
          <div className="asset-lightbox-content video-content" onClick={(e) => e.stopPropagation()}>
            <video src={activeVideo} controls autoPlay />
            <button className="asset-lightbox-close" onClick={() => setActiveVideo(null)}>&times;</button>
          </div>
        </div>
      )}
    </div>
  )
}

function CodeTexts({ data }) {
  return (
    <div className="code-texts">
      {data.map((item, i) => (
        <div key={i} className="text-item">
          <div className="text-key">{item.key}</div>
          <div className="text-value">{item.value}</div>
        </div>
      ))}
    </div>
  )
}

function WorldStats({ data }) {
  if (!data) {
    return <div className="stats-empty">No stats available</div>
  }

  const metrics = [
    { key: 'uniqueUsers', label: 'Unique Users', icon: '\u{1F465}' },
    { key: 'totalConversationTurns', label: 'Total Conversation Turns', icon: '\u{1F4AC}' },
    { key: 'likes', label: 'Likes', icon: '\u{1F44D}' },
    { key: 'favorites', label: 'Favorites', icon: '\u2B50' },
    { key: 'shares', label: 'Shares', icon: '\u{1F517}' },
    { key: 'firstWeekTurns', label: 'First Week Turns', icon: '\u{1F4C5}' },
    { key: 'firstMonthTurns', label: 'First Month Turns', icon: '\u{1F4C6}' },
  ]

  const formatNumber = (num) => {
    if (num >= 1000) {
      return num.toLocaleString()
    }
    return String(num)
  }

  return (
    <div className="stats-grid">
      {metrics.map((m) => (
        <div key={m.key} className="stat-card">
          <div className="stat-icon">{m.icon}</div>
          <div className="stat-value">{formatNumber(data[m.key])}</div>
          <div className="stat-label">{m.label}</div>
        </div>
      ))}
    </div>
  )
}

function AiRiskSummary({ data, onNavigate }) {
  if (!data) return null

  const levelConfig = {
    low: { label: 'Low Risk', className: 'risk-level-low' },
    medium: { label: 'Medium Risk', className: 'risk-level-medium' },
    high: { label: 'High Risk', className: 'risk-level-high' },
  }

  const severityIcon = {
    low: '\u24D8',
    medium: '\u26A0',
    high: '\u2757',
  }

  const config = levelConfig[data.level] || levelConfig.low

  return (
    <div className={`ai-risk-card ai-risk-${data.level}`}>
      <div className="ai-risk-header">
        <div className="ai-risk-title">
          <span className={`ai-risk-level ${config.className}`}>{config.label}</span>
          {data.tags.length > 0 && (
            <div className="ai-risk-tags">
              {data.tags.map((tag) => (
                <span key={tag} className="ai-risk-tag">{tag}</span>
              ))}
            </div>
          )}
        </div>
        <span className="ai-risk-badge">AI Review</span>
      </div>

      {data.summary && (
        <p className="ai-risk-summary">{data.summary}</p>
      )}

      {data.highlights && data.highlights.length > 0 && (
        <div className="ai-risk-highlights">
          {data.highlights.map((h, i) => (
            <div
              key={i}
              className={`ai-risk-highlight highlight-${h.severity}`}
              onClick={() => onNavigate(h.area)}
            >
              <span className="highlight-icon">{severityIcon[h.severity] || severityIcon.low}</span>
              <div className="highlight-content">
                <strong className="highlight-label">{h.label}</strong>
                <span className="highlight-detail">{h.detail}</span>
              </div>
              <span className="highlight-arrow">&rarr;</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default ReviewDetail
