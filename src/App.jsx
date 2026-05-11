import { HashRouter, Routes, Route, Navigate } from 'react-router-dom'
import ReviewList from './components/ReviewList'
import ReviewDetail from './components/ReviewDetail'
import './App.css'

function App() {
  return (
    <HashRouter>
      <div className="app">
        <header className="app-header">
          <h1>World Review Admin</h1>
        </header>
        <main className="app-main">
          <Routes>
            <Route path="/" element={<Navigate to="/review" replace />} />
            <Route path="/review" element={<ReviewList />} />
            <Route path="/review/:id" element={<ReviewDetail />} />
          </Routes>
        </main>
      </div>
    </HashRouter>
  )
}

export default App
