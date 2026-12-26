import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Coins,
  Flame,
  Globe,
  Play,
  Shuffle,
  Star,
  Users,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { AvatarStudio } from './components/AvatarStudio';
import { BlockAvatar } from './components/BlockAvatar';
import { OnlineHub } from './components/OnlineHub';
import { OnlineQuizStage } from './components/OnlineQuizStage';
import { QuizStage } from './components/QuizStage';
import { ResultsView } from './components/ResultsView';
import { ScoresView } from './components/ScoresView';
import { SquadSetup } from './components/SquadSetup';
import { WorldImage } from './components/WorldImage';
import { useOnlineRoom } from './hooks/useOnlineRoom';
import {
  getMegaQuestions,
  getQuestionsForWorld,
  getWorldById,
  HERO_BANNER_URL,
  SQUAD_PRESETS,
  WORLDS,
} from './data/questions';
import {
  AvatarConfig,
  CosmeticItem,
  GameMode,
  GameScreen,
  Question,
  SavedProgress,
  SquadPlayer,
  WorldId,
  WorldInfo,
} from './types/game';
import {
  playClick,
  playCoin,
  playCorrect,
  playJump,
  playPowerUp,
  playVictory,
  playWrong,
} from './utils/sound';
import { DEFAULT_PROGRESS, loadProgress, saveProgress } from './utils/storage';

const MAX_HEARTS = 3;
const QUESTION_SECONDS = 22;

