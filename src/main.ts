import { mount } from 'svelte'
import './app.css'
import App from './App.svelte'
import { flipCoin } from './lib/logic/coinFlip'

// Expose to console
(window as any).flipCoin = flipCoin;

const app = mount(App, {
  target: document.getElementById('app')!,
})

export default app
