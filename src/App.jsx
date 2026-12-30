import { useEffect, useState } from 'react'
import { BrowserRouter } from 'react-router-dom'
import {Navbar,Hero,About,Experience,Tech,Works,Morework,Feedbacks,Contact,StarsCanvas, Footer} from './components'

const THEME_STORAGE_KEY = 'portfolio_theme'

const App = () =>{
  const [theme, setTheme] = useState(() => {
    try {
      const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
      return saved === 'light' ? 'light' : 'dark'
    } catch {
      return 'dark'
    }
  })

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme)
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, theme)
    } catch {
      // Ignore storage errors
    }
  }, [theme])

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'dark' ? 'light' : 'dark'))
  }

  return (
    <div>
      <BrowserRouter>
        <div className="relative bg-primary transition-colors duration-300" id='home'>
          <div className="bg-hero-pattern bg-cover bg-no-repeat bg-center">
            <Navbar theme={theme} onToggleTheme={toggleTheme} />
            <Hero/>
          </div>
          <Works/>
          <Morework/>
         <Experience/>
         <About/>
         <Tech/>
         <div className="relative z-0">
         <Contact/>
         <StarsCanvas/>
         </div> 
      
          {/* <Feedbacks/>
          <ComingSoon/> */}
          <Footer/>
        </div>
      </BrowserRouter>
    </div>
  )
}

export default App
  