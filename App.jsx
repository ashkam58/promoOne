import React, { useState, useEffect, useRef, useMemo } from 'react';
import { Volume2, VolumeX, Phone, Star, ArrowRight, Play, CheckCircle, XCircle } from 'lucide-react';

// --- Web Audio API Engine (Soothing 8-bit EDM & SFX) ---
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.bgmOsc = null;
    this.bgmGain = null;
    this.isPlaying = false;
    this.notes = [261.63, 329.63, 392.00, 523.25, 392.00, 329.63]; // C Major Pentatonic Arp
    this.noteIndex = 0;
    this.interval = null;
  }

  init() {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || window.webkitAudioContext)();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type, duration, vol = 0.1) {
    if (!this.ctx) return;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);
    
    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);
    
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  playSuccess() {
    this.init();
    this.playTone(523.25, 'sine', 0.1, 0.2); // C5
    setTimeout(() => this.playTone(659.25, 'sine', 0.2, 0.2), 100); // E5
    setTimeout(() => this.playTone(783.99, 'sine', 0.4, 0.2), 200); // G5
  }

  playError() {
    this.init();
    this.playTone(200, 'sawtooth', 0.2, 0.1);
    setTimeout(() => this.playTone(150, 'sawtooth', 0.3, 0.1), 150);
  }

  playClick() {
    this.init();
    this.playTone(800, 'square', 0.05, 0.05);
  }

  toggleBGM() {
    this.init();
    if (this.isPlaying) {
      clearInterval(this.interval);
      this.isPlaying = false;
      return false;
    } else {
      this.isPlaying = true;
      this.interval = setInterval(() => {
        // Soothing melodic EDM pluck
        this.playTone(this.notes[this.noteIndex], 'triangle', 0.3, 0.05);
        this.noteIndex = (this.noteIndex + 1) % this.notes.length;
      }, 400); // 150 BPM 8th notes
      return true;
    }
  }
}

const audio = new AudioEngine();

// --- Level Generator ---
const generateLevels = () => {
  const levels = [];
  
  // Levels 1-5: Identify Fractions
  for (let i = 1; i <= 5; i++) {
    const den = i + 2; // 3 to 7
    const num = Math.floor(Math.random() * (den - 1)) + 1;
    const options = [
      `${num}/${den}`,
      `${den}/${num}`,
      `${num + 1}/${den}`,
      `${num}/${den + 1}`
    ].sort(() => Math.random() - 0.5);

    levels.push({
      id: i,
      type: 'identify',
      title: `Level ${i}: Visual Discovery`,
      question: "What fraction of the power core is charged (colored)?",
      num, den,
      answer: `${num}/${den}`,
      options,
      explanation: `Step 1: Count the total boxes. There are ${den} boxes in total. This is your bottom number (Denominator).\nStep 2: Count the colored boxes. There are ${num} colored boxes. This is your top number (Numerator).\nResult: The fraction is ${num}/${den}.`
    });
  }

  // Levels 6-10: Equivalent Fractions
  for (let i = 6; i <= 10; i++) {
    const baseNum = Math.floor(Math.random() * 2) + 1;
    const baseDen = baseNum + Math.floor(Math.random() * 2) + 1;
    const multiplier = i - 4; // 2, 3, 4, 5, 6
    const num = baseNum * multiplier;
    const den = baseDen * multiplier;
    
    const options = [
      `${num}/${den}`,
      `${num + 1}/${den}`,
      `${baseNum}/${den}`,
      `${num}/${den + 1}`
    ].sort(() => Math.random() - 0.5);

    levels.push({
      id: i,
      type: 'equivalent',
      title: `Level ${i}: Energy Equivalence`,
      question: `Find the equivalent fraction for ${baseNum}/${baseDen} to balance the ship!`,
      baseNum, baseDen, num, den, multiplier,
      answer: `${num}/${den}`,
      options,
      explanation: `Step 1: To find an equivalent fraction, multiply both the top and bottom by the same number.\nStep 2: Let's multiply ${baseNum}/${baseDen} by ${multiplier}.\nStep 3: Top: ${baseNum} x ${multiplier} = ${num}.\nStep 4: Bottom: ${baseDen} x ${multiplier} = ${den}.\nResult: The equivalent fraction is ${num}/${den}.`
    });
  }

  // Levels 11-15: Adding Fractions
  for (let i = 11; i <= 15; i++) {
    const den = i - 5; // 6 to 10
    const num1 = Math.floor(Math.random() * 3) + 1;
    const num2 = Math.floor(Math.random() * 3) + 1;
    const sum = num1 + num2;
    
    const options = [
      `${sum}/${den}`,
      `${sum}/${den * 2}`, // common mistake
      `${num1 * num2}/${den}`,
      `${sum + 1}/${den}`
    ].sort(() => Math.random() - 0.5);

    levels.push({
      id: i,
      type: 'add',
      title: `Level ${i}: Light-speed Addition`,
      question: `Add the fuel cells together: ${num1}/${den} + ${num2}/${den} = ?`,
      num1, num2, den, sum,
      answer: `${sum}/${den}`,
      options,
      explanation: `Step 1: Look at the denominators (bottom numbers). They are both ${den}, so they stay the same.\nStep 2: Look at the numerators (top numbers). We have ${num1} and ${num2}.\nStep 3: Add the top numbers together: ${num1} + ${num2} = ${sum}.\nResult: The total fraction is ${sum}/${den}.`
    });
  }

  return levels;
};

