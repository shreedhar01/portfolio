// Apply the saved choice before the first paint.
try {
    if (localStorage.getItem("theme") === "light") {
        document.documentElement.dataset.theme = "light";
    }
} catch {
    // Private browsing can disable storage.
}
