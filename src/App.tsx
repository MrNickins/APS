import { useState, useEffect } from 'react';
import { GameState, ObstacleType, MicroGameState, MicroGameType } from './types';
import ComicStartScreen from './components/ComicStartScreen';
import GameCanvas from './components/GameCanvas';
import MicroGameModal from './components/MicroGameModal';
import GameOverModal from './components/GameOverModal';
import VictoryScreen from './components/VictoryScreen';
import { sound } from './utils/sound';
import { Shield, Award, ClipboardCheck, BookOpen, Heart, Landmark, CheckSquare, Sparkles } from 'lucide-react';

interface Leader {
  name: string;
  score: number;
  date: string;
}

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [score, setScore] = useState(0);
  const [zipCount, setZipCount] = useState(0);
  const [selectedObstacle, setSelectedObstacle] = useState<ObstacleType | null>(null);
  
  // Interactive micro game state
  const [activeMicroGame, setActiveMicroGame] = useState<MicroGameState | null>(null);

  // Leaderboard lists
  const [highScores, setHighScores] = useState<Leader[]>([]);

  // Load Leaderboards upon mounting
  useEffect(() => {
    const saved = localStorage.getItem('icl_lenta_runner_scores');
    if (saved) {
      setHighScores(JSON.parse(saved));
    } else {
      // Default mock highscore items to prevent empty scoreboard
      const defaults: Leader[] = [
        { name: 'Сергей ICL', score: 980, date: '21.05.2026' },
        { name: 'Елена (Коорд)', score: 720, date: '20.05.2026' },
        { name: 'Директор Ленты', score: 550, date: '19.05.2026' },
        { name: 'Артем ICL', score: 410, date: '18.05.2026' }
      ];
      localStorage.setItem('icl_lenta_runner_scores', JSON.stringify(defaults));
      setHighScores(defaults);
    }
  }, []);

  // Save leaderboards
  const saveHighScore = (name: string) => {
    const newRecord: Leader = {
      name: name || 'Инженер',
      score: 1000, // Reaching victory always gives 1000m
      date: new Date().toLocaleDateString('ru-RU')
    };
    
    const updated = [...highScores, newRecord]
      .sort((a, b) => b.score - a.score)
      .slice(0, 5);

    setHighScores(updated);
    localStorage.setItem('icl_lenta_runner_scores', JSON.stringify(updated));
  };

  const handleStartGame = () => {
    setScore(0);
    setZipCount(0);
    setSelectedObstacle(null);
    setActiveMicroGame(null);
    setGameState(GameState.PLAYING);
  };

  const handleTriggerMicroGame = (type: MicroGameType) => {
    let instructions = '';
    
    if (type === MicroGameType.CONNECT_CABLING) {
      instructions = 'Подключи Сетевой Ethernet LAN кабель к принтеру, а не USB!';
    } else if (type === MicroGameType.UPS_SETUP) {
      instructions = 'Рассортируй ИБП! Подключи только ПК/Монитор. Убери Бытовые чайники!';
    } else if (type === MicroGameType.TSD_SCANNER) {
      instructions = 'Настрой ТСД! Наведи луч и сканируй летящий QR-код!';
    }

    setActiveMicroGame({
      type,
      instructions,
      completed: false,
      timeLeft: 12
    });
    setGameState(GameState.MICRO_GAME);
  };

  const handleMicroGameSuccess = () => {
    setGameState(GameState.PLAYING);
    setActiveMicroGame(null);
  };

  const handleMicroGameFailure = () => {
    // Fail charges 1 quality heart automatically
    setGameState(GameState.PLAYING);
    setActiveMicroGame(null);
  };

  const handleGameOver = (finalMeters: number, obstacle: ObstacleType) => {
    setScore(finalMeters);
    setSelectedObstacle(obstacle);
    setGameState(GameState.GAME_OVER);
    
    // Save record if higher than existing
    const isNewPersonalBest = highScores.length === 0 || finalMeters > highScores[0].score;
    if (isNewPersonalBest) {
      const updated = [
        { name: 'Вы (Рекорд)', score: finalMeters, date: new Date().toLocaleDateString('ru-RU') },
        ...highScores.filter(s => s.name !== 'Вы (Рекорд)')
      ].sort((a, b) => b.score - a.score).slice(0, 5);
      
      setHighScores(updated);
      localStorage.setItem('icl_lenta_runner_scores', JSON.stringify(updated));
    }
  };

  const handleVictory = (finalMeters: number, finalZip: number) => {
    setScore(finalMeters);
    setZipCount(finalZip);
    setGameState(GameState.VICTORY);
  };

  const maxScore = highScores.length > 0 ? highScores[0].score : 0;

  return (
    <div className="min-h-screen bg-slate-900 font-sans text-gray-100 flex items-center justify-center p-0 md:p-6 overflow-x-hidden">
      
      {/* Dynamic desktop structure grid layout */}
      <div className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        
        {/* LEFT COLUMN: GUIDELINES & CHEAT SHEETS (Only visible on wide desktop) */}
        <div className="hidden lg:block lg:col-span-3 bg-slate-800 border-3 border-black p-4 rounded-3xl shadow-[5px_5px_0px_0px_rgba(251,191,36,1)] text-xs text-slate-300">
          <div className="flex items-center gap-2 border-b-2 border-black pb-2 mb-3">
            <ClipboardCheck className="w-5 h-5 text-yellow-500" />
            <h2 className="text-sm font-black text-white uppercase tracking-wider">Памятка Инженера</h2>
          </div>

          <div className="space-y-4">
            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-700">
              <span className="text-[10px] font-black uppercase text-yellow-400 block mb-1">Монтаж касс ЛЕНТА:</span>
              <p className="leading-relaxed">
                Отчеты о выгрузке ОС проверяются координатором. Безответственные действия ведут к отклонению акта.
              </p>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-red-400 block">Запрещено ❌:</span>
              <ul className="space-y-1.5 list-none font-semibold">
                <li className="flex items-start gap-1">
                  <span>🔴</span> <span>Чайники на ИБП</span>
                </li>
                <li className="flex items-start gap-1">
                  <span>🔴</span> <span>Принтеры по USB</span>
                </li>
                <li className="flex items-start gap-1">
                  <span>🔴</span> <span>Кабельный хаос</span>
                </li>
              </ul>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] font-black uppercase text-emerald-400 block">Разрешено ✔️:</span>
              <ul className="space-y-1.5 list-none font-semibold">
                <li className="flex items-start gap-1">
                  <span>🟢</span> <span>Связь с Координатором</span>
                </li>
                <li className="flex items-start gap-1">
                  <span>🟢</span> <span>Сетевые принтеры по LAN</span>
                </li>
                <li className="flex items-start gap-1">
                  <span>🟢</span> <span>Заполнение Актов</span>
                </li>
              </ul>
            </div>

            <div className="text-[10px] bg-yellow-400/10 border border-yellow-400/30 text-yellow-300 p-2 rounded-lg text-center font-bold">
               «Все работает! Лайк!» — Главный девиз сдачи ЛЕНТЕ.
            </div>
          </div>
        </div>

        {/* MIDDLE COLUMN: ACTIVE SMARTPHONE GAME VIEWPORT */}
        <div className="lg:col-span-6 flex justify-center w-full">
          <div className="relative w-full max-w-sm">
            {/* Retro frame effect decorations */}
            <div className="absolute inset-x-0 top-[-8px] h-2 bg-yellow-400 rounded-t-xl z-20 hidden md:block border-t-2 border-black" />
            
            {/* Core Router */}
            {gameState === GameState.MENU && (
              <ComicStartScreen onStartGame={handleStartGame} highScores={highScores} />
            )}

            {gameState === GameState.PLAYING && (
              <GameCanvas
                onTriggerMicroGame={handleTriggerMicroGame}
                onGameOver={handleGameOver}
                onVictory={handleVictory}
                isPaused={false}
                zipCount={zipCount}
                setZipCount={setZipCount}
              />
            )}

            {gameState === GameState.MICRO_GAME && activeMicroGame && (
              <>
                {/* Keep game running behind modal with frozen pause state */}
                <GameCanvas
                  onTriggerMicroGame={() => {}}
                  onGameOver={() => {}}
                  onVictory={() => {}}
                  isPaused={true}
                  zipCount={zipCount}
                  setZipCount={setZipCount}
                />
                <MicroGameModal
                  gameState={activeMicroGame}
                  onSuccess={handleMicroGameSuccess}
                  onFailure={handleMicroGameFailure}
                />
              </>
            )}

            {gameState === GameState.GAME_OVER && (
              <GameOverModal
                score={score}
                maxScore={maxScore}
                zipCollected={zipCount}
                obstacleType={selectedObstacle}
                onRestart={handleStartGame}
                onGoToMenu={() => setGameState(GameState.MENU)}
              />
            )}

            {gameState === GameState.VICTORY && (
              <VictoryScreen
                score={score}
                zipCollected={zipCount}
                maxScore={maxScore}
                onRestart={handleStartGame}
                onGoToMenu={() => setGameState(GameState.MENU)}
                onSaveScore={saveHighScore}
              />
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: HIGH SCORES (Only visible on wide desktop) */}
        <div className="hidden lg:col-span-3 bg-slate-800 border-3 border-black p-4 rounded-3xl shadow-[5px_5px_0px_0px_rgba(52,211,153,1)]">
          <div className="flex items-center gap-2 border-b-2 border-black pb-2 mb-3">
            <Award className="w-5 h-5 text-emerald-400" />
            <h2 className="text-sm font-black text-white uppercase tracking-wider">Офисный архив ICL</h2>
          </div>

          <div className="space-y-2">
            <span className="text-[10px] font-extrabold text-[#94A3B8] uppercase block mb-1">Таблица рекордов выдачи:</span>
            
            <div className="space-y-1.5">
              {highScores.map((h, i) => (
                <div 
                  key={i} 
                  className={`flex justify-between items-center p-2 rounded-lg border font-bold text-xs ${
                    i === 0 
                      ? 'bg-yellow-400/10 border-yellow-400 text-yellow-300' 
                      : 'bg-slate-900/40 border-slate-700 text-slate-300'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="text-[10px] bg-slate-700 text-white w-4 h-4 flex items-center justify-center rounded-full font-black">
                      {i + 1}
                    </span>
                    <span className="truncate max-w-[90px]">{h.name}</span>
                  </div>
                  <div className="text-right">
                    <div className="font-extrabold">{h.score} м</div>
                    <div className="text-[8px] text-gray-500 font-medium">{h.date}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-4 p-2 bg-emerald-500/15 border border-emerald-500/30 rounded-xl text-[11px] font-bold text-emerald-300 flex items-center gap-1">
              <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Доберись до 1000 метров для успешной сдачи!</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
