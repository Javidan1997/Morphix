import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import { Motor } from './motor';
import './styles.css';

createRoot(document.getElementById('motor-root')!).render(<Motor/>);
