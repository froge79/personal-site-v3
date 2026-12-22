import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/Breadcrumbs";

export const metadata: Metadata = {
  title: "About",
};

export default function AboutPage() {
  return (
    <div className="site">
      <header className="site-header">
        <Breadcrumbs
          items={[
            { label: "Home", href: "/" },
            { label: "About" },
          ]}
        />
      </header>

      <h1 className="page-title">About</h1>

      <div className="prose">
        <p>
          I support{" "}
          <a
            href="https://youtu.be/W_AwYFTSQZ8?t=10"
            className="link-chelsea"
            target="_blank"
            rel="noopener noreferrer"
          >
            Chelsea FC
          </a>{" "}
          and the{" "}
          <a
            href="https://youtu.be/Kisz0J2fvyQ?t=102"
            className="link-england"
            target="_blank"
            rel="noopener noreferrer"
          >
            England
          </a>{" "}
          national team. My favorite players are Estevao
          and Harry Kane.
        </p>
        <p>
          I enjoy watching and commenting on{" "}
          <a
            href="https://letterboxd.com/froge79"
            className="link-letterboxd"
            target="_blank"
            rel="noopener noreferrer"
          >
            films
          </a>{" "}in my free time. I occasionally binge a good TV show &#40;Breaking
          Bad, Succession, Shogun&#41;.
        </p>
        <p>
          I like classical music and dance music. Currently playing:
        </p>
        <iframe
          src="https://open.spotify.com/embed/track/7za2bHIESAb7RVIhQzwn6H?utm_source=generator&si=56d3e4a467414b98"
          title="Spotify player"
          width="100%"
          height="152"
          style={{ borderRadius: 12, border: "none" }}
          allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture"
          allowFullScreen
          loading="lazy"
        />

        <p>
          Other interests: bass fishing, agnosticism, freeride ski, pnw nature
        </p>
      </div>
    </div>
  );
}
