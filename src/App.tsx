import { useTranslation } from 'react-i18next';
import LanguageSwitcher from './components/LanguageSwitcher';
import { useDocumentLang } from './hooks/useDocumentLang';
import './App.css'

function App() {
  const { t } = useTranslation();
  useDocumentLang();

  return (
    <>
      <a href="#main-content" className="skip-to-main">{t('accessibility.skipToMainContent')}</a>
      <LanguageSwitcher />
      <video 
        className="video-background" 
        autoPlay 
        loop 
        muted 
        playsInline
        aria-label={t('accessibility.videoBackground')}
      >
        <source src="/YTDown.com_YouTube_LAVERIE-AUTOMATIQUE-REVOLUTION-COMPACT-E_Media_yi4z3IqY2Ko_001_720p.mp4" type="video/mp4" />
      </video>
      <main id="main-content" className="content">
        <h1>{t('app.title')}</h1>
        <p>{t('app.comingSoon')}</p>
      </main>
    </>
  )
}

export default App
