import React from 'react';
import { createRoot } from 'react-dom/client';
import Lanyard from './Lanyard.js';

function mountReactLanyard() {
    const target = document.getElementById('about-lanyard');
    if (!target || target.dataset.reactMounted === 'true') return;
    target.dataset.reactMounted = 'true';

    const root = createRoot(target);
    root.render(
        React.createElement(Lanyard, {
            frontImage: 'images/lanyard/card-front.png',
            backImage: 'images/lanyard/card-back.png',
            strapImage: 'images/lanyard/band.png',
            orientation: 'portrait',
            finish: 'glossy',
            metal: 'silver',
            interactive: true,
            intro: true,
            gravity: 1,
            damping: 0.58,
            elasticity: 0.48,
            breeze: 0.22,
            size: 0.68,
            anchor: 'center'
        })
    );
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountReactLanyard, { once: true });
} else {
    mountReactLanyard();
}
