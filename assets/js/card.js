const cards = Array.from(document.querySelectorAll('#cards > .card'));
let pointer = null;

// Let the border gradient fade out naturally beyond the edge of the card group.
function updateCardGlow() {
    if (!pointer) return;

    const bounds = cards.map(card => card.getBoundingClientRect());
    cards.forEach((card, index) => {
        card.style.setProperty('--mouse-x', (pointer.x - bounds[index].left) + 'px');
        card.style.setProperty('--mouse-y', (pointer.y - bounds[index].top) + 'px');
    });
}

function clearCardGlow() {
    pointer = null;
    for (const card of cards) {
        card.style.removeProperty('--mouse-x');
        card.style.removeProperty('--mouse-y');
    }
}

document.addEventListener('pointermove', event => {
    if (event.pointerType === 'touch') return;
    pointer = { x: event.clientX, y: event.clientY };
    updateCardGlow();
});

document.addEventListener('scroll', updateCardGlow);
document.documentElement.addEventListener('pointerleave', clearCardGlow);
window.addEventListener('blur', clearCardGlow);
