import React from 'react'
import {createRoot} from 'react-dom/client'
import App from './page'
createRoot(document.getElementById('root')!).render(<App/>)
if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).catch(()=>{})
