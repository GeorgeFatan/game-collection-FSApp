import "../style/RecentlyPlayed.css";
import {Link} from "react-router-dom";

// interfata pentru jocul recent jucat
interface RecentlyPlayedGame {
  id: number | string;
  title: string;
  description?: string;
  hoursPlayed?: number;
  playTime?: number;
  coverUrl?: string;
  status?: string;
  lastPlayed?: string | null;
}

// interfata pentru props componentului RecentlyPlayed
interface RecentlyPlayedProps {
  games: RecentlyPlayedGame[];
}

export default function RecentlyPlayed({ games }: RecentlyPlayedProps) {
  // trebuie sa filtrez jocurile care au fost jucate in ultimele 7 zile
  const sevenDaysAgo = new Date(); // date object
  sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7); // data = 7 zile in urma
  const cutoffTime = sevenDaysAgo.getTime(); // timestamp pentru 7 zile in urma

  const recentGames = (games ?? [])
    .filter((game) => {
      if (!game.lastPlayed) return false; // daca nu exista lastPlayed => nu includ
      const playedTime = new Date(game.lastPlayed).getTime(); // luam timestampul pentru lastPlayed
      return !Number.isNaN(playedTime) && playedTime >= cutoffTime; // daca data este valida si >= cutoffTime => includ
    })
    .sort((a, b) => {
      const timeA = a.lastPlayed ? new Date(a.lastPlayed).getTime() : 0;
      const timeB = b.lastPlayed ? new Date(b.lastPlayed).getTime() : 0;
      return timeB - timeA; // sortam descrescator dupa lastPlayed (cel mai recent primul)
    });

  const playedGamesSorted = (games ?? [])
    .filter((game) => {
      if(!game.lastPlayed) return false; // daca nu exista lastPlayed => nu includ
      const playedTime = new Date(game.lastPlayed).getTime(); // luam timestampul pentru lastPlayed
      return !Number.isNaN(playedTime); // daca data este valida => includ

    })
    .sort((a,b) =>
    { 
      const timeA = new Date(a.lastPlayed!).getTime(); // folosim ! pentru a spune ca lastPlayed nu e null aici
      const timeB = new Date(b.lastPlayed!).getTime();
      return timeB - timeA; // sortam descrescator dupa lastPlayed (cel mai recent primul)
    });

    // fallback
    const fallback = recentGames.length === 0 ? playedGamesSorted[0] ?? null : null;


const isRecent = recentGames.length > 0; // daca exista jocuri recent jucate
const targetGame = isRecent ? recentGames[0] : fallback; // daca exista jocuri recent jucate luam primul => luam ultimu joc jucat

if (!targetGame) {
    return (
      <section className="recently-played-card">
        <div className="recently-played-header">
          <span className="recently-played-badge">Recently Played</span>
          <span className="recently-played-subtitle">
            No games played in the last 7 days
          </span>
        </div>
      </section>
    );
  }

 // formatam data lastPlayed pentru afisare
  const formattedLastPlayed = targetGame.lastPlayed
    ? new Date(targetGame.lastPlayed).toLocaleDateString()
    : "";

  // alegem textul din dreapta in functie de cat de recent e jocul
  const subtitleText = isRecent
    ? `Last played: ${formattedLastPlayed}`
    : `Last played more than 7 days ago (${formattedLastPlayed})`;

  return (
    <section className="recently-played-card">
      <div className="recently-played-header">
        <span className="recently-played-badge">Recently Played</span>
        <span className="recently-played-subtitle">{subtitleText}</span>
      </div>

      <div className="recently-played-body">
        {/* afisam coperta doar daca exista coverUrl */}
        {targetGame.coverUrl && (
          <img
            src={targetGame.coverUrl}
            alt={targetGame.title}
            className="recently-played-cover"
          />
        )}

        <div className="recently-played-info">
          <Link to={`/game/${targetGame.id}`} className="recently-played-link">
            <h3 className="recently-played-title">{targetGame.title}</h3>
          </Link>
        </div>
      </div>
    </section>
  );
}