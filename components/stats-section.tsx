import { AudioLines, ListMusic, UsersRound } from "lucide-react";

const listeningModes = [
  { icon: AudioLines, title: "Sound that stays with the room", detail: "Keep the music flowing while everyone talks, plays, or settles in." },
  { icon: ListMusic, title: "A queue everyone can shape", detail: "Add the next favorite, explore a new one, and keep the night moving." },
  { icon: UsersRound, title: "Made for the whole server", detail: "Simple controls let your community listen together on its own terms." },
];

export function StatsSection() {
  return (
    <section id="stats" className="stats-section delta-listening-section" aria-labelledby="listening-heading">
      <div className="site-container">
        <div className="delta-listening-heading">
          <h2 id="listening-heading">A better way to be together.</h2>
          <p>All the little things a great listening room needs, without pulling anyone out of the conversation.</p>
        </div>
        <div className="delta-listening-grid">
          {listeningModes.map(({ icon: Icon, title, detail }) => (
            <article key={title} className="delta-listening-item">
              <Icon aria-hidden="true" size={25} />
              <h3>{title}</h3>
              <p>{detail}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
