const ALLOWED_TABS = new Set(['pribadi', 'ringkasan']);
const WA_NUMBER = '6283136156310';
const MAX_NAME_LENGTH = 80;
const MAX_MESSAGE_LENGTH = 800;
const PROFILE_FALLBACK =
    'https://ui-avatars.com/api/?name=Disma+Awaludin&background=1A2530&color=D4AF37&size=256';

const mobileMenuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');
const contactForm = document.getElementById('contact-form');
const profilePhoto = document.getElementById('profile-photo');

function sanitizePlainText(value, maxLength) {
    return String(value ?? '')
        .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
        .replace(/[<>]/g, '')
        .replace(/\r\n?/g, '\n')
        .trim()
        .slice(0, maxLength);
}

function isSafeHttpUrl(value) {
    try {
        const url = new URL(value, window.location.href);
        return url.protocol === 'https:' || url.protocol === 'http:';
    } catch (error) {
        return false;
    }
}

function openExternalUrl(url) {
    if (!isSafeHttpUrl(url)) {
        return;
    }

    const opened = window.open(url, '_blank', 'noopener,noreferrer');
    if (opened) {
        opened.opener = null;
    }
}

if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
        const isHidden = mobileMenu.classList.toggle('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', String(!isHidden));
    });

    document.querySelectorAll('#mobile-menu a').forEach((link) => {
        link.addEventListener('click', () => {
            mobileMenu.classList.add('hidden');
            mobileMenuBtn.setAttribute('aria-expanded', 'false');
        });
    });
}

function switchTab(tabName) {
    if (!ALLOWED_TABS.has(tabName)) {
        return;
    }

    document.querySelectorAll('.tab-content').forEach((content) => {
        content.classList.add('hidden');
    });

    document.querySelectorAll('.tab-btn').forEach((btn) => {
        btn.classList.remove('active');
        btn.classList.add('text-slate-400');
    });

    const content = document.getElementById(`content-${tabName}`);
    const activeBtn = document.getElementById(`tab-${tabName}`);

    if (content) {
        content.classList.remove('hidden');
    }

    if (activeBtn) {
        activeBtn.classList.add('active');
        activeBtn.classList.remove('text-slate-400');
    }
}

document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
        switchTab(btn.dataset.tab);
    });
});

async function copyToClipboard(text) {
    const safeText = sanitizePlainText(text, 200);

    if (!safeText) {
        return;
    }

    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(safeText);
        } else {
            const textarea = document.createElement('textarea');
            textarea.value = safeText;
            textarea.setAttribute('readonly', '');
            textarea.style.position = 'fixed';
            textarea.style.left = '-9999px';
            document.body.appendChild(textarea);
            textarea.select();
            document.execCommand('copy');
            document.body.removeChild(textarea);
        }

        showToast(`Tersalin: ${safeText}`);
    } catch (error) {
        showToast('Gagal menyalin. Salin secara manual.');
    }
}

document.querySelectorAll('[data-copy]').forEach((btn) => {
    btn.addEventListener('click', () => {
        copyToClipboard(btn.dataset.copy);
    });
});

function showToast(msg) {
    const toast = document.getElementById('toast');
    const toastMessage = document.getElementById('toast-message');

    if (!toast || !toastMessage) {
        return;
    }

    toastMessage.textContent = sanitizePlainText(msg, 220);
    toast.classList.remove('translate-y-20', 'opacity-0');

    setTimeout(() => {
        toast.classList.add('translate-y-20', 'opacity-0');
    }, 3000);
}

function handleFormSubmit(event) {
    event.preventDefault();

    const name = sanitizePlainText(document.getElementById('sender-name').value, MAX_NAME_LENGTH);
    const message = sanitizePlainText(
        document.getElementById('sender-message').value,
        MAX_MESSAGE_LENGTH
    );

    if (name.length < 2 || message.length < 5) {
        showToast('Isi nama dan pesan dengan benar.');
        return;
    }

    const encodedText = encodeURIComponent(`Halo Disma, saya ${name}.\n\n${message}`);
    openExternalUrl(`https://wa.me/${WA_NUMBER}?text=${encodedText}`);
}

if (contactForm) {
    contactForm.addEventListener('submit', handleFormSubmit);
}

if (profilePhoto) {
    profilePhoto.addEventListener('error', () => {
        if (profilePhoto.dataset.fallbackApplied === 'true') {
            return;
        }

        profilePhoto.dataset.fallbackApplied = 'true';
        profilePhoto.src = PROFILE_FALLBACK;
    });
}

/* ==========================================
   CERTIFICATE MODAL / LIGHTBOX HANDLER
   ========================================== */
