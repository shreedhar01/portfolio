const PHONE = "9779866141911";
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const still = () => reducedMotion.matches || document.documentElement.classList.contains("paused");
const byId = (id) => document.getElementById(id);

const openWhatsApp = (message) => {
    window.open(`https://wa.me/${PHONE}?text=${encodeURIComponent(message)}`, "_blank", "noopener");
};

/* Headline: swap "website" and "app". */
{
    const hero = document.querySelector(".hero");
    const words = [...hero.querySelectorAll(".word")];

    let heroVisible = true;

    new IntersectionObserver(([entry]) => {
        heroVisible = entry.isIntersecting;
    }).observe(hero);

    setInterval(() => {
        if (still() || document.hidden || !heroVisible) return;
        const next = words.find((word) => word.dataset.word !== hero.dataset.word);
        for (const word of words) {
            word.classList.toggle("enter", word === next);
            word.classList.toggle("leave", word !== next);
        }
        hero.dataset.word = next.dataset.word;
    }, 2600);
}

/* ShroudChat: replay a recorded chat while it is on screen. Times are in seconds and follow the real app. */
{
    const LENGTH = 27.6;
    const FINISHED = 27;
    const part = Object.fromEntries(
        [...document.querySelectorAll("[data-chat]")].map((el) => [el.dataset.chat, el])
    );
    const box = document.querySelector(".chat-box");
    const replies = [
        { el: part.reply1, text: part.reply1.textContent, from: 3.6, to: 7 },
        { el: part.reply2, text: part.reply2.textContent, from: 15.6, to: 18.9 }
    ];
    let timer;

    const show = (time) => {
        for (const { el, text, from, to } of replies) {
            const progress = Math.min(1, Math.max(0, (time - from) / (to - from)));
            el.textContent = text.slice(0, Math.round(text.length * progress));
            el.hidden = !el.textContent;
        }
        const secondSent = time > 13.7;
        part.speed1.hidden = time <= 7.1;
        part.sent2.hidden = !secondSent;
        part.speed2.hidden = time <= 19;
        part.wait.hidden = !(part.reply1.hidden || (secondSent && part.reply2.hidden));

        let state = "empty";
        if (time > 10 && time <= 11.9) state = "listening";
        else if (time > 11.9 && !secondSent) state = "typed";
        box.dataset.state = state;
        part.box.textContent = { empty: "Message", listening: "Listening…", typed: "What are you doing?" }[state];
    };

    const stop = () => {
        clearInterval(timer);
        show(FINISHED);
    };

    const play = () => {
        stop();
        if (still()) return;
        const started = performance.now();
        const tick = () => show(((performance.now() - started) / 1000) % LENGTH);
        tick();
        timer = setInterval(tick, 90);
    };

    let onScreen = false;
    const refresh = () => (onScreen ? play() : stop());
    new IntersectionObserver(([entry]) => {
        onScreen = entry.isIntersecting;
        refresh();
    }, { threshold: 0.35 }).observe(document.querySelector(".phone"));
    addEventListener("motionchange", refresh);
}

/* Pause button in the hero: stops the headline, the chat and the flags. */
{
    const button = byId("motion");
    button.hidden = reducedMotion.matches;
    button.addEventListener("click", () => {
        const paused = document.documentElement.classList.toggle("paused");
        button.setAttribute("aria-pressed", paused);
        dispatchEvent(new Event("motionchange"));
    });
}

/* About: cross out "Agency" and "Middleman" once, when they come into view. */
if (!reducedMotion.matches) {
    const lines = byId("just-me");
    lines.classList.add("waiting");
    new IntersectionObserver(([entry], observer) => {
        if (!entry.isIntersecting) return;
        lines.classList.remove("waiting");
        observer.disconnect();
    }, { threshold: 0.8 }).observe(lines);
}

