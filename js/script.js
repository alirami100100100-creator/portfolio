// toggle icon navbar
const menuIcon = document.querySelector('#menu-icon');
const navbar = document.querySelector('.navbar');

menuIcon.onclick = () => {
    menuIcon.classList.toggle('bx-x');
    navbar.classList.toggle('active');
};

// scroll sections
const sections = document.querySelectorAll('section');
const navLinks = document.querySelectorAll('header nav a');
const header = document.querySelector('.header');
const footer = document.querySelector('.footer');

function onScroll() {
    const top = window.scrollY;

    sections.forEach(sec => {
        const offset = sec.offsetTop - 150;
        const height = sec.offsetHeight;
        const id = sec.getAttribute('id');

        if (top >= offset && top < offset + height) {
            navLinks.forEach(link => link.classList.remove('active'));
            const link = document.querySelector(`header nav a[href*="${id}"]`);
            if (link) link.classList.add('active');
        }
    });

    // sticky header
    header.classList.toggle('sticky', top > 100);

    // animation footer on scroll
    const atBottom = window.innerHeight + top >= document.scrollingElement.scrollHeight - 5;
    footer.classList.toggle('show-animate', atBottom);
}

window.addEventListener('scroll', onScroll);
onScroll();

// remove toggle icon and navbar when click navbar links (scroll)
navLinks.forEach(link => link.addEventListener('click', () => {
    menuIcon.classList.remove('bx-x');
    navbar.classList.remove('active');
}));

// animation des sections quand elles apparaissent à l'écran
const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
        if (entry.isIntersecting) entry.target.classList.add('show-animate');
    });
}, { threshold: 0.15 });

sections.forEach(sec => observer.observe(sec));

// formulaire : message tant que Formspree n'est pas configuré
const contactForm = document.querySelector('#contact-form');
contactForm.addEventListener('submit', e => {
    if (contactForm.action.includes('VOTRE_ID')) {
        e.preventDefault();
        alert('Formulaire pas encore configuré : remplacez VOTRE_ID dans index.html (voir formspree.io).');
    }
});
