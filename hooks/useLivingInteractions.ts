"use client";

import { useEffect } from "react";
import type { RefObject } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

function splitIntoWordsAndChars(root: HTMLElement) {
  const originalHTML = root.innerHTML;
  const originalAriaLabel = root.getAttribute("aria-label");

  if (!originalAriaLabel) {
    root.setAttribute("aria-label", (root.textContent || "").trim());
  }

  const words: HTMLElement[] = [];
  const chars: HTMLElement[] = [];

  const walk = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent || "";
        if (!text) continue;
        const frag = document.createDocumentFragment();
        const tokens = text.split(/(\s+)/);

        for (const token of tokens) {
          if (!token) continue;
          if (/^\s+$/.test(token)) {
            frag.appendChild(document.createTextNode(token));
          } else {
            const wordSpan = document.createElement("span");
            wordSpan.style.display = "inline-block";
            wordSpan.style.whiteSpace = "nowrap";

            for (const ch of Array.from(token)) {
              const charSpan = document.createElement("span");
              charSpan.className = "magic-letter";
              charSpan.style.display = "inline-block";
              charSpan.setAttribute("aria-hidden", "true");
              charSpan.textContent = ch;
              wordSpan.appendChild(charSpan);
              chars.push(charSpan);
            }

            words.push(wordSpan);
            frag.appendChild(wordSpan);
          }
        }
        node.replaceChild(frag, child);
      } else if (
        child.nodeType === Node.ELEMENT_NODE &&
        !(child instanceof SVGElement) &&
        (child as HTMLElement).tagName !== "BR"
      ) {
        walk(child);
      }
    }
  };

  walk(root);

  return {
    words,
    chars,
    revert: () => {
      root.innerHTML = originalHTML;
      if (originalAriaLabel === null) {
        root.removeAttribute("aria-label");
      } else {
        root.setAttribute("aria-label", originalAriaLabel);
      }
    },
  };
}

export function useLivingInteractions(
  rootRef: RefObject<HTMLElement | null>,
  paused: boolean
) {
  useEffect(() => {
    const root = rootRef.current;
    if (!root || paused) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    gsap.registerPlugin(ScrollTrigger);

    let cancelled = false;
    const cleanups: (() => void)[] = [];
    const isFinePointer = window.matchMedia("(pointer: fine)").matches;

    // 1. Kinetic hover words ([data-kinetic]) + scroll word reveal ([data-scroll-type])
    document.fonts.ready.then(() => {
      if (cancelled) return;

      root.querySelectorAll<HTMLElement>("[data-kinetic]").forEach((el) => {
        if (!isFinePointer && !el.hasAttribute("data-scroll-type")) return;

        const split = splitIntoWordsAndChars(el);
        cleanups.push(() => {
          gsap.killTweensOf(split.chars);
          split.revert();
        });

        if (el.hasAttribute("data-scroll-type") && split.words.length) {
          const tween = gsap.fromTo(
            split.words,
            { opacity: 0.18 },
            {
              opacity: 1,
              stagger: 0.1,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top 85%",
                end: "bottom 55%",
                scrub: 0.5,
              },
            }
          );
          cleanups.push(() => {
            tween.scrollTrigger?.kill();
            tween.revert();
          });
        }

        if (!isFinePointer) return;

        let centers: number[] = [];
        const onEnter = () => {
          centers = split.chars.map((c) => {
            const r = c.getBoundingClientRect();
            return r.left + r.width / 2;
          });
        };
        const onMove = (e: PointerEvent) => {
          split.chars.forEach((c, i) => {
            const dx = e.clientX - centers[i];
            const a = Math.exp(-(dx * dx) / 10000);
            gsap.to(c, {
              y: -(19 * a),
              rotation: a * dx * 0.08,
              color: a > 0.5 ? "#8170df" : "",
              duration: 0.55,
              ease: "power3.out",
              overwrite: true,
            });
          });
        };
        const onLeave = () => {
          gsap.to(split.chars, {
            y: 0,
            rotation: 0,
            clearProps: "color",
            duration: 0.8,
            ease: "elastic.out(1, 0.5)",
            overwrite: true,
          });
        };

        el.addEventListener("pointerenter", onEnter);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("pointerenter", onEnter);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
        });
      });
    });

    if (isFinePointer) {
      // 2. Magnetic links & buttons
      root.querySelectorAll<HTMLElement>("a, button").forEach((el) => {
        if (
          el.matches("[data-project-card], [data-portrait-hit], [data-field-hit]")
        ) {
          return;
        }
        let rect: DOMRect | null = null;
        const onEnter = () => {
          rect = el.getBoundingClientRect();
        };
        const onMove = (e: PointerEvent) => {
          if (!rect) return;
          gsap.to(el, {
            x: (e.clientX - rect.left - rect.width / 2) * 0.16,
            y: (e.clientY - rect.top - rect.height / 2) * 0.2,
            duration: 0.5,
            ease: "power3.out",
            overwrite: "auto",
          });
        };
        const onLeave = () => {
          gsap.to(el, {
            x: 0,
            y: 0,
            duration: 0.8,
            ease: "elastic.out(1, 0.45)",
            overwrite: "auto",
          });
        };

        el.addEventListener("pointerenter", onEnter);
        el.addEventListener("pointermove", onMove);
        el.addEventListener("pointerleave", onLeave);
        cleanups.push(() => {
          el.removeEventListener("pointerenter", onEnter);
          el.removeEventListener("pointermove", onMove);
          el.removeEventListener("pointerleave", onLeave);
          gsap.killTweensOf(el, "x,y");
          gsap.set(el, { clearProps: "transform" });
        });
      });

      // 3. 3D tilt + specular light on project cards & about portrait
      root
        .querySelectorAll<HTMLElement>("[data-project-card], [data-about-visual]")
        .forEach((el) => {
          let rect: DOMRect | null = null;
          const onEnter = () => {
            rect = el.getBoundingClientRect();
          };
          const onMove = (e: PointerEvent) => {
            if (!rect) return;
            const rx = (e.clientX - rect.left) / rect.width - 0.5;
            const ry = (e.clientY - rect.top) / rect.height - 0.5;
            gsap.to(el, {
              rotationY: 13 * rx,
              rotationX: -(11 * ry),
              transformPerspective: 1000,
              scale: 1.025,
              duration: 0.65,
              ease: "power3.out",
              overwrite: "auto",
            });
            el.style.setProperty("--light-x", `${(rx + 0.5) * 100}%`);
            el.style.setProperty("--light-y", `${(ry + 0.5) * 100}%`);
          };
          const onLeave = () => {
            gsap.to(el, {
              rotationX: 0,
              rotationY: 0,
              scale: 1,
              duration: 1,
              ease: "elastic.out(1, 0.6)",
              overwrite: "auto",
            });
          };

          el.addEventListener("pointerenter", onEnter);
          el.addEventListener("pointermove", onMove);
          el.addEventListener("pointerleave", onLeave);
          cleanups.push(() => {
            el.removeEventListener("pointerenter", onEnter);
            el.removeEventListener("pointermove", onMove);
            el.removeEventListener("pointerleave", onLeave);
            gsap.killTweensOf(el);
            gsap.set(el, { clearProps: "transform" });
          });
        });
    }

    return () => {
      cancelled = true;
      cleanups.forEach((fn) => fn());
    };
  }, [rootRef, paused]);
}