import { AudioLines } from "lucide-react";

export function DeltaFeatureVideo() {
  return (
    <section className="premium-feature-film" aria-labelledby="feature-film-heading">
      <div className="feature-film-heading">
        <div><h2 id="feature-film-heading">Your server. Supercharged.</h2><p>Music, moderation, useful tools, and a bot that feels like yours.</p></div>
        <span><AudioLines size={18} aria-hidden="true" />30-second feature tour</span>
      </div>
      <div className="feature-film-player">
        <video autoPlay muted loop playsInline preload="auto" disablePictureInPicture disableRemotePlayback poster="/media/delta-features-poster.png?v=4" width={1920} height={1080} aria-label="Delta feature tour: 24/7 music, moderation and security, utilities, custom bot profiles, and commands" aria-describedby="feature-film-description">
          <source src="/media/delta-features.mp4?v=5" type="video/mp4" />
          <p>Your browser does not support embedded video. <a href="/media/delta-features.mp4">Watch the Delta feature tour.</a></p>
        </video>
      </div>
      <details className="feature-film-transcript">
        <summary>Read the feature tour</summary>
        <p id="feature-film-description">Your server. Supercharged. Delta brings 24/7 music and shared queues to your community. Moderation and security help keep your server safer. Reminders, server information, and helpful commands give you more control. Customize your bot&apos;s name and avatar, choose its available commands, and get answers with a slash command. One bot. Endless possibilities. Add Delta to your server. Interfaces and track names are illustrative. This preview plays muted and loops.</p>
        <p>Soundtrack in the video file: <a href="https://commons.wikimedia.org/wiki/File:Cipher_(ISRC_USUAN1100844).mp3">Cipher by Kevin MacLeod</a>, under <a href="https://creativecommons.org/licenses/by/3.0/">CC BY 3.0</a>. Excerpt edited with fades.</p>
        <p>Avatar artwork: <a href="https://www.dicebear.com/styles/bottts/">Bottts by Pablo Stanley via DiceBear</a>. Icons: <a href="https://lucide.dev/license">Lucide</a>.</p>
      </details>
    </section>
  );
}
