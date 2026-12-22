/**
 * Mount the React Bits Lanyard on the About page.
 * The existing ID-card artwork and strap textures are retained.
 */
import React from 'react';
import { createRoot } from 'react-dom/client';
import Lanyard from './Lanyard.js';

const mountNode = document.getElementById('lanyard-react-root');

if (mountNode) {
  const root = createRoot(mountNode);

  root.render(React.createElement(Lanyard, {
    frontImage: 'images/lanyard/card-front.png',
    backImage: 'images/lanyard/card-back.png',
    strapImage: 'images/lanyard/band.png',
    imageFit: 'cover',
    orientation: 'portrait',
    finish: 'matte',
    cornerRadius: 0.3,
    size: 0.68,
    anchor: 'center',
    strapLength: 0.48,
    strapColor: '#111111',
    strapWidth: 0.76,
    metal: 'silver',
    gravity: 1,
    damping: 0.62,
    elasticity: 0.48,
    breeze: 0.16,
    interactive: true,
    intro: true
  }));

  window.addEventListener('pagehide', () => root.unmount(), { once: true });
}