/* Work slider: endless, with a neighbour showing on each side. */
{
    const stage = document.querySelector(".stage");
    const slides = [...stage.querySelectorAll(".slide")];
    const count = slides.length;
    const wrap = (value, lowest) => ((((value - lowest) % count) + count) % count) + lowest;
    let current = 0;

    // Put the spare slide on the side we are moving towards, out of sight.
    const arrange = (step) => {
        const lowest = step > 0 ? -1 : 2 - count;
        const positions = slides.map((_, index) => wrap(index - current, lowest));
        slides.forEach((slide, index) => {
            if (Number(slide.style.getPropertyValue("--pos")) === positions[index]) return;
            slide.classList.add("jump");
            slide.style.setProperty("--pos", positions[index]);
        });
        stage.getBoundingClientRect(); // Apply the jump before animating.
        for (const slide of slides) slide.classList.remove("jump");
        return positions;
    };

    const move = (step) => {
        const positions = arrange(step);
        current = wrap(current + step, 0);
        stage.classList.remove("dragging");
        stage.style.setProperty("--drag", "0px");
        slides.forEach((slide, index) => {
            slide.style.setProperty("--pos", positions[index] - step);
            slide.inert = index !== current;
        });
        byId("slide-number").textContent = current + 1;
        byId("slide-name").textContent = slides[current].querySelector("h3").textContent;
    };

    document.querySelector(".stage-controls").hidden = false;
    byId("slide-next").addEventListener("click", () => move(1));
    byId("slide-prev").addEventListener("click", () => move(-1));

    // Drag with a mouse or finger. Clicking a neighbour brings it to the middle.
    let drag = null;
    let blockClick = false;

    stage.addEventListener("dragstart", (event) => event.preventDefault());

    stage.addEventListener("pointerdown", (event) => {
        blockClick = false;
        if (!event.isPrimary || event.button !== 0 || event.target.closest("input, button")) return;
        const onScrollbar = event.target.matches(".screen") && event.offsetX > event.target.clientWidth;
        if (!onScrollbar) drag = { x: event.clientX, y: event.clientY, side: 0 };
    });

    stage.addEventListener("pointermove", (event) => {
        if (!drag) return;
        const x = event.clientX - drag.x;
        if (!drag.side) {
            if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(event.clientY - drag.y)) return;
            stage.setPointerCapture(event.pointerId);
            stage.classList.add("dragging");
        }
        const side = x < 0 ? 1 : -1;
        if (side !== drag.side) arrange(side);
        drag.side = side;
        const limit = slides[current].offsetWidth;
        stage.style.setProperty("--drag", `${Math.max(-limit, Math.min(limit, x))}px`);
    });

    stage.addEventListener("pointerup", (event) => {
        if (!drag) return;
        const { x, side } = drag;
        drag = null;
        if (side) {
            blockClick = true;
            const far = Math.abs(event.clientX - x) > Math.min(110, slides[current].offsetWidth * 0.15);
            if (far) move(side);
            else settle();
            return;
        }
        const middle = slides[current].getBoundingClientRect();
        if (event.clientY > middle.bottom) return;
        if (event.clientX < middle.left) move(-1);
        else if (event.clientX > middle.right) move(1);
    });

    const settle = () => {
        drag = null;
        stage.classList.remove("dragging");
        stage.style.setProperty("--drag", "0px");
    };
    stage.addEventListener("pointercancel", settle);

    // Letting go after a drag shouldn't open the website under the pointer.
    stage.addEventListener("click", (event) => {
        if (!blockClick) return;
        blockClick = false;
        event.preventDefault();
        event.stopPropagation();
    }, true);

    // Sideways trackpad swipe, or Shift and the mouse wheel: one slide per swipe.
    let swiped = 0;
    let swipeEnd;
    stage.addEventListener("wheel", (event) => {
        const x = event.deltaX || (event.shiftKey ? event.deltaY : 0);
        if (Math.abs(x) <= Math.abs(event.shiftKey ? 0 : event.deltaY)) return;
        event.preventDefault(); // Otherwise the browser may go back a page.
        clearTimeout(swipeEnd);
        swipeEnd = setTimeout(() => { swiped = 0; }, 160);
        if (Math.abs(swiped) >= 40) return;
        swiped += x;
        if (Math.abs(swiped) >= 40) move(swiped > 0 ? 1 : -1);
    }, { passive: false });

    for (const screen of stage.querySelectorAll(".screen")) {
        screen.addEventListener("scroll", () => {
            screen.classList.toggle("scrolled", screen.scrollTop > 20);
        }, { passive: true });
    }
}

