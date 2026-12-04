import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../styles/tokens.css'
import '../styles/tv.css'
import '../styles/stage.css'
import { StageApp } from './StageApp'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <StageApp />
  </StrictMode>,
)
