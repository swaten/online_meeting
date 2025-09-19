import './bootstrap';
import React from 'react';
import { createRoot } from 'react-dom/client';
import VideoCall from './components/VideoCall';
import './bootstrap'; 
import 'bootstrap/dist/css/bootstrap.min.css';

const container = document.getElementById('root');
if (container) {
    const root = createRoot(container);
    root.render(
        <React.StrictMode>
            <VideoCall />
        </React.StrictMode>
    );
}