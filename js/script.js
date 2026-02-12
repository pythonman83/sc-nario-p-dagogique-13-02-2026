/* ============================================
       JAVASCRIPT INTERACTIF
    ============================================ */

    // ---- SCHEDULE DATA ----
    const schedule = [
        { start: '09:00', end: '10:30', type: 'session', label: 'Introduction au monde Arduino' },
        { start: '10:30', end: '10:45', type: 'pause',   label: 'Pause café' },
        { start: '10:45', end: '12:30', type: 'session', label: 'Tinkercad & Composants' },
        { start: '12:30', end: '13:30', type: 'lunch',   label: 'Pause déjeuner' },
        { start: '13:30', end: '14:30', type: 'session', label: 'Montage du circuit LED' },
        { start: '14:30', end: '14:45', type: 'pause',   label: 'Pause' },
        { start: '14:45', end: '16:00', type: 'session', label: 'Programmation Arduino' },
        { start: '16:00', end: '16:10', type: 'pause',   label: 'Pause' },
        { start: '16:10', end: '17:00', type: 'session', label: 'Communauté & Bilan' }
    ];

    // ---- UTILITY: Time to minutes ----
    function timeToMinutes(t) {
        const [h, m] = t.split(':').map(Number);
        return h * 60 + m;
    }

    // ---- LIVE CLOCK ----
    const clockEl = document.getElementById('liveClock');
    const dateEl = document.getElementById('liveDate');
    const statusEl = document.getElementById('clockStatus');
    const statusTextEl = document.getElementById('clockStatusText');

    const dayNames = ['Dimanche', 'Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi'];
    const monthNames = ['Janvier', 'Février', 'Mars', 'Avril', 'Mai', 'Juin', 'Juillet', 'Août', 'Septembre', 'Octobre', 'Novembre', 'Décembre'];

    function updateClock() {
        const now = new Date();
        const h = String(now.getHours()).padStart(2, '0');
        const m = String(now.getMinutes()).padStart(2, '0');
        const s = String(now.getSeconds()).padStart(2, '0');

        clockEl.textContent = `${h}:${m}`;
        dateEl.textContent = `${dayNames[now.getDay()]} ${now.getDate()} ${monthNames[now.getMonth()]} ${now.getFullYear()}`;

        // Hero date
        const heroDate = document.getElementById('heroDate');
        if (heroDate) {
            heroDate.textContent = `${dayNames[now.getDay()]} ${now.getDate()} ${monthNames[now.getMonth()]} ${now.getFullYear()}`;
        }

        // Current status
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const dayStart = timeToMinutes('09:00');
        const dayEnd = timeToMinutes('17:00');

        let currentItem = null;
        for (const item of schedule) {
            if (currentMinutes >= timeToMinutes(item.start) && currentMinutes < timeToMinutes(item.end)) {
                currentItem = item;
                break;
            }
        }

        statusEl.className = 'clock-status';
        if (currentMinutes < dayStart) {
            statusEl.classList.add('active');
            // Calcul du décompte jusqu'à 9h00
            const target = new Date(now);
            target.setHours(9, 0, 0, 0);
            const diff = target - now;
            if (diff > 0) {
                const hh = String(Math.floor(diff / 3600000)).padStart(2, '0');
                const mm = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
                const ss = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
                statusTextEl.textContent = `La formation commence dans : ${hh}:${mm}:${ss}`;
            } else {
                statusTextEl.textContent = `La formation commence maintenant !`;
            }
        } else if (currentMinutes >= dayEnd) {
            statusEl.classList.add('ended');
            statusTextEl.textContent = 'Formation terminée';
        } else if (currentItem) {
            if (currentItem.type === 'pause' || currentItem.type === 'lunch') {
                statusEl.classList.add('pause');
                statusTextEl.textContent = `${currentItem.label} — reprise à ${currentItem.end}`;
            } else {
                statusEl.classList.add('active');
                const endMin = timeToMinutes(currentItem.end);
                const remaining = endMin - currentMinutes;
                statusTextEl.textContent = `${currentItem.label} — ${remaining} min restantes`;
            }
        }
    }

    setInterval(updateClock, 1000);
    updateClock();

    // ---- PROGRESS BAR ----
    const progressFill = document.getElementById('progressFill');
    const progressLabel = document.getElementById('progressLabel');
    const progressPercent = document.getElementById('progressPercent');

    function updateProgress() {
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const dayStart = timeToMinutes('09:00');
        const dayEnd = timeToMinutes('17:00');

        let percent = 0;
        let label = 'En attente du début de la formation';

        if (currentMinutes < dayStart) {
            percent = 0;
            const target = new Date(now);
            target.setHours(9, 0, 0, 0);
            const diff = target - now;
            if (diff > 0) {
                const hh = String(Math.floor(diff / 3600000)).padStart(2, '0');
                const mm = String(Math.floor((diff % 3600000) / 60000)).padStart(2, '0');
                const ss = String(Math.floor((diff % 60000) / 1000)).padStart(2, '0');
                label = `La formation commence dans : ${hh}:${mm}:${ss}`;
            } else {
                label = 'La formation commence maintenant !';
            }
        } else if (currentMinutes >= dayEnd) {
            percent = 100;
            label = 'Journée de formation terminée !';
        } else {
            percent = Math.round(((currentMinutes - dayStart) / (dayEnd - dayStart)) * 100);
            // Find current block
            let currentItem = null;
            for (const item of schedule) {
                if (currentMinutes >= timeToMinutes(item.start) && currentMinutes < timeToMinutes(item.end)) {
                    currentItem = item;
                    break;
                }
            }
            if (currentItem) {
                label = `En cours : ${currentItem.label}`;
            }
        }

        progressFill.style.width = percent + '%';
        progressLabel.textContent = label;
        progressPercent.textContent = percent + '%';

        // Update aria
        const container = document.querySelector('.progress-container');
        if (container) container.setAttribute('aria-valuenow', percent);
    }

    setInterval(updateProgress, 1000);
    updateProgress();

    // ---- TIMELINE BLOCK STATUS ----
    function updateBlockStatus() {
        const now = new Date();
        const currentMinutes = now.getHours() * 60 + now.getMinutes();
        const blocks = document.querySelectorAll('.timeline-block');

        blocks.forEach(block => {
            const start = block.dataset.start;
            const end = block.dataset.end;
            if (!start || !end) return;

            const startMin = timeToMinutes(start);
            const endMin = timeToMinutes(end);
            const card = block.querySelector('.session-card');

            block.classList.remove('active', 'completed');
            if (card) card.classList.remove('active', 'completed');

            if (currentMinutes >= endMin) {
                block.classList.add('completed');
                if (card) card.classList.add('completed');
            } else if (currentMinutes >= startMin && currentMinutes < endMin) {
                block.classList.add('active');
                if (card) card.classList.add('active');
            }
        });
    }

    setInterval(updateBlockStatus, 10000);
    updateBlockStatus();

    // ---- SCROLL REVEAL ----
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    document.querySelectorAll('.timeline-block').forEach(block => {
        observer.observe(block);
    });

    // ---- NAVBAR SCROLL ----
    const navbar = document.querySelector('nav[role="navigation"]');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 100) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    // ---- ACTIVE NAV LINK ----
    const sections = document.querySelectorAll('section[role="region"]');
    const navLinks = document.querySelectorAll('.nav-link');

    const sectionObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                const id = entry.target.id;
                navLinks.forEach(link => {
                    link.classList.remove('active');
                    if (link.getAttribute('href') === '#' + id) {
                        link.classList.add('active');
                    }
                });
            }
        });
    }, { threshold: 0.3 });

    sections.forEach(s => sectionObserver.observe(s));

    // ---- BACK TO TOP ----
    const backToTop = document.getElementById('backToTop');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 500) {
            backToTop.classList.add('show');
        } else {
            backToTop.classList.remove('show');
        }
    });

    backToTop.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ---- SMOOTH ANCHOR SCROLL ----
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function(e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                const offset = 120;
                const top = target.getBoundingClientRect().top + window.scrollY - offset;
                window.scrollTo({ top, behavior: 'smooth' });
            }
            // Close mobile menu
            const navCollapse = document.getElementById('navMain');
            if (navCollapse && navCollapse.classList.contains('show')) {
                bootstrap.Collapse.getOrCreateInstance(navCollapse).hide();
            }
        });
    });
