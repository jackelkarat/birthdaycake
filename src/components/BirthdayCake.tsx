import { useCallback, useEffect, useRef, useState } from 'react';
import './BirthdayCake.css';

const NUM_CANDLES = 5;
const BLOW_THRESHOLD = 30; // microphone volume threshold to detect blow
const BLOW_DURATION = 300; // ms of sustained blow to extinguish

const BirthdayCake: React.FC = () => {
  const [litCandles, setLitCandles] = useState<boolean[]>(Array(NUM_CANDLES).fill(true));
  const [allOut, setAllOut] = useState(false);
  const [listening, setListening] = useState(false);
  const [showConfetti, setShowConfetti] = useState(false);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number>(0);
  const blowStartRef = useRef<number>(0);

  const startListening = useCallback(async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const audioContext = new AudioContext();
      audioContextRef.current = audioContext;
      const source = audioContext.createMediaStreamSource(stream);
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);
      analyserRef.current = analyser;
      setListening(true);
    } catch {
      alert('יש צורך במיקרופון כדי לכבות את הנרות!');
    }
  }, []);

  useEffect(() => {
    if (!listening || !analyserRef.current) return;

    const analyser = analyserRef.current;
    const dataArray = new Uint8Array(analyser.frequencyBinCount);

    const detect = () => {
      analyser.getByteFrequencyData(dataArray);
      const average = dataArray.reduce((sum, v) => sum + v, 0) / dataArray.length;

      if (average > BLOW_THRESHOLD) {
        if (!blowStartRef.current) blowStartRef.current = Date.now();
        if (Date.now() - blowStartRef.current > BLOW_DURATION) {
          // Blow detected — extinguish candles one by one rapidly
          setLitCandles(prev => {
            const next = [...prev];
            const litIdx = next.findIndex(v => v);
            if (litIdx !== -1) next[litIdx] = false;
            return next;
          });
          blowStartRef.current = Date.now(); // reset for next candle
        }
      } else {
        blowStartRef.current = 0;
      }

      animFrameRef.current = requestAnimationFrame(detect);
    };

    animFrameRef.current = requestAnimationFrame(detect);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [listening]);

  // Check if all candles are out
  useEffect(() => {
    if (litCandles.every(v => !v) && listening) {
      setAllOut(true);
      setShowConfetti(true);
      // Cleanup audio
      streamRef.current?.getTracks().forEach(t => t.stop());
      audioContextRef.current?.close();
      cancelAnimationFrame(animFrameRef.current);
    }
  }, [litCandles, listening]);

  const reset = () => {
    setLitCandles(Array(NUM_CANDLES).fill(true));
    setAllOut(false);
    setShowConfetti(false);
    setListening(false);
    blowStartRef.current = 0;
  };

  return (
    <div className="cake-scene">
      {showConfetti && <Confetti />}

      <div className="message-top">
        {!listening && !allOut && '🎂 לחצו על העוגה כדי להפעיל את המיקרופון!'}
        {listening && !allOut && '🌬️ נשפו כדי לכבות את הנרות!'}
        {allOut && '🎉 !יום הולדת שמח 🎉'}
      </div>

      <div
        className={`cake-container ${allOut ? 'celebrate' : ''}`}
        onClick={!listening && !allOut ? startListening : undefined}
      >
        {/* Candles */}
        <div className="candles-row">
          {litCandles.map((lit, i) => (
            <div key={i} className="candle-wrapper">
              <div className={`flame-container ${lit ? 'lit' : 'out'}`}>
                <div className="flame">
                  <div className="flame-inner" />
                </div>
                <div className="smoke" />
              </div>
              <div className={`candle candle-${i % 3}`}>
                <div className="candle-stripe" />
              </div>
            </div>
          ))}
        </div>

        {/* Cake layers */}
        <div className="cake">
          <div className="frosting-drips">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={`drip drip-${i}`} />
            ))}
          </div>
          <div className="cake-layer cake-top">
            <div className="frosting" />
          </div>
          <div className="cake-layer cake-middle">
            <div className="cake-filling" />
          </div>
          <div className="cake-layer cake-bottom" />
          <div className="cake-plate" />
        </div>

        {/* Decorations */}
        <div className="cake-decorations">
          <div className="cherry cherry-1" />
          <div className="cherry cherry-2" />
          <div className="cherry cherry-3" />
        </div>
      </div>

      {allOut && (
        <button className="reset-btn" onClick={reset}>
          🕯️ להתחיל מחדש
        </button>
      )}
    </div>
  );
};

const Confetti: React.FC = () => {
  const colors = ['#ff6b6b', '#ffd93d', '#6bcb77', '#4d96ff', '#ff6bff', '#ff9f43'];
  return (
    <div className="confetti-container">
      {Array.from({ length: 50 }).map((_, i) => (
        <div
          key={i}
          className="confetti-piece"
          style={{
            left: `${Math.random() * 100}%`,
            backgroundColor: colors[i % colors.length],
            animationDelay: `${Math.random() * 2}s`,
            animationDuration: `${2 + Math.random() * 3}s`,
            width: `${6 + Math.random() * 8}px`,
            height: `${6 + Math.random() * 8}px`,
            borderRadius: Math.random() > 0.5 ? '50%' : '0',
          }}
        />
      ))}
    </div>
  );
};

export default BirthdayCake;
