"use client";
import { useEffect, useState } from "react";
import { AudioLines, Check, Hash, Headphones, ListMusic, Pause, Play, Repeat, SkipBack, SkipForward } from "lucide-react";
const tracks = [
  { title: "Late night drive", artist: "The evening collection", duration: 218, art: "sunset" },
  { title: "Sunday morning", artist: "Slow starts", duration: 184, art: "sage" },
  { title: "After hours", artist: "One more track", duration: 246, art: "blue" },
];
const time = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;
export function ListeningPreview() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [position, setPosition] = useState(84);
  const [repeat, setRepeat] = useState(false);
  const track = tracks[index];
  function selectTrack(next: number) { setIndex((next + tracks.length) % tracks.length); setPosition(0); }
  useEffect(() => {
    if (!playing) return;
    const timer = window.setInterval(() => setPosition(current => Math.min(current + 1, track.duration)), 1000);
    return () => window.clearInterval(timer);
  }, [playing, track.duration]);
  useEffect(() => {
    if (position < track.duration) return;
    setPosition(0);
    if (!repeat) setIndex(current => (current + 1) % tracks.length);
  }, [position, repeat, track.duration]);
  return <div className="listening-preview" aria-label="Interactive Delta player preview">
    <div className="preview-room"><span><Hash size={15} aria-hidden="true" />the-listening-room</span><Headphones size={17} aria-hidden="true" /></div>
    <div className="preview-message"><span className="preview-avatar"><AudioLines size={20} aria-hidden="true" /></span><div><strong>Delta <span className="bot-label">APP <Check size={10} aria-hidden="true" /></span></strong><p>A little music for the room.</p></div></div>
    <div className="preview-player">
      <div className={`record-art record-art-${track.art}`} aria-hidden="true"><span className="record-art-type">{index === 0 ? <>late<br />night.</> : index === 1 ? <>slow<br />starts.</> : <>after<br />hours.</>}</span><div className="vinyl"><span /></div><span className="record-art-label">DELTA / LISTEN TOGETHER</span></div>
      <div className="player-track-heading"><div aria-live="polite"><h2>{track.title}</h2><p>{track.artist}</p></div><span className={`equalizer ${playing ? "is-playing" : ""}`} aria-hidden="true">{[1,2,3,4].map(bar => <i key={bar} />)}</span></div>
      <label className="sr-only" htmlFor="preview-progress">Preview playback position</label><input id="preview-progress" className="player-progress" type="range" min={0} max={track.duration} value={position} onChange={event => setPosition(Number(event.target.value))} aria-valuetext={`${time(position)} of ${time(track.duration)}`} />
      <div className="player-time"><span>{time(position)}</span><span>{time(track.duration)}</span></div>
      <div className="player-controls"><span className="player-format">DEMO</span><div><button type="button" aria-label="Previous preview track" onClick={() => selectTrack(index - 1)}><SkipBack size={19} fill="currentColor" /></button><button type="button" className="player-play" aria-label={playing ? "Pause preview" : "Play preview"} onClick={() => setPlaying(value => !value)}>{playing ? <Pause size={19} fill="currentColor" /> : <Play size={19} fill="currentColor" />}</button><button type="button" aria-label="Next preview track" onClick={() => selectTrack(index + 1)}><SkipForward size={19} fill="currentColor" /></button></div><button type="button" aria-label="Repeat preview track" aria-pressed={repeat} onClick={() => setRepeat(value => !value)}><Repeat size={17} /></button></div>
    </div>
    <div className="preview-queue"><div className="queue-heading"><span><ListMusic size={15} aria-hidden="true" />Your queue</span><span>{tracks.length} tracks</span></div>{tracks.map((item, itemIndex) => <button key={item.title} type="button" className={`queue-track ${itemIndex === index ? "is-current" : ""}`} aria-label={`Preview ${item.title}`} aria-pressed={itemIndex === index} onClick={() => selectTrack(itemIndex)}><span className={`queue-art queue-art-${item.art}`} aria-hidden="true">{itemIndex === index ? <AudioLines size={15} /> : <Headphones size={14} />}</span><span><strong>{item.title}</strong><small>{item.artist}</small></span><span>{time(item.duration)}</span></button>)}</div>
    <p className="preview-disclaimer">Interactive preview · illustrative tracks · no audio</p>
  </div>;
}
