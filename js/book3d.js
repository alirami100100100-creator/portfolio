// ===================== PORTFOLIO 3D (livre) =====================
const stage = document.querySelector('#book3d');
const fit = stage.querySelector('.book-fit');
const book = stage.querySelector('.book');
const tilt = stage.querySelector('.tilt');
const sheets = [...stage.querySelectorAll('.sheet')];
const faces = [...stage.querySelectorAll('.face')];
const cover = stage.querySelector('#sheet-cover');
const FLIP_TIME = 1100;   // doit correspondre à --flip-time dans book3d.css
const STAGGER = 220;

let flying = 100;
let zTimer;
let bookInView = false;

// adapter la taille du livre à la largeur de l'écran
function fitBook() {
    const available = stage.clientWidth;
    const natural = fit.offsetWidth;
    const fitHeight = (window.innerHeight - 140) / fit.offsetHeight;   // tout le livre visible à l'écran
    const scale = Math.min(1, available / natural, Math.max(fitHeight, 0.5));
    fit.style.transform = `translateX(-50%) scale(${scale})`;
    stage.style.height = fit.offsetHeight * scale + 'px';
}
window.addEventListener('resize', fitBook);
window.addEventListener('load', fitBook);
fitBook();

// numéroter les éléments pour l'apparition en cascade
stage.querySelectorAll('[data-stagger]').forEach(box => {
    [...box.children].forEach((el, i) => el.style.setProperty('--i', i + 1));
});

function setZIndex() {
    sheets.forEach((sheet, i) => {
        sheet.style.zIndex = sheet.classList.contains('turned') ? i + 1 : sheets.length * 2 - i;
    });
}

function syncVisible(addOnly) {
    const turned = sheets.filter(s => s.classList.contains('turned'));
    const firstUnturned = sheets.find(s => !s.classList.contains('turned'));
    const left = turned.length ? turned[turned.length - 1].querySelector('.face.back') : null;
    const right = firstUnturned ? firstUnturned.querySelector('.face.front') : null;

    [left, right].forEach(face => {
        if (face && !face.classList.contains('is-visible')) face.classList.add('is-visible');
    });

    if (!addOnly) {
        faces.forEach(f => { if (f !== left && f !== right) f.classList.remove('is-visible'); });
    }
}

function turnSheet(sheet, toTurned) {
    if (sheet.classList.contains('turned') === toTurned) return;
    sheet.style.zIndex = ++flying;
    sheet.classList.add('flipping');
    sheet.classList.toggle('turned', toTurned);

    setTimeout(() => syncVisible(true), FLIP_TIME * 0.5);
    setTimeout(() => sheet.classList.remove('flipping'), FLIP_TIME);

    clearTimeout(zTimer);
    zTimer = setTimeout(() => { setZIndex(); syncVisible(false); flying = 100; }, FLIP_TIME);
}

function turnMany(list, toTurned) {
    list.forEach((sheet, k) => setTimeout(() => turnSheet(sheet, toTurned), k * STAGGER));
}

setZIndex();

// turn pages when click next or prev button
stage.querySelectorAll('.nav-btn[data-sheet]').forEach(btn => {
    btn.addEventListener('click', () => {
        turnSheet(document.getElementById(btn.dataset.sheet), btn.classList.contains('next'));
    });
});

// contact me button when click
stage.querySelectorAll('.contact-me').forEach(btn => {
    btn.addEventListener('click', e => {
        e.preventDefault();
        turnMany(sheets.slice(1).filter(s => !s.classList.contains('turned')), true);
    });
});

// back profile button when click
stage.querySelectorAll('.back-profile').forEach(btn => {
    btn.addEventListener('click', e => {
        e.preventDefault();
        turnMany(sheets.slice(1).filter(s => s.classList.contains('turned')).reverse(), false);
    });
});

// opening animation : le livre s'ouvre quand on arrive sur la section
function openBook() {
    if (book.classList.contains('open')) return;
    book.classList.add('open');
    turnSheet(cover, true);
}
cover.querySelector('.cover-front').addEventListener('click', openBook);

// fermer le carnet (retour à la couverture)
function closeBook() {
    if (!book.classList.contains('open')) return;
    const turned = sheets.slice(1).filter(s => s.classList.contains('turned')).reverse();
    turnMany(turned, false);
    setTimeout(() => {
        book.classList.remove('open');
        turnSheet(cover, false);
    }, turned.length * STAGGER + (turned.length ? FLIP_TIME * 0.6 : 0));
}
stage.querySelectorAll('.close-book').forEach(btn => btn.addEventListener('click', closeBook));

