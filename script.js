/* ==========================================================================
   Wura by Wonder — Restrained Motion & Interactive Preview
   ========================================================================== */

(function () {
  'use strict';

  /* ------------------------------------------------------------------------
     1. Restrained Scroll Reveal (IntersectionObserver)
  ------------------------------------------------------------------------ */
  const revealElements = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,
        rootMargin: '0px 0px -40px 0px',
      }
    );

    revealElements.forEach((el) => observer.observe(el));
  } else {
    revealElements.forEach((el) => el.classList.add('is-revealed'));
  }

  /* ------------------------------------------------------------------------
     2. Quiet Reading Progress & Sticky Header
  ------------------------------------------------------------------------ */
  const progressBar = document.getElementById('readingProgress');
  const siteHeader = document.getElementById('siteHeader');
  const heroSection = document.getElementById('hero');

  function updateScrollChrome() {
    const scrollTop = window.scrollY || document.documentElement.scrollTop;
    const docHeight =
      document.documentElement.scrollHeight - document.documentElement.clientHeight;
    const ratio = docHeight > 0 ? Math.min(scrollTop / docHeight, 1) : 0;

    if (progressBar) {
      progressBar.style.width = `${(ratio * 100).toFixed(2)}%`;
    }

    if (siteHeader && heroSection) {
      const heroBottom = heroSection.offsetHeight * 0.72;
      siteHeader.classList.toggle('is-visible', scrollTop > heroBottom);
    }
  }

  window.addEventListener('scroll', updateScrollChrome, { passive: true });
  updateScrollChrome();

  /* ------------------------------------------------------------------------
     3. Preview Device Switcher (for tablet & mobile viewports)
  ------------------------------------------------------------------------ */
  const previewTabs = document.querySelectorAll('[data-device-view]');
  const previewPanels = document.querySelectorAll('[data-view-panel]');

  function setDeviceView(view) {
    previewTabs.forEach((tab) => {
      const active = tab.dataset.deviceView === view;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', String(active));
    });

    previewPanels.forEach((panel) => {
      panel.classList.toggle('is-panel-active', panel.dataset.viewPanel === view);
    });
  }

  // Default active panel on narrow screens
  setDeviceView('desktop');

  previewTabs.forEach((tab) => {
    tab.addEventListener('click', () => setDeviceView(tab.dataset.deviceView));
  });

  /* ------------------------------------------------------------------------
     4. Mockup Navigation (Shop, Sell & Swap, Our Story, Contact)
  ------------------------------------------------------------------------ */
  const mockViewport = document.getElementById('mockViewport');
  const mockNavLinks = document.querySelectorAll('.mock-nav__link');
  const mockJumpButtons = document.querySelectorAll('[data-mock-jump]');

  function jumpInsideMockup(targetId) {
    const target = document.getElementById(targetId);
    if (!target || !mockViewport) return;

    const topOffset = target.offsetTop - mockViewport.offsetTop;
    mockViewport.scrollTo({ top: Math.max(0, topOffset), behavior: 'smooth' });

    mockNavLinks.forEach((link) => {
      link.classList.toggle('is-active', link.dataset.mockJump === targetId);
    });
  }

  mockJumpButtons.forEach((btn) => {
    btn.addEventListener('click', () => jumpInsideMockup(btn.dataset.mockJump));
  });

  // Phone "Get my quote" button jumps to the live quote form
  const phoneJumpQuote = document.querySelector('[data-phone-jump-quote]');
  if (phoneJumpQuote) {
    phoneJumpQuote.addEventListener('click', () => {
      setDeviceView('desktop');
      jumpInsideMockup('mock-sell');
    });
  }

  /* ------------------------------------------------------------------------
     5. Mockup Collection Karat Filter & Piece Inspection
  ------------------------------------------------------------------------ */
  const filterButtons = document.querySelectorAll('.mock-filter');
  const productCards = document.querySelectorAll('.mock-card');
  const detailPanel = document.getElementById('mockDetail');
  const detailType = document.getElementById('mockDetailType');
  const detailName = document.getElementById('mockDetailName');
  const detailSpecs = document.getElementById('mockDetailSpecs');
  const detailPrice = document.getElementById('mockDetailPrice');
  const detailEnquire = document.getElementById('mockDetailEnquire');
  const detailClose = document.getElementById('mockDetailClose');

  let selectedPieceName = '';

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const selected = btn.dataset.karat;
      filterButtons.forEach((b) => b.classList.toggle('is-active', b === btn));

      productCards.forEach((card) => {
        const matches = selected === 'all' || card.dataset.karat === selected;
        card.classList.toggle('is-hidden', !matches);
      });

      if (detailPanel) {
        detailPanel.hidden = true;
      }
    });
  });

  function openPieceDetail(card) {
    if (!detailPanel) return;
    selectedPieceName = card.dataset.name || '';
    if (detailType) detailType.textContent = card.dataset.type || '';
    if (detailName) detailName.textContent = selectedPieceName;
    if (detailSpecs) {
      detailSpecs.textContent = `${card.dataset.karat} · ${card.dataset.weight} · ${card.dataset.hallmark}`;
    }
    if (detailPrice) detailPrice.textContent = card.dataset.price || '';
    detailPanel.hidden = false;
  }

  productCards.forEach((card) => {
    card.addEventListener('click', () => openPieceDetail(card));
    card.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openPieceDetail(card);
      }
    });
  });

  if (detailClose && detailPanel) {
    detailClose.addEventListener('click', () => {
      detailPanel.hidden = true;
    });
  }

  /* ------------------------------------------------------------------------
     6. Mockup Quiet WhatsApp Toast Preview
  ------------------------------------------------------------------------ */
  const mockToast = document.getElementById('mockToast');
  const mockWhatsappBtn = document.getElementById('mockWhatsappBtn');
  const phoneWhatsappBtn = document.getElementById('phoneWhatsappBtn');
  let toastTimer = null;

  function showMockToast(message) {
    if (!mockToast) return;
    mockToast.textContent = message;
    mockToast.hidden = false;

    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      mockToast.hidden = true;
    }, 4800);
  }

  if (detailEnquire) {
    detailEnquire.addEventListener('click', () => {
      showMockToast(
        `WhatsApp preview: "Hello Wonder, I would like to enquire about the ${selectedPieceName}."`
      );
    });
  }

  if (mockWhatsappBtn) {
    mockWhatsappBtn.addEventListener('click', () => {
      showMockToast(
        'WhatsApp preview: Opens a direct chat with Wonder, pre-filled with the piece or enquiry.'
      );
    });
  }

  if (phoneWhatsappBtn) {
    phoneWhatsappBtn.addEventListener('click', () => {
      setDeviceView('desktop');
      showMockToast(
        'WhatsApp preview: Opens a direct chat with Wonder from any mobile product page.'
      );
    });
  }

  /* ------------------------------------------------------------------------
     7. Mockup Sell or Swap Quote Estimator (Sample Figures)
  ------------------------------------------------------------------------ */
  const quoteForm = document.getElementById('mockQuoteForm');
  const quoteItemType = document.getElementById('quoteItemType');
  const quoteKarat = document.getElementById('quoteKarat');
  const quoteWeight = document.getElementById('quoteWeight');
  const quotePhoto = document.getElementById('quotePhoto');
  const quoteUploadText = document.getElementById('quoteUploadText');
  const quoteResult = document.getElementById('mockQuoteResult');

  const SAMPLE_RATES = {
    '18k': 175000,
    '22k': 210000,
    '24k': 230000,
  };

  if (quotePhoto && quoteUploadText) {
    quotePhoto.addEventListener('change', () => {
      const file = quotePhoto.files && quotePhoto.files[0];
      quoteUploadText.textContent = file ? file.name : 'Attach piece photo';
    });
  }

  if (quoteForm && quoteResult) {
    quoteForm.addEventListener('submit', (event) => {
      event.preventDefault();

      const item = quoteItemType ? quoteItemType.value : 'piece';
      const karat = quoteKarat ? quoteKarat.value : '22k';
      const weight = parseFloat(quoteWeight ? quoteWeight.value : '0');

      if (!weight || weight <= 0) {
        quoteResult.textContent = 'Enter an approximate weight in grams to preview an estimate.';
        return;
      }

      if (karat === 'unsure') {
        quoteResult.textContent = `Request noted for your ${item.toLowerCase()} (${weight}g). Wonder will test purity and confirm your quote.`;
        return;
      }

      const rate = SAMPLE_RATES[karat] || 210000;
      const estimate = Math.round(weight * rate);
      const formatted = `₦${estimate.toLocaleString('en-NG')}`;

      quoteResult.textContent = `Sample estimate for ${weight}g of ${karat} (${item.toLowerCase()}): ${formatted}. Final quote confirmed after inspection.`;
    });
  }
})();

