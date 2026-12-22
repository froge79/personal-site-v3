import Link from "next/link";
import { getFeaturedPosts, formatDate } from "@/lib/posts";
import { SocialLinks } from "@/components/SocialLinks";
// import { GameOfLife } from "@/components/GameOfLife";
import { Pendulum } from "@/components/Pendulum";

export default function HomePage() {
  const posts = getFeaturedPosts().slice(0, 2);

  return (
    <div className="site site-home">
      <header className="site-header">
        <div className="site-header-row">
          <Link href="/" className="site-title">
            Samuel X
          </Link>
          <div className="status-badge">
            <span className="status-dot" aria-hidden="true">
              <span className="status-dot-ping" />
            </span>
            <span>learning, trying to lower my cortisol</span>
          </div>
        </div>
        <p className="site-bio">
          i&apos;m a senior in high school headed to umich for cse next fall.
          these days i&apos;m most into embodied ai, and i like building things
          and messing around with startup ideas on the side. in high school i
          spent most of my time on interpretability.
        </p>
        <Link href="/about" className="site-description">
          <span>more about me</span>
          <span className="site-description-arrow" aria-hidden="true">
            →
          </span>
        </Link>
      </header>

      <div className="post-list">
        <h2 className="post-list-label">latest writing</h2>
        {posts.map((post, index) => (
          <div key={post.slug}>
            {index > 0 && <hr />}
            <div className="post-item">
              <Link href={`/blog/${post.slug}`}>{post.title}</Link>
              <time className="post-date" dateTime={post.date}>
                {formatDate(post.date)}
              </time>
            </div>
          </div>
        ))}
        {posts.length > 0 && <hr />}
        <div className="post-list-more">
          <Link href="/blog">view all blogs →</Link>
        </div>
      </div>

      <div className="home-footer">
        {/* <GameOfLife /> */}
        <Pendulum />
        {<SocialLinks />}
      </div>
    </div>
  );
}
