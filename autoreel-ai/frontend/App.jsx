import React, { useState } from 'react';
import useStore from './store';

function App() {
  const [prompt, setPrompt] = useState('A cinematic shot of a panda eating bamboo in a forest');
  const [duration, setDuration] = useState(30);
  const [style, setStyle] = useState('cinematic');

  const { job, project, isLoading, error, generateVideo } = useStore();

  const handleSubmit = (e) => {
    e.preventDefault();
    generateVideo(prompt, duration, style);
  };

  const getStatusMessage = () => {
    if (!job) return "Ready to generate.";
    switch (job.status) {
      case 'queued':
        return 'In queue: Waiting for a worker to become available...';
      case 'processing':
        return `Processing: Scene generation in progress... (${job.progress || 0}%)`;
      case 'completed':
        return 'Completed! Your video is ready.';
      case 'failed':
        return `Failed: ${job.error || 'An unknown error occurred.'}`;
      default:
        return 'Idle';
    }
  };

  return (
    <div className="bg-gray-900 min-h-screen text-white font-sans">
      <div className="container mx-auto p-8">
        <header className="text-center mb-12">
          <h1 className="text-5xl font-bold text-purple-400">AutoReel AI</h1>
          <p className="text-gray-400 mt-2">Full Generative Video Engine</p>
        </header>

        <main className="max-w-2xl mx-auto">
          <form onSubmit={handleSubmit} className="bg-gray-800 p-6 rounded-lg shadow-lg space-y-4">
            <div>
              <label htmlFor="prompt" className="block text-sm font-medium text-gray-300 mb-1">
                Story Prompt
              </label>
              <textarea
                id="prompt"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-purple-500 focus:border-purple-500"
                rows="3"
                placeholder="e.g., A knight fighting a dragon in a volcano"
              />
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="duration" className="block text-sm font-medium text-gray-300 mb-1">
                  Duration (seconds)
                </label>
                <select
                  id="duration"
                  value={duration}
                  onChange={(e) => setDuration(Number(e.target.value))}
                  className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value={30}>30s</option>
                  <option value={60}>60s</option>
                </select>
              </div>
              <div>
                <label htmlFor="style" className="block text-sm font-medium text-gray-300 mb-1">
                  Video Style
                </label>
                <select
                  id="style"
                  value={style}
                  onChange={(e) => setStyle(e.target.value)}
                  className="w-full bg-gray-700 border border-gray-600 rounded-md p-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="cinematic">Cinematic</option>
                  <option value="anime">Anime</option>
                  <option value="realistic">Realistic</option>
                  <option value="dark-horror">Dark Horror</option>
                </select>
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className="w-full bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 px-4 rounded-md transition duration-300 disabled:bg-gray-500 disabled:cursor-not-allowed"
            >
              {isLoading ? 'Generating...' : 'Generate Video'}
            </button>
          </form>

          {(isLoading || job) && (
            <div className="mt-8 bg-gray-800 p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-semibold mb-4">Generation Progress</h2>
              <p className="text-gray-400 mb-2">{getStatusMessage()}</p>
              {job && job.status === 'processing' && (
                <div className="w-full bg-gray-700 rounded-full h-2.5">
                  <div
                    className="bg-purple-500 h-2.5 rounded-full transition-all duration-500"
                    style={{ width: `${job.progress || 0}%` }}
                  ></div>
                </div>
              )}
              {error && <p className="text-red-400 mt-2">{error}</p>}
            </div>
          )}

          {project && project.status === 'completed' && (
            <div className="mt-8 bg-gray-800 p-6 rounded-lg shadow-lg">
              <h2 className="text-xl font-semibold mb-4">Your Video</h2>
              <video controls className="w-full rounded-md" src={project.videoUrl}>
                Your browser does not support the video tag.
              </video>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;