const root = document.documentElement;
const themeToggle = document.querySelector(".theme-toggle");

function syncThemeToggle() {
    const nextTheme = root.dataset.theme === "light" ? "dark" : "light";
    themeToggle.setAttribute("aria-label", `Switch to ${nextTheme} theme`);
}

syncThemeToggle();
themeToggle.hidden = false;
themeToggle.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "light" ? "dark" : "light";
    syncThemeToggle();
    try {
        localStorage.setItem("theme", root.dataset.theme);
    } catch {
        // The current choice remains active for this page.
    }
});

const header = document.querySelector(".site-header");
const menuToggle = document.querySelector(".menu-toggle");
const links = [...document.querySelectorAll(".navigation a")];
const sections = links.map(link => document.querySelector(link.hash));

function closeMenu() {
    menuToggle.setAttribute("aria-expanded", "false");
}

menuToggle.hidden = false;
menuToggle.addEventListener("click", () => {
    const open = menuToggle.getAttribute("aria-expanded") === "true";
    menuToggle.setAttribute("aria-expanded", String(!open));
});
document.addEventListener("click", event => {
    if (!menuToggle.contains(event.target)) closeMenu();
});
document.addEventListener("focusin", event => {
    if (!header.contains(event.target)) closeMenu();
});
document.addEventListener("keydown", event => {
    if (event.key === "Escape" && menuToggle.getAttribute("aria-expanded") === "true") {
        closeMenu();
        menuToggle.focus();
    }
});

let activeLink;

function trackSection() {
    const atEnd = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
    const marker = header.offsetHeight + window.innerHeight * 0.2;
    let current = sections.findLastIndex(section => section.getBoundingClientRect().top <= marker);

    // On tall screens both final sections can fit at the bottom of the page.
    if (atEnd) {
        const target = links.findIndex(link => link.hash === location.hash);
        current = target >= 0 && sections[target].getBoundingClientRect().top >= header.offsetHeight - 2
            ? target : links.length - 1;
    }

    if (activeLink === links[current]) return;
    activeLink?.removeAttribute("aria-current");
    activeLink = links[current];
    activeLink?.setAttribute("aria-current", "location");
}

trackSection();
window.addEventListener("scroll", trackSection, { passive: true });
window.addEventListener("resize", trackSection);
window.addEventListener("hashchange", trackSection);

const clock = document.querySelector(".clock");
const nepalTime = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Kathmandu",
    hour: "2-digit",
    minute: "2-digit",
});

function updateClock() {
    clock.textContent = nepalTime.format(new Date()) + " NPT";
}

clock.hidden = false;
updateClock();
setInterval(updateClock, 10000);

const activity = document.querySelector(".activity");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

function setMotion(running) {
    root.classList.toggle("running", running);
    const label = running ? "Pause background animation" : "Play background animation";
    activity.setAttribute("aria-label", label);
    activity.title = label;
}

setMotion(!reduceMotion.matches);
activity.hidden = false;
activity.addEventListener("click", () => setMotion(!root.classList.contains("running")));
reduceMotion.addEventListener("change", () => setMotion(!reduceMotion.matches));

// Both endpoints of each curve line up with word positions in the SVG viewBox.
const map = document.querySelector(".attention-map");
const words = [...map.querySelectorAll("button")];
const positions = new Map(words.map(word => [Number(word.style.getPropertyValue("--x")), word]));
const arcs = Array.from(map.querySelectorAll("path"), path => ({
    path,
    start: positions.get(Math.round(path.getPointAtLength(0).x)),
    end: positions.get(Math.round(path.getPointAtLength(path.getTotalLength()).x)),
}));
const hint = document.querySelector(".hint");
const statusText = map.querySelector('[role="status"]');
let pinnedWord;

function trace(word) {
    map.classList.toggle("isolated", Boolean(word));
    for (const arc of arcs) {
        arc.path.classList.toggle("related", arc.start === word || arc.end === word);
    }
    for (const button of words) {
        button.classList.toggle("selected", button === word);
    }
}

function pin(word) {
    pinnedWord = word;
    const neighbors = new Set();
    for (const { start, end } of arcs) {
        if (start === word) neighbors.add(end);
        if (end === word) neighbors.add(start);
    }
    const connected = words.filter(button => neighbors.has(button)).map(button => button.textContent);
    statusText.textContent = word ? `“${word.textContent}” connects to ${connected.join(", ")}` : "Showing all connections.";
    for (const button of words) {
        button.setAttribute("aria-pressed", String(word === button));
    }
    hint.querySelector("span").textContent = word ? "Select again to reset" : "Select a word";
    trace(word);
}

hint.hidden = false;
for (const word of words) {
    word.disabled = false;
    word.setAttribute("aria-pressed", "false");
    word.addEventListener("click", () => pin(pinnedWord === word ? null : word));
    word.addEventListener("pointerenter", event => {
        if (event.pointerType === "mouse" && !pinnedWord) trace(word);
    });
    word.addEventListener("pointerleave", () => trace(pinnedWord));
    word.addEventListener("focus", () => {
        if (word.matches(":focus-visible") && !pinnedWord) trace(word);
    });
    word.addEventListener("blur", () => trace(pinnedWord));
}
map.addEventListener("keydown", event => {
    if (event.key === "Escape") pin(null);
});
