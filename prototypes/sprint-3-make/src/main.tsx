import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import { PlacesProvider } from './store/PlacesStore'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <PlacesProvider>
      <App />
    </PlacesProvider>
  </React.StrictMode>,
)