const levels = generateLevels();

// --- Visualizer Component ---
const FractionVisualizer = ({ num, den, type, num1, num2 }) => {
  if (type === 'identify') {
    return (
      <div className="flex flex-wrap gap-2 justify-center mb-6">
        {Array.from({ length: den }).map((_, i) => (
          <div 
            key={i} 
            className={`w-12 h-12 sm:w-16 sm:h-16 border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] rounded-md transition-all duration-500
              ${i < num ? 'bg-yellow-400 animate-pulse' : 'bg-slate-200'}`}
          />
        ))}
      </div>
    );
  }
  
  if (type === 'equivalent') {
    return (
       <div className="flex items-center gap-4 mb-6">
         <div className="flex flex-col items-center bg-blue-400 p-4 border-4 border-black rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-4xl font-bold border-b-4 border-black pb-2">{num1}</span>
            <span className="text-4xl font-bold pt-2">{num2}</span>
         </div>
         <span className="text-4xl font-bold text-white">=</span>
         <div className="flex flex-col items-center bg-red-400 p-4 border-4 border-black rounded-xl shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] animate-bounce">
            <span className="text-4xl font-bold border-b-4 border-black pb-2 text-white">?</span>
            <span className="text-4xl font-bold pt-2 text-white">?</span>
         </div>
       </div>
    );
  }

  if (type === 'add') {
    return (
      <div className="flex items-center gap-3 sm:gap-6 mb-6">
         <div className="flex flex-col items-center bg-green-400 p-3 sm:p-4 border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-2xl sm:text-4xl font-bold border-b-4 border-black pb-2">{num1}</span>
            <span className="text-2xl sm:text-4xl font-bold pt-2">{den}</span>
         </div>
         <span className="text-2xl sm:text-4xl font-bold text-white">+</span>
         <div className="flex flex-col items-center bg-yellow-400 p-3 sm:p-4 border-4 border-black rounded-xl shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
            <span className="text-2xl sm:text-4xl font-bold border-b-4 border-black pb-2">{num2}</span>
            <span className="text-2xl sm:text-4xl font-bold pt-2">{den}</span>
         </div>
      </div>
    );
  }
  return null;
};

