if ('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const observer = new IntersectionObserver(entries => {
        for (const entry of entries) {
            if (!entry.isIntersecting) continue;

            observer.unobserve(entry.target);
            entry.target.classList.add('is-revealed');
        }
    });

    document.querySelectorAll('.revealUp, .revealUp1, .revealUp2, .revealUpImg')
        .forEach(element => observer.observe(element));
}
