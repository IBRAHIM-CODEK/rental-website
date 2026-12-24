// ---------------------------------------------------------------------
// The bottom of every page: the brand, the main links and the small
// print every page needs (prices, time zone).
// ---------------------------------------------------------------------
import { useEffect, useRef } from "react";
import { EASE_OUT, motionAllowed } from "@/lib/lightMotion";
import { Link } from "@tanstack/react-router";
import { LEGAL_PAGES } from "@/features/legal/legalPages";

// Worked out once when the website loads.
const THIS_YEAR = new Date().getFullYear();

export function SiteFooter() {
  const scope = useRef<HTMLElement>(null);

  // The giant wordmark's letters rise from behind the footer's bottom
  // edge each time it comes into view (and drop back out of sight once
  // it's below the screen again, ready for next time). The footer is on
  // every page and pages change height, so this watches the wordmark
  // itself (IntersectionObserver) instead of a scroll position.
  useEffect(() => {
    const wordmark = scope.current?.querySelector("[data-wordmark]");
    if (!wordmark || !motionAllowed()) {
      return;
    }
    const letters = Array.from(wordmark.querySelectorAll<HTMLElement>("[data-wordmark-letter]"));
    const hide = () => letters.forEach((letter) => (letter.style.translate = "0 100%"));
    hide();
    const watcher = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          letters.forEach((letter, index) => {
            letter.style.translate = "0 0";
            letter.animate([{ translate: "0 100%" }, { translate: "0 0" }], {
              duration: 1100,
              delay: index * 80,
              easing: EASE_OUT,
              fill: "backwards",
            });
          });
          return;
        }
        if (entry.boundingClientRect.top > 0) {
          hide();
        }
      },
      { threshold: 0.25 },
    );
    watcher.observe(wordmark);
    return () => {
      watcher.disconnect();
      letters.forEach((letter) => (letter.style.translate = ""));
    };
  }, []);

  return (
    <footer ref={scope} className="mt-20 overflow-hidden border-t print:hidden">
      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <img src="/favicon.png" alt="" className="size-7" />
            <span className="font-semibold">Flux</span>
          </div>
          <p className="text-sm text-muted-foreground">
            Car rental across Australia. Book online, pick up at the branch.
          </p>
        </div>
        <nav aria-label="Footer" className="flex flex-col gap-2 text-sm">
          <Link to="/cars" className="text-muted-foreground hover:text-foreground">
            Find a car
          </Link>
          <Link to="/branches" className="text-muted-foreground hover:text-foreground">
            Branches and opening hours
          </Link>
          <Link to="/account/help" className="text-muted-foreground hover:text-foreground">
            Help and questions
          </Link>
          <Link to="/legal" className="text-muted-foreground hover:text-foreground">
            Legal and policies
          </Link>
        </nav>
        {/* The legal pages, from the same list as the /legal page. */}
        <nav aria-label="Legal" className="flex flex-col gap-2 text-sm">
          {LEGAL_PAGES.map((page) => (
            <Link key={page.to} to={page.to} className="text-muted-foreground hover:text-foreground">
              {page.title}
            </Link>
          ))}
        </nav>
        <div className="flex flex-col gap-2 text-sm text-muted-foreground">
          <p>Prices are in Australian dollars and include GST.</p>
          <p>All pickup and return times are Sydney time.</p>
          <p>© {THIS_YEAR} Flux</p>
        </div>
      </div>

      {/* The brand, set as wide as the page, filled with the night-road
          photo. Decoration: the name is already in the footer above. */}
      <div
        data-wordmark
        aria-hidden="true"
        className="flex justify-center overflow-hidden bg-[url(/images/home/road-stars-1280.webp)] bg-cover bg-clip-text bg-[position:50%_40%] px-2 text-transparent select-none"
      >
        {Array.from("Flux").map((letter, index) => (
          <span
            key={index}
            data-wordmark-letter
            className="block text-[clamp(7rem,34vw,30rem)] leading-[0.78] font-semibold tracking-[-0.06em]"
          >
            {letter}
          </span>
        ))}
      </div>
    </footer>
  );
}
