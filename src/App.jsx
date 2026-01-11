import { Routes, Route } from 'react-router-dom';
import { routes } from './utils/routes'
import './App.css';
import Home from './pages/home/Home';

const App = () => {
  console.log('🚀 Desarrollado con ❤️ por {ERROR500} para OWAK. 🚀')
  return (
    <Routes>
      <Route path={routes.home} element={<Home />} />
    </Routes>
  );
};

export default App;
