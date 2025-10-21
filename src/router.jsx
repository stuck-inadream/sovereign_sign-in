import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Dashboard from './App.jsx';
import Partner from './partner/Partner.jsx';

function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Dashboard />} />
        <Route path="/partner" element={<Partner />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRouter;
