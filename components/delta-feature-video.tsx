import { AudioLines } from "lucide-react";

export function DeltaFeatureVideo() {
  return (
    <section className="premium-feature-film" aria-labelledby="feature-film-heading">
      <div className="feature-film-heading">
        <div><h2 id="feature-film-heading">A listening room, in motion.</h2><p>A quick look at the features that bring your server together.</p></div>
        <span><AudioLines size={18} aria-hidden="true" />15-second feature tour</span>
      </div>
      <div className="feature-film-player">
        <video autoPlay muted loop playsInline preload="auto" disablePictureInPicture disableRemotePlayback poster="/media/delta-features-poster.png" width={1920} height={1080} aria-label="Delta feature tour: shared queues, audio effects, always-on rooms, and community controls" aria-describedby="feature-film-description">
          <source src="/media/delta-features.mp4" type="video/mp4" />
          <p>Your browser does not support embedded video. <a href="/media/delta-features.mp4">Watch the Delta feature tour.</a></p>
        </video>
      </div>
      <details className="feature-film-transcript"><summary>Read the feature tour</summary><p id="feature-film-description">Delta brings shared listening to Discord. Build and reorder a shared queue, save playlists, and shape your sound with bass boost, equalizer presets, and volume controls. Keep Delta connected with /247, and manage listening permissions with DJ roles. Add Delta to Discord to get started. The film is silent; its player and tracks are illustrative.</p></details>
    </section>
  );
}
