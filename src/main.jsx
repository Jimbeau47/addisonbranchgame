import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '@/App.jsx'
import '@/index.css'
import '@/lib/device'
import { freshStart } from '@/lib/freshStart'

freshStart()

ReactDOM.createRoot(document.getElementById('root')).render(
  <App />
)
