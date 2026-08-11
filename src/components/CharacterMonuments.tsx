import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useRef } from "react";
import { CHARACTERS } from "../data/characters";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const profiles = [
  { trait: "沉静内敛", statement: "在安静里看见更多。", code: "QUIET OBSERVER" },
  { trait: "温柔明朗", statement: "把微小日常留在心里。", code: "OPEN HEART" },
  { trait: "温暖可靠", statement: "用耐心完成每一件事。", code: "STEADY MAKER" },
  { trait: "理性克制", statement: "清晰，是另一种温柔。", code: "COOL PRECISION" },
  { trait: "松弛自在", statement: "让情绪自然经过。", code: "SOFT RHYTHM" },
] as const;

export function CharacterMonuments() {
  const root = useRef<HTMLElement>(null);

  useGSAP(() => {
    const panels = gsap.utils.toArray<HTMLElement>(".monument-panel");
    const lastPanel = panels.at(-1);
    if (!lastPanel) return;

    const media = gsap.matchMedia();
    media.add(
      {
        animate: "(prefers-reduced-motion: no-preference)",
        compact: "(max-width: 767px)",
      },
      (context) => {
        if (!context.conditions?.animate) return;
        const compact = Boolean(context.conditions.compact);

        panels.forEach((panel, index) => {
          const next = panels[index + 1];
          if (!next) return;

          ScrollTrigger.create({
            trigger: panel,
            start: "top top",
            endTrigger: lastPanel,
            end: "top top",
            pin: true,
            pinSpacing: false,
          });

          gsap.to(panel.querySelector(".monument-inner"), {
            scale: compact ? 0.96 : 0.91,
            yPercent: compact ? -2 : -5,
            autoAlpha: 0.18,
            ease: "none",
            scrollTrigger: {
              trigger: next,
              start: "top bottom",
              end: "top top",
              scrub: 0.8,
            },
          });
        });

        panels.forEach((panel) => {
          gsap.fromTo(
            panel.querySelector(".monument-character"),
            { yPercent: 8, scale: 0.94 },
            {
              yPercent: -3,
              scale: 1.02,
              ease: "none",
              scrollTrigger: {
                trigger: panel,
                start: "top bottom",
                end: "bottom top",
                scrub: 1,
              },
            },
          );
        });
      },
    );

    return () => media.revert();
  }, { scope: root });

  return (
    <section ref={root} className="monuments" aria-label="Five character profiles">
      {CHARACTERS.map((character, index) => {
        const profile = profiles[index] ?? profiles[0];
        return (
          <article className="monument-panel" key={character.id}>
            <div className="monument-inner">
              <p className="monument-kicker">{profile.code}</p>
              <div className="monument-name" aria-hidden="true">{character.name}</div>
              <div className="monument-signal">{profile.trait}</div>
              <div className="monument-copy">
                <h2>{profile.statement}</h2>
                <p>{character.description}</p>
              </div>
              <img className="monument-character" src={character.image} alt={`${character.name}, ${profile.trait}`} />
              <div className="monument-count" aria-label={`${index + 1} of ${CHARACTERS.length}`}>
                <span>{String(index + 1).padStart(2, "0")}</span>
                <i />
                <span>{String(CHARACTERS.length).padStart(2, "0")}</span>
              </div>
            </div>
          </article>
        );
      })}
    </section>
  );
}
