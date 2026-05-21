import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, XCircle, AlertCircle, RefreshCw } from 'lucide-react';
import { MicroGameType, MicroGameState } from '../types';
import { sound } from '../utils/sound';

interface MicroGameProps {
  gameState: MicroGameState;
  onSuccess: () => void;
  onFailure: () => void;
}

export default function MicroGameModal({ gameState, onSuccess, onFailure }: MicroGameProps) {
  const [timeLeft, setTimeLeft] = useState(gameState.timeLeft);
  const [completed, setCompleted] = useState(false);
  const [failed, setFailed] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // 1. Cabling State (Cabling connectivity game)
  const [isConnectedEthernet, setIsConnectedEthernet] = useState(false);
  const [connectedCable, setConnectedCable] = useState<string | null>(null); // 'usb' or 'net'

  // 2. UPS State (UPS Power check)
  const [upsItems, setUpsItems] = useState([
    { id: 'pc', name: '💻 Компьютер', connected: false, safe: true },
    { id: 'monitor', name: '🖥️ Монитор', connected: false, safe: true },
    { id: 'kettle', name: '🫖 Чайник (Электрический)', connected: true, safe: false },
    { id: 'microwave', name: '🥪 Бытовой прибор', connected: true, safe: false }
  ]);

  // 3. TSD State (Scanning QR target)
  const [qrPosition, setQrPosition] = useState(40); // percent offset
  const [targetPosition, setTargetPosition] = useState(50); // percent offset
  const [scanProgress, setScanProgress] = useState(0);

  // Timer countdown
  useEffect(() => {
    if (completed || failed) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleFailure('Время вышло!');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [completed, failed]);

  // TSD Scanning QR movement loop
  useEffect(() => {
    if (gameState.type !== MicroGameType.TSD_SCANNER || completed || failed) return;

    let dir = 2;
    const qrInterval = setInterval(() => {
      setQrPosition(prev => {
        if (prev > 80) dir = -2;
        if (prev < 20) dir = 2;
        return prev + dir;
      });
    }, 30);

    return () => clearInterval(qrInterval);
  }, [gameState.type, completed, failed]);

  const handleSuccess = () => {
    setCompleted(true);
    sound.playWin();
    setTimeout(() => {
      onSuccess();
    }, 1300);
  };

  const handleFailure = (msg: string) => {
    setFailed(true);
    setErrorMsg(msg);
    sound.playCrash();
    setTimeout(() => {
      onFailure();
    }, 1800);
  };

  // Connect Cable logic
  const handleConnectCable = (type: 'usb' | 'net') => {
    if (completed || failed) return;
    setConnectedCable(type);

    if (type === 'usb') {
      sound.playCrash();
      setErrorMsg('ЗАПРЕЩЕНО подключать принтер по USB-кабелю! Это снижает мобильность оборудования.');
      setFailed(true);
      setTimeout(() => {
        onFailure();
      }, 2500);
    } else {
      setIsConnectedEthernet(true);
      handleSuccess();
    }
  };

  // UPS configuration logic
  const toggleItemConnection = (id: string) => {
    if (completed || failed) return;
    
    setUpsItems(prev => {
      const updated = prev.map(item => {
        if (item.id === id) {
          sound.playCollect();
          return { ...item, connected: !item.connected };
        }
        return item;
      });

      // Victory Condition: safe items connected, unsafe items disconnected
      const allCorrect = updated.every(item => {
        if (item.safe) {
          return item.connected; // Must be connected
        } else {
          return !item.connected; // Must be disconnected
        }
      });

      if (allCorrect) {
        setTimeout(() => handleSuccess(), 400);
      }

      return updated;
    });
  };

  // QR Code hold/scanning logic
  const handleScanClick = () => {
    if (completed || failed) return;
    
    // Check if red scanner beam overlaps with QR
    const diff = Math.abs(qrPosition - targetPosition);
    if (diff < 12) {
      sound.playCollect();
      setScanProgress(p => {
        const next = p + 25;
        if (next >= 100) {
          handleSuccess();
          return 100;
        }
        return next;
      });
    } else {
      sound.playSlide();
      // minor penalty
      setScanProgress(p => Math.max(0, p - 15));
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-md flex items-center justify-center p-4 font-sans select-none">
      <motion.div
        initial={{ scale: 0.9, rotate: -2, y: 50 }}
        animate={{ scale: 1, rotate: 0, y: 0 }}
        className="bg-white border-4 border-black w-full max-w-sm rounded-[24px] p-5 relative shadow-[10px_10px_0px_0px_rgba(0,0,0,1)] overflow-hidden"
      >
        {/* Sketch halftone effect / custom header */}
        <div className="absolute top-0 left-0 right-0 h-2 bg-yellow-400 border-b-4 border-black" />

        {/* Header containing metadata */}
        <div className="flex justify-between items-center mt-2 mb-4">
          <div className="bg-black text-white px-3 py-1 text-[11px] font-black rounded-lg uppercase tracking-wider">
            🚨 Экспресс-Задача ICL
          </div>
          <div className={`px-2.5 py-1 text-sm font-black border-2 border-black rounded-md shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] ${
            timeLeft <= 3 ? 'bg-red-500 text-white animate-pulse' : 'bg-yellow-300 text-black'
          }`}>
             ⏱️ {timeLeft} сек
          </div>
        </div>

        {/* Main Content Area */}
        <div className="bg-amber-50 border-3 border-black rounded-xl p-3 mb-4 shadow-[3px_3px_0px_0px_rgba(0,0,0,1)] relative">
          <h4 className="font-extrabold text-sm text-black mb-1 flex items-center gap-1.5">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            {gameState.instructions}
          </h4>
          <p className="text-[10px] font-semibold text-gray-600 leading-normal">
            Руководствуйся правилами из комиксов для сдачи заявки ЛЕНТА!
          </p>
        </div>

        {/* Dynamic MicroGame Renderings */}
        <div className="min-h-[180px] flex items-center justify-center h-48 border-2 border-dashed border-black bg-gray-50 rounded-xl relative p-3 overflow-hidden">
          
          {/* A. PRINTER NETWORK SETUP GAME */}
          {gameState.type === MicroGameType.CONNECT_CABLING && (
            <div className="flex flex-col items-center justify-around w-full h-full">
              <span className="text-[10px] font-black text-blue-800 absolute top-2 uppercase">Подключи кабель по сети к Принтеру</span>
              
              <div className="flex w-full justify-around items-center mt-5">
                {/* Ports list */}
                <div className="flex flex-col gap-4">
                  {/* USB Port (Failure) */}
                  <button
                    onClick={() => handleConnectCable('usb')}
                    className={`p-2 bg-red-100 hover:bg-red-200 border-2 border-black rounded-lg text-xs font-bold text-black flex flex-col items-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 ${
                      connectedCable === 'usb' ? 'bg-red-400 border-red-800 text-white shadow-none' : ''
                    }`}
                  >
                    <span>🔌 USB Порт</span>
                    <span className="text-[8px] text-red-700 font-extrabold">НЕЛЬЗЯ!</span>
                  </button>

                  {/* Ethernet Port (Success) */}
                  <button
                    onClick={() => handleConnectCable('net')}
                    className={`p-2 bg-emerald-100 hover:bg-emerald-200 border-2 border-black rounded-lg text-xs font-bold text-black flex flex-col items-center shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 ${
                      connectedCable === 'net' ? 'bg-emerald-400 border-emerald-800 text-white shadow-none' : ''
                    }`}
                  >
                    <span>🌐 LAN Сетевой</span>
                    <span className="text-[8px] text-emerald-700 font-extrabold">ПРАВИЛЬНО ✔️</span>
                  </button>
                </div>

                {/* Cable Jack Center */}
                <div className="flex items-center justify-center">
                  <span className="text-4xl animate-pulse">🖨️</span>
                </div>
              </div>
            </div>
          )}

          {/* B. UPS ASSEMBLY SETUP GAME */}
          {gameState.type === MicroGameType.UPS_SETUP && (
            <div className="w-full h-full flex flex-col justify-between">
              <span className="text-[9px] font-bold text-gray-700 text-center uppercase">К ИБП подключаем только ПК и Монитор! Удаляй чайники!</span>
              
              <div className="grid grid-cols-2 gap-2 mt-2">
                {upsItems.map(item => (
                  <button
                    key={item.id}
                    onClick={() => toggleItemConnection(item.id)}
                    className={`p-1.5 border-2 border-black rounded-lg text-xs font-extrabold flex flex-col items-center justify-between transition-all ${
                      item.connected
                        ? item.safe
                          ? 'bg-emerald-200 text-black shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]'
                          : 'bg-red-200 text-red-900 border-red-500 animate-bounce'
                        : item.safe
                          ? 'bg-white text-gray-500 border-gray-400 border-dashed'
                          : 'bg-gray-200 text-gray-600 line-through opacity-70'
                    }`}
                  >
                    <span>{item.name}</span>
                    <span className="text-[8px] uppercase mt-1">
                      {item.connected ? "ВКЛЮЧЕНО" : "ОТКЛЮЧЕНО"}
                    </span>
                  </button>
                ))}
              </div>

              <div className="mt-2 text-center text-[10px] bg-amber-100 border border-black rounded py-0.5 font-bold">
                 ⚡ Требуется: только ПК и Монитор!
              </div>
            </div>
          )}

          {/* C. TSD SCANNER QR TARGET GAME */}
          {gameState.type === MicroGameType.TSD_SCANNER && (
            <div className="w-full h-full flex flex-col justify-between items-center relative">
              <span className="text-[10px] font-black text-amber-800 uppercase">Наводи ТСД и лови скользящий QR-код!</span>
              
              {/* Slider track representing scanning frame */}
              <div className="w-full bg-slate-200 h-12 border-2 border-black rounded-lg relative my-auto flex items-center">
                {/* Scanner Target Area in central track */}
                <div
                  className="absolute h-full w-14 bg-red-500/20 border-x-2 border-dashed border-red-500 flex items-center justify-center pointer-events-none"
                  style={{ left: `${targetPosition - 10}%` }}
                >
                  <div className="w-0.5 h-full bg-red-600 animate-ping" />
                </div>

                {/* Sliding QR Code */}
                <div
                  className="absolute w-8 h-8 bg-black border border-black rounded flex items-center justify-center text-lg"
                  style={{ left: `${qrPosition - 5}%`, transition: 'all 0.05s ease' }}
                >
                  📱
                </div>
              </div>

              {/* Scan Trigger Button */}
              <button
                onClick={handleScanClick}
                className="w-full bg-yellow-400 hover:bg-yellow-500 text-black border-2 border-black py-1.5 font-extrabold text-xs uppercase rounded-lg shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] active:translate-y-0.5 cursor-pointer flex justify-center items-center gap-1"
              >
                <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                СКАНИРОВАТЬ! (Прогресс: {scanProgress}%)
              </button>
            </div>
          )}

          {/* D. SUCCESS BANNER OVERLAY */}
          <AnimatePresence>
            {completed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-emerald-500 text-white flex flex-col items-center justify-center p-3 text-center"
              >
                <CheckCircle2 className="w-14 h-14 text-white animate-bounce" />
                <h3 className="text-xl font-black uppercase mt-1">ОДОБРЕНО! ✔️</h3>
                <p className="text-xs font-bold">Спецификация соблюдена. Качество работы ICL на высоте!</p>
              </motion.div>
            )}
          </AnimatePresence>

          {/* E. FAILURE BANNER OVERLAY */}
          <AnimatePresence>
            {failed && (
              <motion.div
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                className="absolute inset-0 bg-red-600 text-white flex flex-col items-center justify-center p-3 text-center"
              >
                <XCircle className="w-14 h-14 text-white animate-shake" />
                <h3 className="text-xl font-black uppercase mt-1">ОТКЛОНЕНО! ❌</h3>
                <p className="text-[10px] leading-tight font-bold pr-1 block">
                  {errorMsg || "Ошибка в заполнении акта ввода оборудования!"}
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Backing slogan */}
        <p className="text-center text-[9px] uppercase tracking-wider font-extrabold text-gray-500">
           Инженеры ICL решают задачи по инструкции!
        </p>
      </motion.div>
    </div>
  );
}
