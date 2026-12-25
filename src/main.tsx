import '@fontsource/marcellus/latin-400.css'
import '@fontsource-variable/instrument-sans/index.css'
import './styles/base.css'
import './styles/chrome.css'
import './styles/sections.css'
import { createRoot } from 'react-dom/client'
import { App } from './App'

createRoot(document.getElementById('root')!).render(<App />)
