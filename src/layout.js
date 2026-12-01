import React from '../vendor/react.mjs';

const layoutElement = React.createElement;

// Header/footer belong to the viewport, never to the scrolling page or a fixed
// element inside a transformed page. asset() also supports the standalone build.
export function AppHeader({ title, brand = false, onBack, asset, backLabel = '홈으로 돌아가기' }) {
  return layoutElement('header', { className: 'app-header' + (brand ? ' app-header-brand' : ''), 'data-layout': 'header' },
    layoutElement('img', { src: asset('status-bar.svg'), width: 402, height: 62, className: 'app-status-bar', alt: '', 'aria-hidden': true, draggable: false }),
    brand
      ? layoutElement('img', { src: asset('home-brand.svg'), width: 402, height: 50, className: 'app-brand', alt: 'saerock', draggable: false })
      : layoutElement('div', { className: 'app-title-row' },
        layoutElement('button', { type: 'button', onClick: onBack, 'aria-label': backLabel }, layoutElement('img', { src: asset('sound-back.svg'), width: 24, height: 24, alt: '', draggable: false })),
        layoutElement('p', null, title)));
}

export function AppFooter({ asset, activeTab = 'home', onTabChange, availableTabs = ['home'], navigationAsset = 'home-nav-shadow.svg' }) {
  return layoutElement('footer', { className: 'app-footer', 'data-layout': 'footer' },
    layoutElement('nav', { className: 'app-gnb', 'aria-label': '주 메뉴' },
      layoutElement('img', { src: asset(navigationAsset), width: 397, height: 136, className: 'app-gnb-art', alt: '', 'aria-hidden': true, draggable: false }),
      ...['home', 'touch', 'around', 'my'].map((tab, index) => layoutElement('button', {
        type: 'button', key: tab, className: 'app-tab-hit', style: { left: 28 + index * 72 },
        'aria-label': tab, 'aria-current': activeTab === tab ? 'page' : undefined,
        disabled: !availableTabs.includes(tab), onClick: () => onTabChange?.(tab),
      }))),
    layoutElement('img', { src: asset('home-indicator.svg'), width: 393, height: 21, className: 'app-home-indicator', alt: '', 'aria-hidden': true, draggable: false }));
}

export function AppViewport({ children, header, footer, logicalHeight, fitContent = false }) {
  return layoutElement('div', { className: 'app-viewport', style: { height: logicalHeight, '--viewport-height': logicalHeight + 'px' }, 'data-layout': 'viewport' },
    layoutElement('div', { className: 'app-scroll' + (fitContent ? ' is-fixed-content' : ''), 'data-layout': 'scroll-content' }, children),
    header, footer);
}
