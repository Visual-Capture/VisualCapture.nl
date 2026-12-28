const hero = document.querySelector('.hero-image');
const slides = hero.querySelectorAll('.hero-slides img');
const captions = document.querySelectorAll('.hero-captions');
const controls = document.createElement('div');
controls.className = 'hero-controls';

const slideButtons = Array.from(slides, (slide, index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.setAttribute('aria-label', 'Toon ' + slide.alt);
    button.addEventListener('click', () => {
        setPlaying(false);
        showSlide(index);
    });
    controls.append(button);
    return button;
});

let activeIndex = 0;
let timer;

function showSlide(index) {
    activeIndex = index;
    captions.forEach(caption => {
        caption.querySelector('.is-active').classList.remove('is-active');
        caption.children[index].classList.add('is-active');
    });
    slides.forEach((slide, position) => {
        const isActive = position === index;
        slide.classList.toggle('is-active', isActive);
        slide.setAttribute('aria-hidden', String(!isActive));
        slideButtons[position].setAttribute('aria-current', String(isActive));
    });
}

const playback = document.createElement('button');
playback.type = 'button';
playback.className = 'hero-playback';
playback.addEventListener('click', () => setPlaying(!timer));
controls.append(playback);
hero.append(controls);

function setPlaying(isPlaying) {
    clearInterval(timer);
    timer = null;
    playback.classList.toggle('is-playing', isPlaying);
    playback.setAttribute('aria-label', isPlaying ? 'Diavoorstelling pauzeren' : 'Diavoorstelling afspelen');
    if (isPlaying) {
        timer = setInterval(() => showSlide((activeIndex + 1) % slides.length), 7000);
    }
}

const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
showSlide(0);
setPlaying(!reducedMotion.matches);
reducedMotion.addEventListener('change', () => setPlaying(!reducedMotion.matches));
