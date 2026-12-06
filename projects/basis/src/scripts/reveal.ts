if (
  !matchMedia("(prefers-reduced-motion: reduce)").matches &&
  "IntersectionObserver" in window
) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        entry.target.classList.add("entered");
        observer.unobserve(entry.target);
      }
    },
    { threshold: 0.08 },
  );

  document.querySelectorAll("main .section").forEach((section) => {
    if (section.getBoundingClientRect().top > innerHeight + 20)
      observer.observe(section);
  });
}
