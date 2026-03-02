import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import ProfessionalsPage from './ProfessionalsPage';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<ProfessionalsPage />} />
      </Routes>
    </Router>
  );
}

export default App