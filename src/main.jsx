import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/tokens.css'
import './styles/global.css'
import App from './App.jsx'
import GerbangMasuk from './components/GerbangMasuk.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GerbangMasuk>{(sesi) => <App sesi={sesi} />}</GerbangMasuk>
  </StrictMode>,
)
