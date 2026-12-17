document.addEventListener('DOMContentLoaded', () => {
  const openingScreen = document.getElementById('opening-screen');
  const scrapbookScreen = document.getElementById('scrapbook-screen');
  const enterBtn = document.getElementById('enter-btn');
  const backToTopBtn = document.getElementById('back-to-top');
  const birthdayCard = document.getElementById('birthday-card');
  const closeLetterBtn = document.getElementById('close-letter-btn');
  const cardHint = document.getElementById('card-hint');
  const pageLeftEl = document.getElementById('page-left');
  const pageRightEl = document.getElementById('page-right');
  const prevPageBtn = document.getElementById('prev-page-btn');
  const nextPageBtn = document.getElementById('next-page-btn');
  const albumCounterEl = document.getElementById('album-counter');

  // 1. Transition from Opening Screen to Screen 2
if (enterBtn && openingScreen && scrapbookScreen) {
    enterBtn.addEventListener('click', () => {
        openingScreen.style.opacity = '0';

        setTimeout(() => {
            openingScreen.classList.remove('active');
            openingScreen.classList.add('hidden');

            scrapbookScreen.classList.remove('hidden');

            requestAnimationFrame(() => {
                scrapbookScreen.classList.add('active');

                // Start directly at the beginning of the scrapbook
                document.querySelector('.scroll-intro').scrollIntoView({
                    behavior: 'instant',
                    block: 'start'
                });
            });

        }, 600);
    });
}

  // 2. Tap / Click to Unfold Birthday Letter Card
  function setCardOpen(isOpen) {
    if (!birthdayCard) return;
    birthdayCard.classList.toggle('open', isOpen);
    birthdayCard.setAttribute('aria-expanded', String(isOpen));
    if (cardHint) {
      cardHint.textContent = isOpen
        ? 'Scroll inside the note to read all of it 💛'
        : 'Tap the note to unfold 🌻';
    }
  }

  if (birthdayCard) {
    birthdayCard.addEventListener('click', (e) => {
      if (e.target.closest('#close-letter-btn')) return;
      if (!birthdayCard.classList.contains('open')) {
        setCardOpen(true);
      }
    });

    birthdayCard.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        setCardOpen(!birthdayCard.classList.contains('open'));
      }
    });
  }

  if (closeLetterBtn) {
    closeLetterBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      setCardOpen(false);
    });
  }

  // 3. Scroll Fade-In / Fade-Out Observer + Autoplay Video Trigger
  const fadeElements = document.querySelectorAll('.fade-item');

  const scrollObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('in-view');

          const video = entry.target.querySelector('video');
          if (video && video.paused) {
            video.muted = true;
            video.play().catch(() => {});
          }
        } else {
          entry.target.classList.remove('in-view');
        }
      });
    },
    {
      threshold: 0.15,
      rootMargin: '0px 0px -40px 0px'
    }
  );

  fadeElements.forEach((el) => scrollObserver.observe(el));

  // 4. Back to Top
  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // 5. Auto-Scatter Polaroids (Random Angles, Offsets & Sizes)
  function scatterPolaroids() {
    const polaroids = document.querySelectorAll('.polaroid');

    polaroids.forEach((card, index) => {
      let angle = Number((Math.random() * 14 - 7).toFixed(1));
      if (Math.abs(angle) < 1.8) {
        angle = angle < 0 ? -2.5 : 2.5;
      }

      const offsetY = Math.floor(Math.random() * 24 - 12);
      const offsetX = Math.floor(Math.random() * 16 - 8);

      const baseTransform = `translate(${offsetX}px, ${offsetY}px) rotate(${angle}deg)`;
      card.style.transform = baseTransform;
      card.dataset.baseTransform = baseTransform;

      if (
        !card.classList.contains('sz-sm') &&
        !card.classList.contains('sz-md') &&
        !card.classList.contains('sz-lg')
      ) {
        const weightedSizes = ['sz-sm', 'sz-sm', 'sz-md', 'sz-md', 'sz-lg'];
        card.classList.add(weightedSizes[index % weightedSizes.length]);
      }

      card.addEventListener('mouseleave', () => {
        card.style.transform = card.dataset.baseTransform;
      });
    });
  }

  // 6. Hardcover Photo Album (5 Pages, 4 Polaroids per Page = 20 Total)
  if (pageLeftEl && pageRightEl && prevPageBtn && nextPageBtn) {
    const albumPages = [
      // Page 1
      [
        { type: 'image', src: 'assets/pic1.jpg' },
        { type: 'image', src: 'assets/pic2.jpg' },
        { type: 'image', src: 'assets/pic3.jpg' },
        { type: 'video', src: 'assets/vid2.mp4' }
      ],
      // Page 2
      [
        { type: 'image', src: 'assets/pic4.jpg' },
        { type: 'image', src: 'assets/pic5.jpg' },
        { type: 'video', src: 'assets/vid3.mp4' },
        { type: 'image', src: 'assets/pic6.jpg' }
      ],
      // Page 3
      [
        { type: 'video', src: 'assets/vid4.mp4' },
        { type: 'video', src: 'assets/vid5.mp4' },
        { type: 'image', src: 'assets/pic7.jpg' },
        { type: 'image', src: 'assets/pic8.jpg' }
      ],
      // Page 4
      [
        { type: 'video', src: 'assets/vid6.mp4' },
        { type: 'image', src: 'assets/pic9.jpg' },
        { type: 'image', src: 'assets/pic10.jpg' },
        { type: 'image', src: 'assets/pic11.jpg' }
      ],
      // Page 5
      [
        { type: 'image', src: 'assets/pic12.jpg' },
        { type: 'image', src: 'assets/pic13.jpg' },
        { type: 'image', src: 'assets/pic14.jpg' },
        { type: 'image', src: 'assets/pic15.jpg' }
      ]
    ];

    const tilts = ['tilt-a', 'tilt-b', 'tilt-c', 'tilt-d'];
    let currentSpreadIndex = -1;

    function attachAutoplay(videoEl) {
      videoEl.muted = true;
      videoEl.defaultMuted = true;
      videoEl.playsInline = true;
      videoEl.loop = true;

      const tryPlay = () => {
        videoEl.play().catch(() => {});
      };

      tryPlay();
      videoEl.addEventListener('loadedmetadata', tryPlay, { once: true });
      videoEl.addEventListener('canplay', tryPlay, { once: true });
    }

    function buildPolaroidHTML(item, idx, pageNum) {
      const tilt = tilts[idx % tilts.length];
      const fallback = `https://placehold.co/260x270/E9BF59/4F4E28?text=P${pageNum}+%23${idx + 1}`;
      if (item.type === 'video') {
        return `
          <div class="album-polaroid ${tilt}">
            <div class="media-box">
              <video src="${item.src}" autoplay loop muted playsinline preload="auto" disablePictureInPicture poster="${fallback}"></video>
            </div>
          </div>
        `;
      }
      return `
        <div class="album-polaroid ${tilt}">
          <div class="media-box">
            <img src="${item.src}" alt="Album page ${pageNum} memory ${idx + 1}" onerror="this.src='${fallback}'">
          </div>
        </div>
      `;
    }

    function renderPage(el, pageIndex) {
      if (pageIndex < 0 || pageIndex >= albumPages.length) {
        el.innerHTML = '';
        el.className = 'album-page';
        return;
      }
      const items = albumPages[pageIndex];
      el.className = 'album-page';
      el.innerHTML =
        items.map((item, idx) => buildPolaroidHTML(item, idx, pageIndex + 1)).join('') +
        `<div class="album-page-number">Page ${pageIndex + 1}</div>`;

      el.querySelectorAll('video').forEach(attachAutoplay);
    }

    function updateAlbum() {
      const isMobile = window.innerWidth <= 720;

      pageLeftEl.classList.add('turning');
      pageRightEl.classList.add('turning');

      setTimeout(() => {
        if (currentSpreadIndex === -1) {
          pageLeftEl.className = 'album-page cover-view hide-on-mobile';
          pageLeftEl.innerHTML = `<div class="cover-emblem">🌻</div>`;
          pageRightEl.className = 'album-page cover-view';
          pageRightEl.innerHTML = `
            <div class="cover-emblem">🌻</div>
            <h3 class="cover-title">Sebo's Album</h3>
            <p class="cover-note">5 pages • 20 favorite moments</p>
          `;
          if (albumCounterEl) albumCounterEl.textContent = 'Cover';
        } else if (isMobile) {
          pageLeftEl.className = 'album-page page-left hide-on-mobile';
          renderPage(pageRightEl, currentSpreadIndex);
          if (albumCounterEl) {
            albumCounterEl.textContent = `Page ${currentSpreadIndex + 1} / ${albumPages.length}`;
          }
        } else {
          pageLeftEl.className = 'album-page page-left';
          renderPage(pageLeftEl, currentSpreadIndex);
          renderPage(pageRightEl, currentSpreadIndex + 1);
          const rightNum = Math.min(currentSpreadIndex + 2, albumPages.length);
          if (albumCounterEl) {
            albumCounterEl.textContent = `Pages ${currentSpreadIndex + 1}–${rightNum} / ${albumPages.length}`;
          }
        }

        prevPageBtn.disabled = currentSpreadIndex === -1;
        const maxIndex = isMobile ? albumPages.length - 1 : albumPages.length - 2;
        nextPageBtn.disabled = currentSpreadIndex >= maxIndex;

        pageLeftEl.classList.remove('turning');
        pageRightEl.classList.remove('turning');
      }, 180);
    }

    prevPageBtn.addEventListener('click', () => {
      const step = window.innerWidth <= 720 ? 1 : 2;
      if (currentSpreadIndex <= 0) {
        currentSpreadIndex = -1;
      } else {
        currentSpreadIndex -= step;
      }
      updateAlbum();
    });

    nextPageBtn.addEventListener('click', () => {
      const step = window.innerWidth <= 720 ? 1 : 2;
      if (currentSpreadIndex === -1) {
        currentSpreadIndex = 0;
      } else {
        currentSpreadIndex += step;
      }
      updateAlbum();
    });

    window.addEventListener('resize', () => {
      if (currentSpreadIndex >= 0 && window.innerWidth > 720 && currentSpreadIndex % 2 !== 0) {
        currentSpreadIndex -= 1;
      }
      updateAlbum();
    });

    updateAlbum();
  }

  scatterPolaroids();
});
