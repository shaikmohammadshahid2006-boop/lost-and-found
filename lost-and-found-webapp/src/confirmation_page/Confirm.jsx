import './page.css';
import gif from './check.gif';
import { Button } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

export default function Confirm(props) {
  const navigate = useNavigate();

  const handleClick = () => {
    navigate('/home');
    props.func(false);
  };

  return (
    <>
      <Button
        className="mb-4 position-absolute"
        variant="text"
        color="secondary"
        startIcon={<ArrowBackIcon />}
        onClick={handleClick}
        style={{
          textTransform: 'none',
          fontFamily: "'Poppins', sans-serif",
          color: 'white',
          left: '20px',
          top: '30px',
        }}
      >
        Home
      </Button>

      <div className="claim-page" role="status" aria-live="polite">
        <div className="claim-left" style={{ marginLeft: '80px' }}>
          <h1 className="claim-heading">Successfully Registered</h1>
          <p className="claim-para">
            Your claim has been recorded in <span className="claim-span">Lost &amp; Found</span>.
          </p>
        </div>

        <div className="claim-right">
          <img className="claim-img" src={gif} alt="Claim registration confirmed" />
        </div>
      </div>
    </>
  );
}
