/**
 * @file
 * Renders Mermaid diagrams in standardized Google Material Blueprint style.
 */

((Drupal, once) => {
  let initialized = false;
  let diagramCounter = 0;

  function initMermaid() {
    if (initialized || typeof window.mermaid === 'undefined') {
      return;
    }

    window.mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'strict',
      theme: 'base',
      flowchart: {
        curve: 'basis',
        padding: 16,
        nodeSpacing: 48,
        rankSpacing: 52,
        htmlLabels: true,
        useMaxWidth: true,
      },
      sequence: {
        useMaxWidth: true,
        boxMargin: 10,
        mirrorActors: false,
      },
      themeVariables: {
        fontFamily:
          "'Google Sans', 'Inter', 'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        fontSize: '14px',
      },
    });

    initialized = true;
  }

  function waitForMermaid(maxWaitMs = 5000) {
    return new Promise((resolve) => {
      if (typeof window.mermaid !== 'undefined') {
        resolve(true);
        return;
      }
      const start = Date.now();
      const timer = setInterval(() => {
        if (typeof window.mermaid !== 'undefined') {
          clearInterval(timer);
          resolve(true);
        } else if (Date.now() - start >= maxWaitMs) {
          clearInterval(timer);
          resolve(false);
        }
      }, 50);
    });
  }

  async function renderDiagram(container) {
    const sourceEl = container.querySelector('[data-cm-source]');
    const targetEl = container.querySelector('[data-cm-target]');
    const errorEl = container.querySelector('[data-cm-error]');

    if (!sourceEl || !targetEl) {
      return;
    }

    const code = sourceEl.textContent.trim();
    if (!code) {
      return;
    }

    const normalizedCode = code.includes('\n')
      ? code
      : code.replace(
          /([\]})"']|end)\s+(?=(subgraph|end|direction|[a-zA-Z0-9_-]+\s*(?:-->|==>|-\.->|@\{)))/g,
          '$1\n',
        );

    const isReady = await waitForMermaid();
    if (!isReady) {
      container.setAttribute('data-cm-rendered', 'false');
      return;
    }

    initMermaid();
    diagramCounter += 1;
    const renderId = `cm-svg-${Date.now()}-${diagramCounter}`;

    try {
      const result = await window.mermaid.render(renderId, normalizedCode);
      targetEl.innerHTML = result.svg;
      container.setAttribute('data-cm-rendered', 'true');
      if (errorEl) {
        errorEl.hidden = true;
        errorEl.textContent = '';
      }
    } catch (err) {
      container.setAttribute('data-cm-rendered', 'false');
      if (errorEl) {
        errorEl.hidden = false;
        errorEl.textContent =
          err && err.message
            ? `Mermaid syntax error: ${err.message}`
            : 'Unable to render Mermaid diagram.';
      }
    }
  }

  function openFullscreenModal(container) {
    const targetEl = container.querySelector('[data-cm-target]');
    const svgEl = targetEl ? targetEl.querySelector('svg') : null;
    if (!svgEl) {
      return;
    }

    const savedScrollY = window.scrollY;
    const prevOverflow = document.body.style.overflow;

    let scale = 1;
    let translateX = 0;
    let translateY = 0;
    let isDragging = false;
    let startX = 0;
    let startY = 0;
    let initialPinchDistance = null;
    let initialPinchScale = 1;

    const modal = document.createElement('div');
    modal.className = 'cm-modal';
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');
    modal.setAttribute(
      'data-cm-standard',
      container.getAttribute('data-cm-standard') || 'material_blueprint',
    );
    modal.setAttribute(
      'data-cm-scheme',
      container.getAttribute('data-cm-scheme') || 'auto',
    );

    const titleEl = container.querySelector('.cm-diagram__title');
    const titleText = titleEl ? titleEl.textContent : 'Diagram';

    modal.innerHTML = `
      <div class="cm-modal__dialog">
        <div class="cm-modal__toolbar">
          <strong class="cm-diagram__title"></strong>
          <div class="cm-modal__controls">
            <span class="cm-modal__hint">Scroll or pinch to zoom · Drag to pan · Double-click to reset</span>
            <button type="button" class="cm-diagram__btn" data-cm-close>Close (Esc)</button>
          </div>
        </div>
        <div class="cm-modal__body" data-cm-panzoom>
          <div class="cm-modal__stage"></div>
        </div>
      </div>
    `;

    modal.querySelector('.cm-diagram__title').textContent = titleText;
    const bodyEl = modal.querySelector('[data-cm-panzoom]');
    const stage = modal.querySelector('.cm-modal__stage');

    const clonedSvg = svgEl.cloneNode(true);
    clonedSvg.style.maxWidth = 'none';
    clonedSvg.style.width = `${Math.max(svgEl.getBoundingClientRect().width, 640)}px`;
    stage.appendChild(clonedSvg);

    const updateTransform = () => {
      stage.style.transform = `translate(${translateX}px, ${translateY}px) scale(${scale})`;
    };

    const resetTransform = () => {
      scale = 1;
      translateX = 0;
      translateY = 0;
      updateTransform();
    };

    let closeModal;

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        closeModal();
      }
    };

    const onMouseMove = (e) => {
      if (!isDragging) {
        return;
      }
      translateX = e.clientX - startX;
      translateY = e.clientY - startY;
      updateTransform();
    };

    const onMouseUp = () => {
      if (!isDragging) {
        return;
      }
      isDragging = false;
      bodyEl.classList.remove('is-dragging');
    };

    closeModal = () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mouseup', onMouseUp);
      modal.remove();
      document.body.style.overflow = prevOverflow;
      window.scrollTo({ top: savedScrollY, behavior: 'instant' });
    };

    bodyEl.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const delta = e.deltaY < 0 ? 0.12 : -0.12;
        scale = Math.min(4, Math.max(0.3, +(scale + delta).toFixed(2)));
        updateTransform();
      },
      { passive: false },
    );

    bodyEl.addEventListener('mousedown', (e) => {
      if (e.button !== 0) {
        return;
      }
      isDragging = true;
      startX = e.clientX - translateX;
      startY = e.clientY - translateY;
      bodyEl.classList.add('is-dragging');
    });

    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mouseup', onMouseUp);
    bodyEl.addEventListener('dblclick', resetTransform);

    const getPinchDistance = (touches) => {
      const dx = touches[0].clientX - touches[1].clientX;
      const dy = touches[0].clientY - touches[1].clientY;
      return Math.hypot(dx, dy);
    };

    bodyEl.addEventListener(
      'touchstart',
      (e) => {
        if (e.touches.length === 1) {
          isDragging = true;
          startX = e.touches[0].clientX - translateX;
          startY = e.touches[0].clientY - translateY;
        } else if (e.touches.length === 2) {
          isDragging = false;
          initialPinchDistance = getPinchDistance(e.touches);
          initialPinchScale = scale;
        }
      },
      { passive: true },
    );

    bodyEl.addEventListener(
      'touchmove',
      (e) => {
        e.preventDefault();
        if (e.touches.length === 1 && isDragging) {
          translateX = e.touches[0].clientX - startX;
          translateY = e.touches[0].clientY - startY;
          updateTransform();
        } else if (e.touches.length === 2 && initialPinchDistance) {
          const currentDistance = getPinchDistance(e.touches);
          const ratio = currentDistance / initialPinchDistance;
          scale = Math.min(
            4,
            Math.max(0.3, +(initialPinchScale * ratio).toFixed(2)),
          );
          updateTransform();
        }
      },
      { passive: false },
    );

    bodyEl.addEventListener('touchend', () => {
      isDragging = false;
      initialPinchDistance = null;
    });

    modal.addEventListener('click', (e) => {
      if (e.target === modal || e.target.closest('[data-cm-close]')) {
        closeModal();
      }
    });

    document.body.style.overflow = 'hidden';
    document.body.appendChild(modal);
    document.addEventListener('keydown', onKeyDown);
  }

  Drupal.behaviors.canvasMermaidDiagram = {
    attach(context) {
      once('canvas-mermaid', '[data-cm-diagram]', context).forEach(
        (container) => {
          renderDiagram(container);

          const expandBtn = container.querySelector('[data-cm-expand]');
          if (expandBtn) {
            expandBtn.addEventListener('click', () => {
              openFullscreenModal(container);
            });
          }
        },
      );
    },
  };
})(Drupal, once);
