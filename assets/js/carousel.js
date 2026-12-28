const lerp = (f0, f1, t) => (1 - t) * f0 + t * f1
const clamp = (val, min, max) => Math.max(min, Math.min(val, max))

class DragScroll {
    constructor(obj) {
        this.$el = document.querySelector(obj.el)
        this.$wrap = this.$el.querySelector(obj.wrap)
        this.$items = this.$el.querySelectorAll(obj.item)
        this.$bar = this.$el.querySelector(obj.bar)
        this.init()
    }

    init() {
        this.progress = 0
        this.speed = 0
        this.oldX = 0
        this.x = 0
        this.playrate = 0
        //
        this.bindings()
        this.events()
        this.calculate()
        this.raf()
    }

    bindings() {
        [
            'events',
            'calculate',
            'raf',
            'handleWheel',
            'move',
            'raf',
            'handleTouchStart',
            'handleTouchMove',
            'handleTouchEnd'
        ].forEach(i => { this[i] = this[i].bind(this) })
    }

    calculate() {
        this.maxScroll = Math.max(0, this.$wrap.offsetWidth - this.$el.clientWidth)
        this.move()
    }

    handleWheel(e) {
        // this.progress += e.deltaY
        // this.move()
    }

    handleTouchStart(e) {
        if (e.type === 'mousedown') e.preventDefault()
        this.dragging = true
        this.startX = e.clientX ?? e.touches[0].clientX
        this.$el.classList.add('dragging')
    }

    handleTouchMove(e) {
        if (!this.dragging) return false
        const x = e.clientX ?? e.touches[0].clientX
        this.progress += (this.startX - x) * 2.5
        this.startX = x
        this.move()
    }



    handleTouchEnd() {
        this.dragging = false
        this.$el.classList.remove('dragging')
    }

    move() {
        this.progress = clamp(this.progress, 0, this.maxScroll)
    }

    events() {
        const work_content = document.getElementById("work_content")
        window.addEventListener('resize', this.calculate)
        work_content.addEventListener('wheel', this.handleWheel)
        //
        this.$el.addEventListener('touchstart', this.handleTouchStart)
        work_content.addEventListener('touchmove', this.handleTouchMove)
        work_content.addEventListener('touchend', this.handleTouchEnd)
        work_content.addEventListener('touchcancel', this.handleTouchEnd)
        //
        work_content.addEventListener('mousedown', this.handleTouchStart)
        work_content.addEventListener('mousemove', this.handleTouchMove)
        work_content.addEventListener('mouseup', this.handleTouchEnd)
        document.body.addEventListener('mouseleave', this.handleTouchEnd)
    }

    raf() {
        // requestAnimationFrame(this.raf)
        this.x = lerp(this.x, this.progress, 0.12)
        this.playrate = this.maxScroll ? this.x / this.maxScroll : 1
        //
        this.$wrap.style.transform = `translateX(${-this.x}px)`
        this.$bar.style.transform = `scaleX(${.18 + this.playrate * .82})`
        //
        this.speed = Math.min(100, this.oldX - this.x)
        // this.speed = Math.min(20, this.oldX - this.x)
        this.oldX = this.x
        //
        this.scale = lerp(this.scale, this.speed, 0.1)
        this.$items.forEach(i => {
            i.style.transform = `scale(${1 - Math.abs(this.speed) * 0.002})`
            i.querySelector('.VC_work_background').style.transform = `scaleX(${1 + Math.abs(this.speed) * 0.003})`
        })

    }
}


/*--------------------
Instances
--------------------*/
const scroll = new DragScroll({
    el: '.carousel',
    wrap: '.carousel--wrap',
    item: '.VC_carousel',
    bar: '.carousel--progress-bar',
})


/*--------------------
One raf to rule em all
--------------------*/
const raf = () => {
    requestAnimationFrame(raf)
    scroll.raf()
}
raf()