const certModal = document.getElementById('cert-modal');
const certModalImg = document.getElementById('cert-modal-img');
const certModalTitle = document.getElementById('cert-modal-title');
const closeCertModalBtn = document.getElementById('close-cert-modal');

function openCertModal(imgSrc, titleText) {
    if (!certModal || !certModalImg || !certModalTitle) return;

    certModalImg.src = imgSrc;
    certModalImg.alt = titleText || 'Preview Sertifikat';
    certModalTitle.textContent = sanitizePlainText(titleText, 100) || 'Preview Sertifikat';

    certModal.classList.add('active');
    certModal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
}

function closeCertModal() {
    if (!certModal) return;

    certModal.classList.remove('active');
    certModal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';

    setTimeout(() => {
        if (certModalImg) certModalImg.src = '';
    }, 300);
}

document.addEventListener('click', (e) => {
    const btn = e.target.closest('.btn-preview-cert');
    if (btn) {
        const imgSrc = btn.dataset.img;
        const titleText = btn.dataset.title;
        if (imgSrc) {
            openCertModal(imgSrc, titleText);
        }
    }
});

if (closeCertModalBtn) {
    closeCertModalBtn.addEventListener('click', closeCertModal);
}

if (certModal) {
    certModal.addEventListener('click', (e) => {
        if (e.target === certModal) {
            closeCertModal();
        }
    });
}

document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && certModal && certModal.classList.contains('active')) {
        closeCertModal();
    }
});

/* ==========================================
   PARALLAX, REVEAL & PINNED HORIZONTAL SCROLL
   ========================================== */
(function initGlobalScrollEffects() {
    const parallaxElements = document.querySelectorAll('.parallax-el');
    const sectionParallaxElements = document.querySelectorAll('.section-parallax');
    const pinnedSection = document.getElementById('eksperimen');
    const horizontalTrack = document.getElementById('horizontal-track');
    const progressBar = document.getElementById('horizontal-progress');
    const revealElements = document.querySelectorAll('.reveal-on-scroll');
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('section[id]');

    // Intersection Observer untuk animasi muncul halus saat di-scroll
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver(
            (entries) => {
                entries.forEach((entry) => {
                    if (entry.isIntersecting) {
                        entry.target.classList.add('is-visible');
                    }
                });
            },
            { threshold: 0.12 }
        );
        revealElements.forEach((el) => revealObserver.observe(el));
    } else {
        revealElements.forEach((el) => el.classList.add('is-visible'));
    }

    let ticking = false;

    function updateScrollAnimations() {
        const scrollY = window.scrollY;
        const viewportHeight = window.innerHeight;
        const viewportWidth = window.innerWidth;

        // 1. Efek Parallax Global & Hero
        if (viewportWidth >= 768) {
            parallaxElements.forEach((el) => {
                const speed = parseFloat(el.dataset.parallaxSpeed) || 0;
                const yOffset = scrollY * speed;
                el.style.transform = `translate3d(0, ${yOffset}px, 0)`;
            });

            // 2. Efek Parallax Per-Section (Biodata, Keterampilan, Sertifikat)
            sectionParallaxElements.forEach((el) => {
                const rect = el.getBoundingClientRect();
                if (rect.top < viewportHeight && rect.bottom > 0) {
                    const maxShift = parseFloat(el.dataset.sectionParallax) || 0;
                    const elementCenter = rect.top + rect.height / 2;
                    const progressFromCenter = (elementCenter - viewportHeight / 2) / (viewportHeight / 2);
                    const shiftY = progressFromCenter * maxShift;
                    el.style.transform = `translate3d(0, ${shiftY}px, 0)`;
                }
            });
        } else {
            parallaxElements.forEach((el) => {
                el.style.transform = '';
            });
            sectionParallaxElements.forEach((el) => {
                el.style.transform = '';
            });
        }

        // 3. Pinned Section + Horizontal Scroll (#eksperimen)
        if (pinnedSection && horizontalTrack) {
            const rect = pinnedSection.getBoundingClientRect();
            const navbarOffset = 64;
            const totalScrollableDistance = pinnedSection.offsetHeight - (viewportHeight - navbarOffset);

            if (totalScrollableDistance > 0) {
                const scrolledInside = navbarOffset - rect.top;
                const progress = Math.min(Math.max(scrolledInside / totalScrollableDistance, 0), 1);

                const trackParentWidth = horizontalTrack.parentElement.clientWidth;
                const maxTranslateX = Math.max(0, horizontalTrack.scrollWidth - trackParentWidth);

                const currentTranslateX = progress * maxTranslateX;
                horizontalTrack.style.transform = `translate3d(-${currentTranslateX}px, 0, 0)`;

                if (progressBar) {
                    progressBar.style.width = `${progress * 100}%`;
                }
            }
        }

        // 4. Active Nav Link Highlight saat scroll
        let currentSectionId = '';
        sections.forEach((sec) => {
            const top = sec.offsetTop - 120;
            if (scrollY >= top) {
                currentSectionId = sec.getAttribute('id');
            }
        });

        navLinks.forEach((link) => {
            link.classList.remove('active');
            if (link.getAttribute('href') === `#${currentSectionId}`) {
                link.classList.add('active');
            }
        });

        ticking = false;
    }

    function onScrollOrResize() {
        if (!ticking) {
            window.requestAnimationFrame(updateScrollAnimations);
            ticking = true;
        }
    }

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize);
    updateScrollAnimations();
})();

