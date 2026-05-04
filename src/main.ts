import './style.css'
import { app } from './App'

const canvas = document.querySelector<HTMLCanvasElement>('#three-canvas')!
app.initThree(canvas)

const uiRoot = document.querySelector<HTMLDivElement>('#ui-root')!
app.initUI(uiRoot)

// Initial state
app.threeView.switchViewMode('studio');
