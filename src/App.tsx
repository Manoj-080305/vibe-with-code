/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import SnakeGame from './components/SnakeGame';
import MusicPlayer from './components/MusicPlayer';

export default function App() {
  const [score, setScore] = useState(0);

  return (
    <div className="min-h-screen bg-[#050505] flex flex-col items-center justify-between p-4 md:p-8 font-mono relative overflow-hidden">
      {/* Background grid effect */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#80808012_1px,transparent_1px),linear-gradient(to_bottom,#80808012_1px,transparent_1px)] bg-[size:24px_24px] pointer-events-none" />
      
      <header className="w-full max-w-4xl flex flex-col md:flex-row justify-between items-center mb-6 z-10 gap-4">
        <div className="flex items-center gap-3">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter uppercase text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-pink-500 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)]">
            Neon Snake
          </h1>
        </div>
        <div className="px-6 py-2 bg-gray-900/80 border border-pink-500/50 rounded-full shadow-[0_0_15px_rgba(236,72,153,0.2)] backdrop-blur-sm">
          <span className="text-pink-400 font-bold text-xl tracking-widest drop-shadow-[0_0_8px_rgba(236,72,153,0.8)]">
            SCORE: {score.toString().padStart(4, '0')}
          </span>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center w-full z-10 my-4">
        <SnakeGame onScoreChange={setScore} />
      </main>

      <footer className="w-full max-w-4xl mt-6 z-10">
        <MusicPlayer />
      </footer>
    </div>
  );
}