/* ==========================================
   INTERACTIVE CONSTELLATION / PARTICLE NETWORK
   ========================================== */
(function initConstellationNetwork() {
    const canvas = document.getElementById('constellation-canvas');
    if (!canvas) return;

    const ctx = canvas.getContext('2d');

    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const mouse = {
        x: null,
        y: null,
        radius: 150
    };

    window.addEventListener('mousemove', (e) => {
        mouse.x = e.clientX;
        mouse.y = e.clientY;
    });

    window.addEventListener('mouseleave', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('touchmove', (e) => {
        if (e.touches.length > 0) {
            mouse.x = e.touches[0].clientX;
            mouse.y = e.touches[0].clientY;
        }
    });

    window.addEventListener('touchend', () => {
        mouse.x = null;
        mouse.y = null;
    });

    window.addEventListener('resize', () => {
        width = canvas.width = window.innerWidth;
        height = canvas.height = window.innerHeight;
        initParticles();
    });

    class Particle {
        constructor() {
            this.x = Math.random() * width;
            this.y = Math.random() * height;
            this.vx = (Math.random() - 0.5) * 1.2;
            this.vy = (Math.random() - 0.5) * 1.2;
            this.radius = Math.random() * 2 + 1;
        }

        update() {
            this.x += this.vx;
            this.y += this.vy;

            if (this.x < 0 || this.x > width) this.vx *= -1;
            if (this.y < 0 || this.y > height) this.vy *= -1;

            if (mouse.x !== null && mouse.y !== null) {
                const dx = mouse.x - this.x;
                const dy = mouse.y - this.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouse.radius) {
                    const angle = Math.atan2(dy, dx);
                    const force = (mouse.radius - distance) / mouse.radius;
                    this.x -= Math.cos(angle) * force * 1.5;
                    this.y -= Math.sin(angle) * force * 1.5;
                }
            }
        }

        draw() {
            ctx.beginPath();
            ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
            ctx.fillStyle = '#D4AF37';
            ctx.fill();
        }
    }

    let particles = [];

    function initParticles() {
        particles = [];
        const particleCount = Math.floor((width * height) / 10000);
        for (let i = 0; i < Math.min(particleCount, 120); i++) {
            particles.push(new Particle());
        }
    }

    function connectParticles() {
        const maxDistance = 120;

        for (let a = 0; a < particles.length; a++) {
            for (let b = a + 1; b < particles.length; b++) {
                const dx = particles[a].x - particles[b].x;
                const dy = particles[a].y - particles[b].y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < maxDistance) {
                    const opacity = 1 - distance / maxDistance;
                    ctx.strokeStyle = `rgba(212, 175, 55, ${opacity * 0.35})`;
                    ctx.lineWidth = 0.8;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(particles[b].x, particles[b].y);
                    ctx.stroke();
                }
            }

            if (mouse.x !== null && mouse.y !== null) {
                const dx = particles[a].x - mouse.x;
                const dy = particles[a].y - mouse.y;
                const distance = Math.sqrt(dx * dx + dy * dy);

                if (distance < mouse.radius) {
                    const opacity = 1 - distance / mouse.radius;
                    ctx.strokeStyle = `rgba(243, 229, 171, ${opacity * 0.6})`;
                    ctx.lineWidth = 1;
                    ctx.beginPath();
                    ctx.moveTo(particles[a].x, particles[a].y);
                    ctx.lineTo(mouse.x, mouse.y);
                    ctx.stroke();
                }
            }
        }
    }

    function animate() {
        ctx.clearRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
            particles[i].update();
            particles[i].draw();
        }

        connectParticles();
        requestAnimationFrame(animate);
    }

    initParticles();
    animate();
})();