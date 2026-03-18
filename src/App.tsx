import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home';
import NotFound from './pages/NotFound';
import ComponentsLibrary from './pages/ComponentsLibrary';
import RegisterPro from './pages/auth/RegisterPro';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="*" element={<NotFound />} />
        <Route path='/components-library' element={<ComponentsLibrary />} />
        <Route path='/register-pro' element={<RegisterPro />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
