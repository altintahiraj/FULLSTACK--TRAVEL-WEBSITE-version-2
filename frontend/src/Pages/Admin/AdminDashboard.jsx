import React, { useEffect } from 'react';
import Container from 'react-bootstrap/Container';
import Card from 'react-bootstrap/Card';
import Button from 'react-bootstrap/Button';
import Alert from 'react-bootstrap/Alert';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../Context/AuthContext.jsx';

function AdminDashboard() {
  const { isLoggedIn, user, signOut } = useAuth();
  const navigate = useNavigate();

  const isAdmin = user?.role === 'admin';

  useEffect(() => {
    if (isLoggedIn && !isAdmin) navigate('/account');
  }, [isLoggedIn, isAdmin, navigate]);

  if (!isLoggedIn) {
    return (
      <div className='py-5' style={{ minHeight: '80vh' }}>
        <Container>
          <Alert variant='warning'>You need to be signed in as an admin to view this page.</Alert>
          <Link to='/signin'>Go to Sign In</Link>
        </Container>
      </div>
    );
  }

  if (!isAdmin) return null;

  return (
    <div className='py-5' style={{ minHeight: '80vh' }}>
      <Container>
        <div className='row g-4'>
          <div className='col-lg-4'>
            <Card className='shadow border-0'>
              <Card.Body>
                <h4 className='mb-1'>Admin Panel</h4>
                <p className='text-muted mb-3'>Logged in as {user?.email}</p>
                <Button
                  variant='outline-dark'
                  className='w-100'
                  onClick={() => {
                    signOut();
                    navigate('/');
                  }}
                >
                  Logout
                </Button>
              </Card.Body>
            </Card>
          </div>

          <div className='col-lg-8'>
            <Card className='shadow border-0'>
              <Card.Body>
                <h5 className='mb-3'>Quick actions</h5>
                <p className='text-muted mb-3'>Manage content, deals, and featured destinations from here.</p>
                <div className='d-flex flex-wrap gap-2'>
                  <Link className='btn btn-dark' to='/deals/summer'>View Summer Deals</Link>
                  <Link className='btn btn-outline-dark' to='/destinations'>Manage Destinations</Link>
                  <Link className='btn btn-outline-dark' to='/holidays'>Manage Holidays</Link>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </Container>
    </div>
  );
}

export default AdminDashboard;