/* Scrolling the page lifts the sun and, on touch screens, scrolls the websites in the slider. */
{
    const touch = matchMedia("(hover: none)");
    const screens = [...document.querySelectorAll(".screen")];
    const next = document.querySelector(".next");
    const sun = document.querySelector(".sun");
    const clamp = (value) => Math.min(1, Math.max(0, value));
    let queued = false;

    const update = () => {
        queued = false;
        if (still()) return;
        if (touch.matches) {
            for (const screen of screens) {
                if (screen.classList.contains("free")) continue;
                const box = screen.getBoundingClientRect();
                const progress = clamp((innerHeight * 0.1 - box.top) / box.height);
                screen.scrollTop = progress * box.height * 1.5;
            }
        }
        const left = next.getBoundingClientRect().bottom - innerHeight;
        sun.style.setProperty("--sunrise", `${clamp(left / (innerHeight * 0.8)) * 190}px`);
    };

    // On touch screens a button hands the scrolling over, so a passing finger isn't trapped.
    for (const button of document.querySelectorAll(".explore")) {
        button.hidden = false;
        button.addEventListener("click", () => {
            const free = button.parentElement.querySelector(".screen").classList.toggle("free");
            button.textContent = free ? "Done" : "Scroll this page";
        });
    }

    const queue = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(update);
    };

    addEventListener("scroll", queue, { passive: true });
    addEventListener("resize", queue);
    update();
}

/* Floating button: hidden beside the other buttons it would repeat or cover. */
{
    const button = document.querySelector(".floating");
    const covered = new Set();
    const observer = new IntersectionObserver((entries) => {
        for (const { target, isIntersecting } of entries) {
            if (isIntersecting) covered.add(target);
            else covered.delete(target);
        }
        button.inert = covered.size > 0;
    }, { rootMargin: "0px 0px -15% 0px" });
    observer.observe(document.querySelector(".hero-copy"));
    observer.observe(document.querySelector(".stage"));
    observer.observe(document.querySelector(".services"));
    observer.observe(document.querySelector(".about"));
    observer.observe(document.querySelector(".plans"));
    observer.observe(document.querySelector(".questions"));
    observer.observe(document.querySelector(".next"));
}

/* Business name boxes, in the slider and at the end of the page. Both show the same name,
   and sending either one opens WhatsApp with it. */
{
    const forms = [...document.querySelectorAll(".biz-form")];
    const inputs = forms.map((form) => form.querySelector("[type=text]"));

    const show = (typed) => {
        const name = typed.trim();
        const size = name.length > 20 ? "longest" : name.length > 14 ? "long" : "";

        byId("biz-title").textContent = name || "Your business";
        byId("biz-title").dataset.size = size;

        byId("slide-title").textContent = name || "This one could be";
        byId("slide-title").dataset.size = size;
        byId("slide-tagline").textContent = name ? "looks good here." : "yours.";
        // Only for show. It doesn't check whether the domain is free.
        const address = name.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "");
        byId("slide-address").textContent = `${address || "yourbusiness"}.com`;
    };

    forms.forEach((form, index) => {
        const input = inputs[index];
        const kind = () => form.elements.kind?.value ?? "a website";
        input.addEventListener("input", () => {
            for (const other of inputs) if (other !== input) other.value = input.value;
            show(input.value);
        });
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            openWhatsApp(`Hello, I would like ${kind()} for ${input.value.trim() || "my business"}.`);
        });
    });

    // The browser may restore typed text after a reload.
    const restored = inputs.find((input) => input.value)?.value ?? "";
    for (const input of inputs) input.value = restored;
    show(restored);
}
