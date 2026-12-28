const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const controlsTemplate = document.querySelector('#portfolio-controls');
const player = document.querySelector('.portfolio-player');
const videoFrame = player.querySelector('iframe');
const dialogs = document.querySelectorAll('.portfolio-player, .photo-rates');

function setupPortfolio(section) {
    const feature = section.querySelector('.portfolio-feature');
    const photos = feature.querySelectorAll('img');
    const tiles = Array.from(section.querySelectorAll('.portfolio-tile'));
    const upcoming = Array.from(section.querySelectorAll('.portfolio-tile > [aria-hidden="true"]'));
    const controls = controlsTemplate.content.cloneNode(true);
    const selectors = controls.querySelectorAll('[aria-current]');
    const playback = controls.querySelector('.hero-playback');
    const shuffle = controls.querySelector('.portfolio-shuffle');
    feature.append(controls.querySelector('.hero-controls'));
    section.querySelector('.portfolio-thumbnails').before(shuffle);

    let activeIndex = 0;
    let remainingTiles = [];
    let isVisible = false;
    let isPlaying = !reducedMotion.matches;
    let featureTimer;
    let thumbnailTimer;

    function selectFeature(index) {
        activeIndex = index;
        selectors.forEach((button, position) => {
            photos[position].setAttribute('aria-hidden', String(position !== index));
            button.setAttribute('aria-current', String(position === index));
        });
    }

    function nextThumbnail(tile) {
        // Share one queue so photos and videos can return in a different tile.
        const current = tile.querySelector(':scope > :not([aria-hidden="true"])');
        const next = upcoming.shift();
        current.inert = true;
        current.setAttribute('aria-hidden', 'true');
        upcoming.push(current);

        tile.append(next);
        next.inert = false;
        next.removeAttribute('aria-hidden');
    }

    function shuffleTile() {
        // Give every tile a turn before starting another random round.
        if (!remainingTiles.length) remainingTiles = tiles.slice();
        const index = Math.floor(Math.random() * remainingTiles.length);
        const [tile] = remainingTiles.splice(index, 1);
        if (tile.matches(':focus-within') || tile.querySelector('.portfolio-video:hover')) return;
        nextThumbnail(tile);
    }

    function updatePlayback() {
        clearInterval(featureTimer);
        clearInterval(thumbnailTimer);
        playback.classList.toggle('is-playing', isPlaying);
        playback.setAttribute('aria-label', isPlaying ? 'Diavoorstelling pauzeren' : 'Diavoorstelling afspelen');
        if (!isPlaying || !isVisible || document.querySelector('dialog[open]') || document.hidden) return;

        featureTimer = setInterval(() => selectFeature((activeIndex + 1) % selectors.length), 8000);
        thumbnailTimer = setInterval(shuffleTile, 3000);
    }

    selectors.forEach((button, index) => {
        button.addEventListener('click', () => {
            isPlaying = false;
            updatePlayback();
            selectFeature(index);
        });
    });
    shuffle.addEventListener('click', () => {
        remainingTiles = tiles.slice();
        while (remainingTiles.length) shuffleTile();
        updatePlayback();
    });
    playback.addEventListener('click', () => {
        isPlaying = !isPlaying;
        updatePlayback();
    });
    reducedMotion.addEventListener('change', () => {
        isPlaying = !reducedMotion.matches;
        updatePlayback();
    });
    document.addEventListener('visibilitychange', updatePlayback);
    dialogs.forEach(dialog => dialog.addEventListener('toggle', updatePlayback));

    const observer = new IntersectionObserver(([entry]) => {
        isVisible = entry.isIntersecting;
        updatePlayback();
    });
    observer.observe(section);
}

document.querySelectorAll('.portfolio-container').forEach(setupPortfolio);

document.querySelectorAll('.portfolio-video').forEach(link => {
    link.addEventListener('click', event => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const videoId = new URL(link.href).searchParams.get('v');
        player.querySelector('a').href = link.href;
        videoFrame.src = 'https://www.youtube-nocookie.com/embed/' + videoId + '?autoplay=1';
        player.showModal();
    });
});

document.querySelectorAll('.portfolio-action[aria-controls]').forEach(button => {
    const rates = document.getElementById(button.getAttribute('aria-controls'));
    button.addEventListener('click', () => rates.showModal());
});

dialogs.forEach(dialog => {
    dialog.querySelector('button').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', event => {
        if (event.target === dialog) dialog.close();
    });
});
player.addEventListener('close', () => videoFrame.removeAttribute('src'));
