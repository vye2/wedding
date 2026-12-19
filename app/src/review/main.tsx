import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Review } from './Review'

// The main page's own styles, exactly as it loads them — then the
// panel's. The page under review has to be the real one.
import '../styles/tokens.css'
import '../styles/home-page.css'
import './review.css'

const container = document.getElementById('root')
if (!container) {
  throw new Error('Missing #root — check app/review.html.')
}

createRoot(container).render(
  <StrictMode>
    <Review />
  </StrictMode>,
)
