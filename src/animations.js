if (window.gsap && window.ScrollTrigger) {
    gsap.registerPlugin(ScrollTrigger);

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", startAnimations);
}

function startAnimations() {
    gsap.from(".photo-frame", {
        x: "100vw",
        y: "-35vh",
        duration: 1.2,
        ease: "power3.out",
        clearProps: "transform"
    });

    const thread = document.querySelector(".thread path");
    const length = thread.getTotalLength();

    gsap.set(thread, {
        strokeDasharray: length,
        strokeDashoffset: length
    });

    gsap.to(thread, {
        strokeDashoffset: 0,
        ease: "none",
        scrollTrigger: {
            trigger: ".thread",
            start: "clamp(top 95%)",
            end: "top 35%",
            scrub: true
        }
    });

    gsap.from("#how li", {
        opacity: 0,
        y: 30,
        duration: 0.55,
        stagger: 0.25,
        ease: "power2.out",
        scrollTrigger: {
            trigger: "#how ol",
            start: "top 85%",
            once: true
        }
    });
}
