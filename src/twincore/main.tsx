import { createRoot } from 'react-dom/client';
import '@fontsource-variable/geist';
import { TwinCore } from './shell';
import './styles.css';

createRoot(document.getElementById('twincore-root')!).render(<TwinCore/>);