// --- Main App Component ---
export default function App() {
  const [gameState, setGameState] = useState('start'); // start, playing, explanation, won
  const [currentLevelIndex, setCurrentLevelIndex] = useState(0);
  const [isMusicOn, setIsMusicOn] = useState(false);
  const [showJoyPopup, setShowJoyPopup] = useState(false);
  const [selectedAnswer, setSelectedAnswer] = useState(null);

  const level = levels[currentLevelIndex];

  // Load Google Fonts dynamically for the comic/8-bit theme
  useEffect(() => {
    const link = document.createElement('link');
    link.href = 'https://fonts.googleapis.com/css2?family=Bangers&family=Press+Start+2P&family=Nunito:wght@700;900&display=swap';
    link.rel = 'stylesheet';
    document.head.appendChild(link);
  }, []);

  const startGame = () => {
    audio.init();
    if (!isMusicOn) {
      const playing = audio.toggleBGM();
      setIsMusicOn(playing);
    }
    audio.playClick();
    setGameState('playing');
  };

  const handleToggleMusic = () => {
    const playing = audio.toggleBGM();
    setIsMusicOn(playing);
  };

  const handleAnswer = (opt) => {
    audio.playClick();
    setSelectedAnswer(opt);
    
    if (opt === level.answer) {
      audio.playSuccess();
      setShowJoyPopup(true);
      setTimeout(() => {
        setShowJoyPopup(false);
        if (currentLevelIndex + 1 < levels.length) {
          setCurrentLevelIndex(prev => prev + 1);
          setSelectedAnswer(null);
        } else {
          setGameState('won');
        }
      }, 1500);
    } else {
      audio.playError();
      setTimeout(() => {
        setGameState('explanation');
      }, 500);
    }
  };

  const retryLevel = () => {
    audio.playClick();
    setSelectedAnswer(null);
    setGameState('playing');
  };

  const openWhatsApp = () => {
    window.open('https://wa.me/918002416363?text=Hi! My child just played Fraction Hero and loved it. I would like to enroll them in your online Math classes.', '_blank');
  };

  // --- Screens ---
  if (gameState === 'start') {
    return (
      <div className="min-h-screen bg-indigo-900 flex flex-col items-center justify-center p-4 relative overflow-hidden" style={{ fontFamily: "'Nunito', sans-serif" }}>
        {/* Background Stars / Comic dots effect */}
        <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_2px,transparent_2px)] [background-size:32px_32px]"></div>
        
        <div className="z-10 bg-white p-8 rounded-3xl border-8 border-black shadow-[12px_12px_0px_0px_rgba(255,204,0,1)] max-w-lg w-full text-center transform hover:scale-105 transition-transform duration-300">
          <h1 className="text-5xl md:text-6xl mb-4 text-red-500 tracking-wider" style={{ fontFamily: "'Bangers', cursive", textShadow: '3px 3px 0 #000' }}>
            FRACTION HERO
          </h1>
          <p className="text-xl font-bold text-gray-700 mb-8 uppercase tracking-widest" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '12px', lineHeight: '1.8' }}>
            Galactic Math Adventure
          </p>
          
          <div className="flex justify-center mb-8">
            <div className="w-24 h-24 bg-blue-400 rounded-full border-4 border-black flex items-center justify-center shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] animate-bounce">
              <span className="text-3xl font-black text-white">1/2</span>
            </div>
          </div>

          <button 
            onClick={startGame}
            className="w-full bg-yellow-400 hover:bg-yellow-300 text-black font-black py-4 px-6 rounded-xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-2 active:translate-x-2 transition-all flex items-center justify-center gap-3 text-2xl"
          >
            <Play fill="currentColor" size={28} /> START MISSION
          </button>
        </div>
      </div>
    );
  }

  if (gameState === 'won') {
    return (
      <div className="min-h-screen bg-green-500 flex flex-col items-center justify-center p-4 relative overflow-hidden" style={{ fontFamily: "'Nunito', sans-serif" }}>
         <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#fff_2px,transparent_2px)] [background-size:32px_32px]"></div>
         
         <div className="z-10 bg-white p-8 rounded-3xl border-8 border-black shadow-[12px_12px_0px_0px_rgba(0,0,0,1)] max-w-xl w-full text-center">
          <Star className="text-yellow-400 w-24 h-24 mx-auto mb-4 animate-spin-slow" fill="currentColor" />
          <h1 className="text-5xl md:text-6xl mb-4 text-green-600" style={{ fontFamily: "'Bangers', cursive", textShadow: '2px 2px 0 #000' }}>
            MISSION ACCOMPLISHED!
          </h1>
          <p className="text-xl font-bold text-gray-800 mb-6">
            Your child just mastered 15 levels of core Fraction concepts! 
          </p>
          
          <div className="bg-indigo-100 p-6 rounded-xl border-4 border-black mb-8 text-left">
            <h3 className="font-black text-indigo-900 mb-2 text-xl">Parents:</h3>
            <p className="text-indigo-800 font-bold mb-4">
              Visual learning + Gamification + Rigorous Indian Math Curriculum. This is how we build Math champions.
            </p>
            <p className="text-indigo-800 font-bold">
              Enroll them in our exclusive online live classes today to keep the momentum going!
            </p>
          </div>

          <button 
            onClick={openWhatsApp}
            className="w-full bg-[#25D366] hover:bg-[#1ebd5a] text-white font-black py-4 px-6 rounded-xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-2 active:translate-x-2 transition-all flex items-center justify-center gap-3 text-2xl"
          >
            <Phone fill="currentColor" size={28} /> Chat on WhatsApp
          </button>
          <p className="mt-4 font-black text-xl text-black">+91-8002416363</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-sky-400 flex flex-col items-center p-4 md:p-8 relative" style={{ fontFamily: "'Nunito', sans-serif" }}>
      {/* Background clouds */}
      <div className="absolute top-10 left-10 w-32 h-16 bg-white rounded-full opacity-50 blur-sm"></div>
      <div className="absolute top-40 right-20 w-48 h-24 bg-white rounded-full opacity-50 blur-sm"></div>

      {/* Header */}
      <div className="w-full max-w-3xl flex justify-between items-center mb-8 z-10">
        <div className="bg-white border-4 border-black rounded-lg px-4 py-2 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
          <span className="font-black text-xl text-indigo-700 uppercase" style={{ fontFamily: "'Press Start 2P', cursive", fontSize: '10px' }}>
            {level.title}
          </span>
        </div>
        
        <div className="flex gap-4">
          <button 
            onClick={openWhatsApp}
            className="bg-green-400 border-4 border-black rounded-full p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-green-300 active:translate-y-1 transition-all"
            title="Join Classes: +91-8002416363"
          >
            <Phone size={20} className="text-black" fill="currentColor"/>
          </button>
          <button 
            onClick={handleToggleMusic}
            className="bg-yellow-400 border-4 border-black rounded-full p-3 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:bg-yellow-300 active:translate-y-1 transition-all"
          >
            {isMusicOn ? <Volume2 size={20} className="text-black" /> : <VolumeX size={20} className="text-black" />}
          </button>
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full max-w-3xl h-6 bg-white border-4 border-black rounded-full mb-8 shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] overflow-hidden">
        <div 
          className="h-full bg-red-500 transition-all duration-500"
          style={{ width: `${((currentLevelIndex + 1) / levels.length) * 100}%` }}
        />
      </div>

      {/* Main Game Area */}
      <div className="w-full max-w-3xl bg-white border-8 border-black rounded-3xl p-6 md:p-12 shadow-[12px_12px_0px_0px_rgba(0,0,0,0.2)] z-10 relative">
        
        {/* Joy/Success Overlay */}
        {showJoyPopup && (
          <div className="absolute inset-0 z-50 flex items-center justify-center bg-white/80 rounded-2xl backdrop-blur-sm">
            <div className="animate-bounce flex flex-col items-center">
              <span className="text-7xl mb-4" style={{ fontFamily: "'Bangers', cursive", color: '#FF3366', textShadow: '3px 3px 0 #000' }}>BAM! CORRECT!</span>
              <Star className="text-yellow-400 w-20 h-20 animate-spin-slow" fill="currentColor"/>
            </div>
          </div>
        )}

        {/* Step-by-Step Explanation Modal */}
        {gameState === 'explanation' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-sky-100 rounded-2xl border-8 border-red-500 p-6 text-center">
            <XCircle className="text-red-500 w-16 h-16 mb-4 bg-white rounded-full" />
            <h2 className="text-3xl font-black text-red-600 mb-6" style={{ fontFamily: "'Bangers', cursive", tracking: 'wider' }}>
              WHOOPS! LET'S BREAK IT DOWN.
            </h2>
            
            <div className="bg-white border-4 border-black rounded-xl p-6 mb-6 w-full text-left shadow-[4px_4px_0px_0px_rgba(0,0,0,1)]">
              {level.explanation.split('\n').map((line, idx) => (
                <p key={idx} className={`font-bold text-lg mb-2 ${line.startsWith('Result:') ? 'text-green-600 text-2xl mt-4 border-t-2 border-dashed pt-4' : 'text-gray-800'}`}>
                  {line}
                </p>
              ))}
            </div>

            <button 
              onClick={retryLevel}
              className="bg-yellow-400 hover:bg-yellow-300 text-black font-black py-3 px-8 rounded-xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-1 transition-all text-xl"
            >
              TRY AGAIN
            </button>
          </div>
        )}

        <h2 className="text-2xl md:text-3xl font-black text-gray-800 mb-8 text-center leading-relaxed">
          {level.question}
        </h2>

        {/* Visualizer */}
        <div className="flex justify-center w-full min-h-[160px]">
          <FractionVisualizer 
            type={level.type} 
            num={level.num} 
            den={level.den} 
            num1={level.type === 'equivalent' ? level.baseNum : level.num1}
            num2={level.type === 'equivalent' ? level.baseDen : level.num2}
          />
        </div>

        {/* Options */}
        <div className="grid grid-cols-2 gap-4 md:gap-6 mt-8">
          {level.options.map((opt, i) => {
            const colors = ['bg-red-400', 'bg-blue-400', 'bg-green-400', 'bg-purple-400'];
            const hoverColors = ['hover:bg-red-300', 'hover:bg-blue-300', 'hover:bg-green-300', 'hover:bg-purple-300'];
            return (
              <button
                key={i}
                onClick={() => handleAnswer(opt)}
                className={`${colors[i]} ${hoverColors[i]} text-white font-black text-3xl py-6 rounded-xl border-4 border-black shadow-[6px_6px_0px_0px_rgba(0,0,0,1)] active:shadow-none active:translate-y-2 active:translate-x-2 transition-all`}
              >
                {opt}
              </button>
            )
          })}
        </div>
      </div>
      
      {/* Footer Branding */}
      <div className="mt-8 text-center bg-white/90 p-4 rounded-xl border-4 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] z-10">
        <p className="font-bold text-gray-800 text-lg">Want to master Math like this?</p>
        <a href="https://wa.me/918002416363" target="_blank" rel="noreferrer" className="font-black text-indigo-700 text-xl hover:text-indigo-500 transition-colors flex items-center justify-center gap-2 mt-1">
          Join our Classes: +91-8002416363 <ArrowRight size={20} />
        </a>
      </div>

    </div>
  );
}
