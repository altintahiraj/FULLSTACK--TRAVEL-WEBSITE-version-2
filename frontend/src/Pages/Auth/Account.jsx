import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import AuthModal from '../../Components/Auth/AuthModal.jsx';
import { useAuth } from '../../Context/AuthContext.jsx';
import './Account.css';

export default function Account() {
  const { isLoggedIn, user } = useAuth();
  const [open, setOpen] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();

  // Where to go after login (if came from a protected page)
  const from = location.state?.from?.pathname;

  useEffect(() => {
    if (isLoggedIn) {
      // Redirect: back to where they came from, or default dashboard
      if (from) {
        navigate(from, { replace: true });
      } else if (user?.role === 'admin') {
        navigate('/admin', { replace: true });
      } else {
        navigate('/dashboard', { replace: true });
      }
    }
  }, [isLoggedIn, user, navigate, from]);

  useEffect(() => {
    setOpen(true);
  }, [location.key]);

  return (
    <div className="account-page">
      <AuthModal
        isOpen={open}
        onClose={() => {
          setOpen(false);
          navigate('/', { replace: true });
        }}
      />
    </div>
  );
}
