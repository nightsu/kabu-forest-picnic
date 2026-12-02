import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { MotionConfig } from 'motion/react';
import App from './App';
import { preloadStageRiveAssets } from './components/PicnicStageRive';
import './styles.css';
import './plush.css';

void preloadStageRiveAssets();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <MotionConfig reducedMotion="user" transition={{ type: 'spring', stiffness: 280, damping: 24 }}>
      <App />
    </MotionConfig>
  </StrictMode>,
);