export default function App() {
  const [progress, setProgress] = useState<SavedProgress>(() => loadProgress());
  const [screen, setScreen] = useState<GameScreen>('TITLE_MENU');
  const [showOnline, setShowOnline] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const online = useOnlineRoom();

  // Auto-open Online Play when someone opens a shared ?room=CODE invite link
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const roomParam = params.get('room');
    if (roomParam && /^[A-Za-z0-9]{4,8}$/.test(roomParam.trim())) {
      setInviteCode(roomParam.trim().toUpperCase());
      setShowOnline(true);
    }
  }, []);

  // Active game session state
  const [mode, setMode] = useState<GameMode>('SOLO');
  const [activeWorld, setActiveWorld] = useState<WorldInfo>(WORLDS[0]);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [eliminatedOptions, setEliminatedOptions] = useState<number[]>([]);
  const [score, setScore] = useState(0);
  const [correctCount, setCorrectCount] = useState(0);
  const [coinsEarned, setCoinsEarned] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [streak, setStreak] = useState(0);
  const [runBestStreak, setRunBestStreak] = useState(0);
  const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS);
  const [relaxedMode, setRelaxedMode] = useState(false);
  const [gameOverReason, setGameOverReason] = useState<'completed' | 'hearts'>('completed');

  // Power-ups per run
  const [usedHint, setUsedHint] = useState(false);
  const [usedTimeBoost, setUsedTimeBoost] = useState(false);
  const [usedSkip, setUsedSkip] = useState(false);

  // Squad mode state
  const [squadPlayers, setSquadPlayers] = useState<SquadPlayer[]>([]);
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [waitingForPass, setWaitingForPass] = useState(false);
  const [squadWorldSelection, setSquadWorldSelection] = useState<WorldId | 'mega'>('mega');
  const [squadRoundsPerPlayer, setSquadRoundsPerPlayer] = useState(3);

  const lastResultSavedRef = useRef(false);

  // Persist progress whenever it changes
  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const handleAnswer = useCallback(
    (optionIndex: number) => {
      if (selectedOption !== null) return;
      const question = questions[currentIndex];
      if (!question) return;

      setSelectedOption(optionIndex);
      const isCorrect = optionIndex === question.correctIndex;

      if (mode === 'SQUAD') {
        const currentPlayer = squadPlayers[activePlayerIndex];
        if (!currentPlayer) return;
        const nextStreak = isCorrect ? currentPlayer.streak + 1 : 0;
        const points = isCorrect ? 100 + Math.min(nextStreak, 4) * 20 : 0;

        if (isCorrect) {
          playCorrect(progress.muted);
          playJump(progress.muted);
        } else {
          playWrong(progress.muted);
        }

        setSquadPlayers((prev) =>
          prev.map((p, idx) =>
            idx === activePlayerIndex
              ? {
                  ...p,
                  score: p.score + points,
                  correctCount: p.correctCount + (isCorrect ? 1 : 0),
                  wrongCount: p.wrongCount + (isCorrect ? 0 : 1),
                  streak: nextStreak,
                  bestStreak: Math.max(p.bestStreak, nextStreak),
                }
              : p
          )
        );
        return;
      }

      if (isCorrect) {
        const nextStreak = streak + 1;
        const bonus = Math.min(nextStreak, 5) * 15;
        const timeBonus = relaxedMode ? 0 : Math.min(timeLeft, 15) * 2;
        const points = 100 + bonus + timeBonus;
        const coins = 20 + (nextStreak >= 3 ? 10 : 0);

        playCorrect(progress.muted);
        playJump(progress.muted);
        setStreak(nextStreak);
        setRunBestStreak((b) => Math.max(b, nextStreak));
        setScore((s) => s + points);
        setCorrectCount((c) => c + 1);
        setCoinsEarned((c) => c + coins);
      } else {
        playWrong(progress.muted);
        setStreak(0);
        setHearts((h) => Math.max(0, h - 1));
      }
    },
    [
      selectedOption,
      questions,
      currentIndex,
      mode,
      squadPlayers,
      activePlayerIndex,
      streak,
      relaxedMode,
      timeLeft,
      progress.muted,
    ]
  );

  // Countdown timer when playing and not answered
  useEffect(() => {
    if (screen !== 'PLAYING' || relaxedMode || waitingForPass || selectedOption !== null) {
      return;
    }
    const id = window.setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [screen, relaxedMode, waitingForPass, selectedOption, currentIndex]);

  useEffect(() => {
    if (
      screen === 'PLAYING' &&
      !relaxedMode &&
      !waitingForPass &&
      selectedOption === null &&
      timeLeft === 0
    ) {
      handleAnswer(-1);
    }
  }, [screen, relaxedMode, waitingForPass, selectedOption, timeLeft, handleAnswer]);

  const startSoloWorld = (worldId: WorldId) => {
    playClick(progress.muted);
    const world = getWorldById(worldId);
    const list = getQuestionsForWorld(worldId, 6);
    setMode('SOLO');
    setActiveWorld(world);
    setQuestions(list);
    setCurrentIndex(0);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setScore(0);
    setCorrectCount(0);
    setCoinsEarned(0);
    setHearts(MAX_HEARTS);
    setStreak(0);
    setRunBestStreak(0);
    setTimeLeft(QUESTION_SECONDS);
    setUsedHint(false);
    setUsedTimeBoost(false);
    setUsedSkip(false);
    setWaitingForPass(false);
    setGameOverReason('completed');
    lastResultSavedRef.current = false;
    setScreen('PLAYING');
  };

  const startMegaQuiz = () => {
    playClick(progress.muted);
    const list = getMegaQuestions(8);
    setMode('MEGA');
    setActiveWorld(WORLDS[3]); // Sparkling Fes & Casablanca backdrop
    setQuestions(list);
    setCurrentIndex(0);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setScore(0);
    setCorrectCount(0);
    setCoinsEarned(0);
    setHearts(MAX_HEARTS);
    setStreak(0);
    setRunBestStreak(0);
    setTimeLeft(QUESTION_SECONDS);
    setUsedHint(false);
    setUsedTimeBoost(false);
    setUsedSkip(false);
    setWaitingForPass(false);
    setGameOverReason('completed');
    lastResultSavedRef.current = false;
    setScreen('PLAYING');
  };

  const startSquadBattle = (
    players: AvatarConfig[],
    worldId: WorldId | 'mega',
    roundsPerPlayer: number
  ) => {
    playClick(progress.muted);
    setSquadWorldSelection(worldId);
    setSquadRoundsPerPlayer(roundsPerPlayer);

    const totalNeeded = players.length * roundsPerPlayer;
    const list =
      worldId === 'mega'
        ? getMegaQuestions(totalNeeded)
        : getQuestionsForWorld(worldId, totalNeeded);

    // If a single world has fewer questions than needed, top up with mega questions
    const finalQuestions =
      list.length >= totalNeeded
        ? list
        : [...list, ...getMegaQuestions(totalNeeded - list.length).filter((q) => !list.some((x) => x.id === q.id))].slice(
            0,
            totalNeeded
          );

    const initialPlayers: SquadPlayer[] = players.map((avatar, idx) => ({
      id: `p_${idx}_${Date.now()}`,
      name: avatar.name,
      avatar,
      score: 0,
      correctCount: 0,
      wrongCount: 0,
      streak: 0,
      bestStreak: 0,
    }));

    setMode('SQUAD');
    setActiveWorld(worldId === 'mega' ? WORLDS[0] : getWorldById(worldId));
    setSquadPlayers(initialPlayers);
    setActivePlayerIndex(0);
    setWaitingForPass(true);
    setQuestions(finalQuestions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setTimeLeft(QUESTION_SECONDS);
    setUsedHint(false);
    setUsedTimeBoost(false);
    setUsedSkip(false);
    lastResultSavedRef.current = false;
    setScreen('PLAYING');
  };

  const finishRun = useCallback(
    (reason: 'completed' | 'hearts') => {
      setGameOverReason(reason);
      setScreen(reason === 'hearts' ? 'GAME_OVER' : 'ROUND_SUMMARY');

      if (!lastResultSavedRef.current) {
        lastResultSavedRef.current = true;
        playVictory(progress.muted);
        const dateStr = new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: 'numeric',
        });

        if (mode === 'SQUAD') {
          const ranked = [...squadPlayers].sort((a, b) => b.score - a.score);
          const winner = ranked[0];
          const bonusCoins = 30;
          if (winner) {
            setProgress((prev) => ({
              ...prev,
              coins: prev.coins + bonusCoins,
              history: [
                {
                  id: `run_${Date.now()}`,
                  date: dateStr,
                  mode: 'SQUAD' as GameMode,
                  worldTitle: squadWorldSelection === 'mega' ? 'Mixed Morocco' : activeWorld.title,
                  playerName: `${winner.name} (Winner)`,
                  score: winner.score,
                  correct: winner.correctCount,
                  total: squadRoundsPerPlayer,
                  coinsEarned: bonusCoins,
                  stars: 3,
                },
                ...prev.history,
              ].slice(0, 25),
            }));
          }
          return;
        }

        const total = questions.length;
        const ratio = total > 0 ? correctCount / total : 0;
        const stars = reason === 'hearts' ? 0 : ratio >= 0.85 ? 3 : ratio >= 0.6 ? 2 : 1;
        const completionBonus = reason === 'completed' ? 25 : 0;
        const totalCoinsEarned = coinsEarned + completionBonus;

        setCoinsEarned(totalCoinsEarned);
        setProgress((prev) => {
          const prevWorld = prev.worldProgress[activeWorld.id];
          const nextWorldProgress =
            mode === 'SOLO'
              ? {
                  ...prev.worldProgress,
                  [activeWorld.id]: {
                    completed: Boolean(prevWorld?.completed || reason === 'completed'),
                    bestScore: Math.max(prevWorld?.bestScore ?? 0, score),
                    bestStars: Math.max(prevWorld?.bestStars ?? 0, stars),
                    plays: (prevWorld?.plays ?? 0) + 1,
                  },
                }
              : prev.worldProgress;

          return {
            ...prev,
            coins: prev.coins + totalCoinsEarned,
            totalCorrect: prev.totalCorrect + correctCount,
            totalAnswered: prev.totalAnswered + (currentIndex + 1),
            bestStreak: Math.max(prev.bestStreak, runBestStreak),
            worldProgress: nextWorldProgress,
            history: [
              {
                id: `run_${Date.now()}`,
                date: dateStr,
                mode,
                worldTitle: mode === 'MEGA' ? 'Mixed Mega Quiz' : activeWorld.title,
                playerName: prev.avatar.name || 'Explorer',
                score,
                correct: correctCount,
                total,
                coinsEarned: totalCoinsEarned,
                stars,
              },
              ...prev.history,
            ].slice(0, 25),
          };
        });
      }
    },
    [
      progress.muted,
      mode,
      squadPlayers,
      squadWorldSelection,
      activeWorld,
      squadRoundsPerPlayer,
      questions.length,
      correctCount,
      coinsEarned,
      score,
      currentIndex,
      runBestStreak,
    ]
  );

  const handleNext = useCallback(() => {
    playClick(progress.muted);
    if (mode !== 'SQUAD' && hearts <= 0) {
      finishRun('hearts');
      return;
    }

    if (currentIndex + 1 >= questions.length) {
      finishRun('completed');
      return;
    }

    const nextIdx = currentIndex + 1;
    setCurrentIndex(nextIdx);
    setSelectedOption(null);
    setEliminatedOptions([]);
    setTimeLeft(QUESTION_SECONDS);

    if (mode === 'SQUAD') {
      const nextPlayer = nextIdx % squadPlayers.length;
      setActivePlayerIndex(nextPlayer);
      setWaitingForPass(true);
    }
  }, [progress.muted, mode, hearts, currentIndex, questions.length, squadPlayers.length, finishRun]);

  const handleUseHint = () => {
    if (usedHint || selectedOption !== null) return;
    const question = questions[currentIndex];
    if (!question) return;
    playPowerUp(progress.muted);
    const wrongIndices = [0, 1, 2, 3].filter((i) => i !== question.correctIndex);
    // Remove 2 wrong options
    setEliminatedOptions(wrongIndices.slice(0, 2));
    setUsedHint(true);
  };

  const handleUseTimeBoost = () => {
    if (usedTimeBoost || selectedOption !== null || relaxedMode) return;
    playPowerUp(progress.muted);
    setTimeLeft((t) => t + 10);
    setUsedTimeBoost(true);
  };

  const handleUseSkip = () => {
    if (usedSkip || selectedOption !== null || mode === 'SQUAD') return;
    playPowerUp(progress.muted);
    setUsedSkip(true);
    if (currentIndex + 1 >= questions.length) {
      finishRun('completed');
    } else {
      setCurrentIndex((i) => i + 1);
      setEliminatedOptions([]);
      setTimeLeft(QUESTION_SECONDS);
    }
  };

  const handleUpdateAvatar = (patch: Partial<AvatarConfig>) => {
    const nextAvatar = { ...progress.avatar, ...patch };
    setProgress((prev) => ({
      ...prev,
      avatar: { ...prev.avatar, ...patch },
    }));
    if (online.room && online.youId) {
      online.updateAvatar(nextAvatar.name || 'Explorer', nextAvatar);
    }
  };

  const handleUnlockCosmetic = (item: CosmeticItem) => {
    if (progress.coins < item.cost) return;
    playCoin(progress.muted);
    setProgress((prev) => ({
      ...prev,
      coins: prev.coins - item.cost,
      unlockedCosmetics: Array.from(new Set([...prev.unlockedCosmetics, item.id])),
      avatar:
        item.type === 'hat'
          ? {
              ...prev.avatar,
              hat: item.value as AvatarConfig['hat'],
              hatColor: item.previewColor ?? prev.avatar.hatColor,
            }
          : item.type === 'outfit'
            ? { ...prev.avatar, outfitColor: item.value }
            : { ...prev.avatar, expression: item.value as AvatarConfig['expression'] },
    }));
  };

  const handleToggleMute = () => {
    setProgress((prev) => ({ ...prev, muted: !prev.muted }));
  };

  const handleResetProgress = () => {
    playClick(progress.muted);
    setProgress({ ...DEFAULT_PROGRESS });
  };

  const handlePlayAgain = () => {
    if (mode === 'SQUAD') {
      startSquadBattle(
        squadPlayers.map((p) => p.avatar),
        squadWorldSelection,
        squadRoundsPerPlayer
      );
    } else if (mode === 'MEGA') {
      startMegaQuiz();
    } else {
      startSoloWorld(activeWorld.id);
    }
  };

  const goNav = (target: GameScreen) => {
    playClick(progress.muted);
    setShowOnline(false);
    setScreen(target);
  };

  const openOnline = () => {
    playClick(progress.muted);
    setShowOnline(true);
  };

  const masteredCount = WORLDS.filter((w) => progress.worldProgress[w.id]?.completed).length;
  const runStars =
    gameOverReason === 'hearts'
      ? 0
      : questions.length > 0 && correctCount / questions.length >= 0.85
        ? 3
        : questions.length > 0 && correctCount / questions.length >= 0.6
          ? 2
          : 1;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F7FB] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <button
            onClick={() => goNav('TITLE_MENU')}
            className="font-display text-2xl font-bold tracking-tight text-emerald-700 hover:text-emerald-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            MarocBlox
          </button>

          {/* Zone 2: 5 Single-line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-bold text-slate-600">
            <button
              onClick={() => goNav('TITLE_MENU')}
              className={`hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
                !showOnline && screen === 'TITLE_MENU' ? 'text-slate-900 border-b-2 border-emerald-600' : ''
              }`}
            >
              Worlds
            </button>
            <button
              onClick={openOnline}
              className={`hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
                showOnline ? 'text-slate-900 border-b-2 border-emerald-600' : ''
              }`}
            >
              Online
            </button>
            <button
              onClick={() => goNav('SQUAD_SETUP')}
              className={`hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
                !showOnline && screen === 'SQUAD_SETUP' ? 'text-slate-900 border-b-2 border-emerald-600' : ''
              }`}
            >
              Squad
            </button>
            <button
              onClick={() => goNav('AVATAR_STUDIO')}
              className={`hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
                !showOnline && screen === 'AVATAR_STUDIO' ? 'text-slate-900 border-b-2 border-emerald-600' : ''
              }`}
            >
              Avatar
            </button>
            <button
              onClick={() => goNav('SCORES')}
              className={`hover:text-slate-900 cursor-pointer whitespace-nowrap shrink-0 pb-0.5 ${
                !showOnline && screen === 'SCORES' ? 'text-slate-900 border-b-2 border-emerald-600' : ''
              }`}
            >
              Scores
            </button>
          </nav>

          {/* Zone 3: 1 Primary CTA */}
          <button
            onClick={openOnline}
            className="block-btn px-4 py-2 rounded-xl bg-emerald-600 text-white font-display font-bold text-sm border-b-[3px] border-emerald-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            Play Online
          </button>
        </div>

        {/* Compact Mobile Navigation Row */}
        <nav className="md:hidden flex items-center justify-around border-t border-slate-100 px-2 py-2 text-xs font-bold text-slate-600">
          <button
            onClick={() => goNav('TITLE_MENU')}
            className={`px-2 py-1 whitespace-nowrap ${!showOnline && screen === 'TITLE_MENU' ? 'text-emerald-700' : ''}`}
          >
            Worlds
          </button>
          <button
            onClick={openOnline}
            className={`px-2 py-1 whitespace-nowrap ${showOnline ? 'text-emerald-700' : ''}`}
          >
            Online
          </button>
          <button
            onClick={() => goNav('SQUAD_SETUP')}
            className={`px-2 py-1 whitespace-nowrap ${!showOnline && screen === 'SQUAD_SETUP' ? 'text-emerald-700' : ''}`}
          >
            Squad
          </button>
          <button
            onClick={() => goNav('AVATAR_STUDIO')}
            className={`px-2 py-1 whitespace-nowrap ${!showOnline && screen === 'AVATAR_STUDIO' ? 'text-emerald-700' : ''}`}
          >
            Avatar
          </button>
          <button
            onClick={() => goNav('SCORES')}
            className={`px-2 py-1 whitespace-nowrap ${!showOnline && screen === 'SCORES' ? 'text-emerald-700' : ''}`}
          >
            Scores
          </button>
        </nav>
      </header>

      {/* Main Content */}
      <main className="flex-1">
        {showOnline ? (
          online.room && online.youId && online.room.phase !== 'LOBBY' ? (
            <OnlineQuizStage
              room={online.room}
              youId={online.youId}
              muted={progress.muted}
              recentReaction={online.recentReaction}
              onToggleMute={handleToggleMute}
              onSubmitAnswer={online.submitAnswer}
              onNextQuestion={online.nextQuestion}
              onSendReaction={online.sendReaction}
              onPlayAgain={online.playAgain}
              onLeaveRoom={() => {
                online.leaveRoom();
                setInviteCode('');
              }}
            />
          ) : (
            <OnlineHub
              status={online.status}
              room={online.room}
              youId={online.youId}
              error={online.error}
              recentReaction={online.recentReaction}
              initialRoomCode={inviteCode}
              avatar={progress.avatar}
              onUpdateAvatarName={(name) => handleUpdateAvatar({ name })}
              onOpenAvatarStudio={() => goNav('AVATAR_STUDIO')}
              onCreateRoom={online.createRoom}
              onJoinRoom={online.joinRoom}
              onUpdateSettings={online.updateSettings}
              onStartMatch={online.startMatch}
              onSendReaction={online.sendReaction}
              onLeaveRoom={() => {
                online.leaveRoom();
                setInviteCode('');
              }}
              onClearError={online.clearError}
            />
          )
        ) : (
          <>
        {screen === 'TITLE_MENU' && (
          <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-8">
            {/* Hero Voxel Courtyard Banner */}
            <section className="relative rounded-3xl overflow-hidden border border-slate-200 border-b-[6px] border-b-slate-300 bg-sky-700 min-h-[340px] sm:min-h-[390px] flex items-end">
              {!heroImgFailed ? (
                <img
                  src={HERO_BANNER_URL}
                  alt="Sunlit blocky Moroccan courtyard obstacle course with stepping stones and palm trees"
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="absolute inset-0 w-full h-full object-cover"
                />
              ) : (
                <div className="absolute inset-0 bg-gradient-to-br from-sky-600 via-emerald-600 to-amber-500" />
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/45 to-slate-950/10" />

              <div className="relative z-10 w-full p-6 sm:p-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div className="space-y-4 max-w-2xl text-white">
                  <p className="text-sm font-bold text-amber-300">
                    Family-Friendly Moroccan Quiz Adventure · With You, Ali & Samia
                  </p>
                  <h1 className="font-display text-4xl sm:text-5xl font-bold leading-tight text-balance">
                    Jump Across Morocco, One Quiz at a Time
                  </h1>
                  <p className="text-base sm:text-lg text-slate-100 font-semibold max-w-xl leading-relaxed">
                    Hop over blocky stepping stones from Marrakech to the blue stairs of Chefchaouen and the golden Sahara dunes. Earn coins, unlock Moroccan hats, and challenge your friends!
                  </p>
                  <div className="flex flex-wrap items-center gap-3 pt-1">
                    <button
                      onClick={openOnline}
                      className="block-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-display font-bold text-lg border-b-4 border-emerald-800 cursor-pointer whitespace-nowrap"
                    >
                      <Globe className="w-5 h-5" />
                      <span>Play Online</span>
                    </button>
                    <button
                      onClick={() => startSoloWorld('marrakech')}
                      className="block-btn inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-white text-slate-900 font-display font-bold text-lg border-b-4 border-slate-300 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-5 h-5 fill-emerald-600 text-emerald-600" />
                      <span>Solo Adventure</span>
                    </button>
                  </div>
                </div>

                {/* Live Explorer Preview on the Hero */}
                <button
                  onClick={() => goNav('AVATAR_STUDIO')}
                  className="hidden md:flex flex-col items-center gap-1.5 bg-white/15 hover:bg-white/25 backdrop-blur-sm border border-white/25 rounded-2xl px-5 py-4 text-white cursor-pointer transition-colors shrink-0"
                  title="Customize your blocky avatar"
                >
                  <BlockAvatar avatar={progress.avatar} size={88} state="idle" />
                  <span className="font-display font-bold text-sm">
                    {progress.avatar.name || 'Explorer'}
                  </span>
                  <span className="text-xs font-semibold text-amber-200">Edit Avatar</span>
                </button>
              </div>
            </section>

            {/* Quick Progress & Game Controls Strip */}
            <section className="bg-white rounded-2xl border border-slate-200 border-b-4 border-b-slate-300 px-5 py-4 flex flex-wrap items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-6 text-sm font-bold tabular-nums">
                <div className="flex items-center gap-2 text-amber-800">
                  <Coins className="w-5 h-5 text-amber-500" />
                  <span>{progress.coins} Coins</span>
                </div>
                <div className="flex items-center gap-2 text-slate-800">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
                  <span>
                    {masteredCount}/{WORLDS.length} Worlds Cleared
                  </span>
                </div>
                <div className="flex items-center gap-2 text-orange-700">
                  <Flame className="w-5 h-5 text-orange-500" />
                  <span>Best Streak: {progress.bestStreak}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <label className="flex items-center gap-2 text-sm font-bold text-slate-700 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={relaxedMode}
                    onChange={(e) => setRelaxedMode(e.target.checked)}
                    className="w-4 h-4 accent-emerald-600 rounded"
                  />
                  <span>Relaxed timer</span>
                </label>

                <button
                  onClick={handleToggleMute}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs cursor-pointer whitespace-nowrap"
                >
                  {progress.muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  <span>{progress.muted ? 'Sound Off' : 'Sound On'}</span>
                </button>
              </div>
            </section>

            {/* 5 Moroccan Worlds Grid */}
            <section className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div className="space-y-0.5">
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
                    Explore Moroccan Worlds
                  </h2>
                  <p className="text-sm font-semibold text-slate-600">
                    Pick a world to jump through 6 fun trivia stones, or launch a mixed run.
                  </p>
                </div>
                <button
                  onClick={startMegaQuiz}
                  className="block-btn inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-900 text-white font-display font-bold text-sm border-b-[3px] border-slate-700 cursor-pointer whitespace-nowrap"
                >
                  <Shuffle className="w-4 h-4" />
                  <span>Mixed Mega Quiz</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {WORLDS.map((world) => {
                  const wp = progress.worldProgress[world.id];
                  const bestStars = wp?.bestStars ?? 0;
                  return (
                    <article
                      key={world.id}
                      className="bg-white rounded-3xl border border-slate-200 border-b-[6px] border-b-slate-300 overflow-hidden flex flex-col"
                    >
                      <div className="relative aspect-[16/9] w-full overflow-hidden bg-slate-200">
                        <WorldImage world={world} className="transition-transform duration-300 hover:scale-105" />
                      </div>
                      <div className="p-5 flex flex-col flex-1 gap-3">
                        <div className="flex items-center justify-between gap-2 text-xs font-bold text-slate-500">
                          <span>
                            {world.region} · {world.questionCount} questions
                          </span>
                          <div className="flex items-center gap-0.5" aria-label={`${bestStars} stars earned`}>
                            {[1, 2, 3].map((n) => (
                              <Star
                                key={n}
                                className={`w-4 h-4 ${
                                  n <= bestStars
                                    ? 'fill-amber-400 text-amber-500'
                                    : 'fill-slate-100 text-slate-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>

                        <div className="space-y-1 flex-1">
                          <h3 className="font-display text-xl font-bold text-slate-900">
                            {world.title}
                          </h3>
                          <p className="text-sm font-semibold text-slate-600 leading-relaxed">
                            {world.description}
                          </p>
                        </div>

                        <button
                          onClick={() => startSoloWorld(world.id)}
                          className={`block-btn w-full mt-1 py-2.5 px-4 rounded-xl text-white font-display font-bold text-base border-b-4 cursor-pointer ${world.accentBg} ${world.accentBorder}`}
                        >
                          Play World
                        </button>
                      </div>
                    </article>
                  );
                })}

                {/* Dedicated Squad Challenge Card filling the 6th slot cleanly */}
                <article className="bg-gradient-to-br from-sky-50 to-emerald-50 rounded-3xl border border-emerald-200 border-b-[6px] border-b-emerald-300 p-6 flex flex-col justify-between gap-5">
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-emerald-700">Pass & Play · 2 to 4 Players</p>
                    <h3 className="font-display text-2xl font-bold text-slate-900">
                      Challenge Ali & Samia
                    </h3>
                    <p className="text-sm font-semibold text-slate-700 leading-relaxed">
                      Take turns on the same device, climb the winner’s podium, and invite Dad or friends to join the fun!
                    </p>
                  </div>

                  <div className="flex items-end justify-center gap-2 py-2">
                    <BlockAvatar avatar={progress.avatar} size={62} state="idle" />
                    <BlockAvatar avatar={SQUAD_PRESETS[1]} size={66} state="idle" />
                    <BlockAvatar avatar={SQUAD_PRESETS[2]} size={64} state="idle" />
                  </div>

                  <button
                    onClick={() => goNav('SQUAD_SETUP')}
                    className="block-btn w-full py-2.5 px-4 rounded-xl bg-slate-900 text-white font-display font-bold text-base border-b-4 border-slate-700 cursor-pointer"
                  >
                    Open Squad Mode
                  </button>
                </article>
              </div>
            </section>
          </div>
        )}

        {screen === 'SQUAD_SETUP' && (
          <SquadSetup
            defaultPlayerAvatar={progress.avatar}
            relaxedMode={relaxedMode}
            onToggleRelaxed={setRelaxedMode}
            onStartSquad={startSquadBattle}
          />
        )}

        {screen === 'AVATAR_STUDIO' && (
          <AvatarStudio
            avatar={progress.avatar}
            coins={progress.coins}
            unlockedCosmetics={progress.unlockedCosmetics}
            onUpdateAvatar={handleUpdateAvatar}
            onUnlockCosmetic={handleUnlockCosmetic}
            onDone={() => goNav('TITLE_MENU')}
          />
        )}

        {screen === 'SCORES' && (
          <ScoresView progress={progress} onResetProgress={handleResetProgress} />
        )}

        {screen === 'PLAYING' && (
          <QuizStage
            mode={mode}
            world={activeWorld}
            questions={questions}
            currentIndex={currentIndex}
            selectedOption={selectedOption}
            eliminatedOptions={eliminatedOptions}
            score={score}
            coinsEarned={coinsEarned}
            totalCoins={progress.coins}
            hearts={hearts}
            maxHearts={MAX_HEARTS}
            streak={streak}
            timeLeft={timeLeft}
            relaxedMode={relaxedMode}
            muted={progress.muted}
            avatar={progress.avatar}
            squadPlayers={squadPlayers}
            activePlayerIndex={activePlayerIndex}
            waitingForPass={waitingForPass}
            usedHint={usedHint}
            usedTimeBoost={usedTimeBoost}
            usedSkip={usedSkip}
            onStartTurn={() => {
              playClick(progress.muted);
              setWaitingForPass(false);
              setTimeLeft(QUESTION_SECONDS);
            }}
            onAnswer={handleAnswer}
            onNext={handleNext}
            onUseHint={handleUseHint}
            onUseTimeBoost={handleUseTimeBoost}
            onUseSkip={handleUseSkip}
            onToggleMute={handleToggleMute}
            onExit={() => goNav('TITLE_MENU')}
          />
        )}

        {(screen === 'ROUND_SUMMARY' || screen === 'GAME_OVER') && (
          <ResultsView
            mode={mode}
            world={activeWorld}
            score={score}
            correctCount={correctCount}
            totalQuestions={questions.length}
            coinsEarned={coinsEarned}
            bestStreak={runBestStreak}
            stars={runStars}
            avatar={progress.avatar}
            squadPlayers={squadPlayers}
            gameOverReason={gameOverReason}
            onPlayAgain={handlePlayAgain}
            onGoHome={() => goNav('TITLE_MENU')}
          />
        )}
          </>
        )}
      </main>

      {/* Clean Quiet Footer */}
      <footer className="mt-10 border-t border-slate-200 bg-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-5 flex flex-wrap items-center justify-between gap-3 text-xs font-semibold text-slate-500">
          <span>MarocBlox · Built with You, Ali & Samia</span>
          <span>100% family-friendly Moroccan trivia saved locally on this device.</span>
        </div>
      </footer>
    </div>
  );
}
