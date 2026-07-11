import { AuthProvider } from './context/AuthContext';
import { PosterLanding } from './components/PosterLanding';

export default function App() {
  return (
    <AuthProvider>
      <PosterLanding />
    </AuthProvider>
  );
}