// sommaire cliquable : aller directement à une page (1 à 4)
// page 1 -> 1 feuille tournée, pages 2-3 -> 2 feuilles, page 4 -> 3 feuilles
function goToPage(page) {
    const target = { 1: 1, 2: 2, 3: 2, 4: 3 }[page];
    const current = sheets.filter(s => s.classList.contains('turned')).length;
    if (target > current) turnMany(sheets.slice(current, target), true);
    if (target < current) turnMany(sheets.slice(target, current).reverse(), false);
}
stage.querySelectorAll('[data-goto]').forEach(li => {
    li.addEventListener('click', () => goToPage(Number(li.dataset.goto)));
});

new IntersectionObserver(entries => {
    entries.forEach(entry => {
        bookInView = entry.isIntersecting;
        if (entry.isIntersecting) setTimeout(openBook, 700);
    });
}, { threshold: 0.4 }).observe(stage);

// clavier (seulement quand le livre est visible) + glisser
function nextPage() {
    const s = sheets.find(s => !s.classList.contains('turned'));
    if (!s) return;
    s === cover ? openBook() : turnSheet(s, true);
}

function prevPage() {
    const turned = sheets.filter(s => s.classList.contains('turned'));
    const s = turned[turned.length - 1];
    if (!s) return;
    s === cover ? closeBook() : turnSheet(s, false);
}

document.addEventListener('keydown', e => {
    if (!bookInView || e.target.matches('input, textarea')) return;
    if (e.key === 'ArrowRight') nextPage();
    if (e.key === 'ArrowLeft') prevPage();
});

let touchX = null;
stage.addEventListener('touchstart', e => { touchX = e.touches[0].clientX; }, { passive: true });
stage.addEventListener('touchend', e => {
    if (touchX === null) return;
    const dx = e.changedTouches[0].clientX - touchX;
    if (Math.abs(dx) > 50) dx < 0 ? nextPage() : prevPage();
    touchX = null;
});

// le livre suit légèrement la souris (effet 3D)
if (window.matchMedia('(hover: hover)').matches) {
    stage.addEventListener('mousemove', e => {
        const r = stage.getBoundingClientRect();
        const rx = ((e.clientY - r.top) / r.height - 0.5) * -6;
        const ry = ((e.clientX - r.left) / r.width - 0.5) * 8;
        tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg)`;
    });
    stage.addEventListener('mouseleave', () => { tilt.style.transform = ''; });
}

// métiers qui s'écrivent tout seuls (page profil du livre)
const typed = stage.querySelector('.typed');
if (typed) {
    const roles = typed.dataset.roles.split(',').map(r => r.trim()).filter(Boolean);
    let r = 0, c = 0, deleting = false;
    (function tick() {
        const word = roles[r];
        typed.textContent = word.slice(0, c);
        if (!deleting && c < word.length) { c++; setTimeout(tick, 85); }
        else if (!deleting) { deleting = true; setTimeout(tick, 1600); }
        else if (c > 0) { c--; setTimeout(tick, 40); }
        else { deleting = false; r = (r + 1) % roles.length; setTimeout(tick, 350); }
    })();
}

// formulaire du livre
const bookForm = stage.querySelector('.contact-box');
if (bookForm) bookForm.addEventListener('submit', e => {
    if (bookForm.action.includes('VOTRE_ID')) {
        e.preventDefault();
        alert('Formulaire pas encore configuré : remplacez VOTRE_ID dans index.html (voir formspree.io).');
    }
});

// image de remplacement si une image manque dans le dossier images/ (tout le site)
function placeholder(label) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="480">
        <rect width="100%" height="100%" fill="#1c1c1f"/>
        <text x="50%" y="50%" font-family="Georgia, serif" font-size="40" font-style="italic"
              fill="#e11d2e" text-anchor="middle" dominant-baseline="middle">${label}</text></svg>`;
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}

document.querySelectorAll('img[data-placeholder]').forEach(img => {
    const fallback = () => { img.onerror = null; img.src = placeholder(img.dataset.placeholder); };
    img.onerror = fallback;
    if (img.complete && img.naturalWidth === 0) fallback();
});
