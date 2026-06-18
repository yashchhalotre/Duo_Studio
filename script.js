let locoScroll;

function init() {
    gsap.registerPlugin(ScrollTrigger);
    if (window.Draggable) {
        gsap.registerPlugin(Draggable);
    }

    locoScroll = new LocomotiveScroll({
        el: document.querySelector(".main"),
        smooth: true
    });
    locoScroll.on("scroll", ScrollTrigger.update);

    ScrollTrigger.scrollerProxy(".main", {
        scrollTop(value) {
            return arguments.length ? locoScroll.scrollTo(value, 0, 0) : locoScroll.scroll.instance.scroll.y;
        }, // we don't have to define a scrollLeft because we're only scrolling vertically.
        getBoundingClientRect() {
            return { top: 0, left: 0, width: window.innerWidth, height: window.innerHeight };
        },
        pinType: document.querySelector(".main").style.transform ? "transform" : "fixed"
    });

    ScrollTrigger.addEventListener("refresh", () => locoScroll.update());

    ScrollTrigger.refresh();

    gsap.utils.toArray(".section").forEach(function(section) {
        gsap.from(section.querySelector(".section-header"), {
            y: 40,
            opacity: 0,
            duration: 1,
            ease: "power3.out",
            scrollTrigger: {
                trigger: section,
                scroller: ".main",
                start: "top 75%"
            }
        });

        gsap.from(section.querySelectorAll(".project-card, .studio-card, .contact-card, .contact-form"), {
            y: 25,
            opacity: 0,
            duration: 0.9,
            ease: "power3.out",
            stagger: 0.15,
            scrollTrigger: {
                trigger: section,
                scroller: ".main",
                start: "top 70%"
            }
        });
    });
}

init()

var crsr = document.querySelector(".cursor")
var main = document.querySelector(".main")
document.addEventListener("mousemove",function(dets){
    crsr.style.left = dets.x + 20+"px"
    crsr.style.top = dets.y + 20+"px"
})

gsap.from(".page1 h1,.page1 h2", {
    y: 10,
    rotate: 10,
    opacity: 0,
    delay: 0.3,
    duration: 0.7
})
var tl = gsap.timeline({
    scrollTrigger: {
        trigger: ".page1 h1",
        scroller: ".main",
        // markers:true,
        start: "top 27%",
        end: "top 0",
        scrub: 3
    }
})
tl.to(".page1 h1", {
    x: -100,
}, "anim")
tl.to(".page1 h2", {
    x: 100
}, "anim")
tl.to(".page1 video", {
    width: "90%"
}, "anim")

var tl2 = gsap.timeline({
    scrollTrigger: {
        trigger: ".page1 h1",
        scroller: ".main",
        // markers:true,
        start: "top -115%",
        end: "top -120%",
        scrub: 3
    }
})
tl2.to(".main", {
    backgroundColor: "#fff",
})

var tl3 = gsap.timeline({
    scrollTrigger: {
        trigger: ".page1 h1",
        scroller: ".main",
        // markers:true,
        start: "top -280%",
        end: "top -300%",
        scrub: 3
    }
})

tl3.to(".main",{
    backgroundColor:"#0F0D0D"
})


var boxes = document.querySelectorAll(".box")
boxes.forEach(function(elem){
    elem.addEventListener("mouseenter",function(){
        var att = elem.getAttribute("data-image")
        crsr.style.width = "470px"
        crsr.style.height = "370px"
        crsr.style.borderRadius = "0"
        crsr.style.backgroundImage = `url(${att})`
    })
    elem.addEventListener("mouseleave",function(){
        elem.style.backgroundColor = "transparent"
        crsr.style.width = "20px"
        crsr.style.height = "20px"
        crsr.style.borderRadius = "50%"
        crsr.style.backgroundImage = `none`
    })
})

function initSlider() {
    const gallery = document.querySelector(".gallery");
    if (!gallery || !window.Draggable) return;

    gsap.set('.cards li', {xPercent: 400, opacity: 0, scale: 0});

    const spacing = 0.1,
        snapTime = gsap.utils.snap(spacing),
        cards = gsap.utils.toArray('.cards li'),
        animateFunc = element => {
            const tl = gsap.timeline();
            tl.fromTo(element, {scale: 0, opacity: 0}, {scale: 1, opacity: 1, zIndex: 100, duration: 0.5, yoyo: true, repeat: 1, ease: "power1.in", immediateRender: false})
                .fromTo(element, {xPercent: 400}, {xPercent: -400, duration: 1, ease: "none", immediateRender: false}, 0);
            return tl;
        },
        seamlessLoop = buildSeamlessLoop(cards, spacing, animateFunc),
        playhead = {offset: 0},
        wrapTime = gsap.utils.wrap(0, seamlessLoop.duration());

    const updateLoop = () => seamlessLoop.time(wrapTime(playhead.offset));

    const auto = gsap.to(playhead, {
        offset: "+=" + seamlessLoop.duration(),
        duration: 18,
        ease: "none",
        repeat: -1,
        onUpdate: updateLoop
    });

    const goToOffset = offset => {
        const snapped = snapTime(offset);
        gsap.to(playhead, {
            offset: snapped,
            duration: 0.6,
            ease: "power3.inOut",
            onUpdate: updateLoop
        });
    };

    document.querySelector(".next").addEventListener("click", () => {
        auto.pause();
        goToOffset(playhead.offset + spacing);
        auto.restart(true);
    });
    document.querySelector(".prev").addEventListener("click", () => {
        auto.pause();
        goToOffset(playhead.offset - spacing);
        auto.restart(true);
    });

    Draggable.create(".drag-proxy", {
        type: "x",
        trigger: ".cards",
        onPress() {
            this.startOffset = playhead.offset;
            auto.pause();
        },
        onDrag() {
            playhead.offset = this.startOffset + (this.startX - this.x) * 0.001;
            updateLoop();
        },
        onDragEnd() {
            goToOffset(playhead.offset);
            auto.restart(true);
        }
    });
}

initSlider();

function buildSeamlessLoop(items, spacing, animateFunc) {
    let overlap = Math.ceil(1 / spacing),
        startTime = items.length * spacing + 0.5,
        loopTime = (items.length + overlap) * spacing + 1,
        rawSequence = gsap.timeline({paused: true}),
        seamlessLoop = gsap.timeline({
            paused: true,
            repeat: -1,
            onRepeat() {
                this._time === this._dur && (this._tTime += this._dur - 0.01);
            }
        }),
        l = items.length + overlap * 2,
        time, i, index;

    for (i = 0; i < l; i++) {
        index = i % items.length;
        time = i * spacing;
        rawSequence.add(animateFunc(items[index]), time);
        i <= items.length && seamlessLoop.add("label" + i, time);
    }

    rawSequence.time(startTime);
    seamlessLoop.to(rawSequence, {
        time: loopTime,
        duration: loopTime - startTime,
        ease: "none"
    }).fromTo(rawSequence, {time: overlap * spacing + 1}, {
        time: startTime,
        duration: startTime - (overlap * spacing + 1),
        immediateRender: false,
        ease: "none"
    });
    return seamlessLoop;
}

