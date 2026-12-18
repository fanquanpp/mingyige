/** 只在可信手势后连接音频图，始终复用原播放器和同一个媒体源。 */
export function createSpectrum(audio: HTMLAudioElement) {
  let context: AudioContext | undefined;
  let analyser: AnalyserNode | undefined;
  async function unlock() {
    if (!window.AudioContext || context?.state === 'running' && analyser) return;
    try {
      context ??= new AudioContext();
      if (context.state !== 'running') await context.resume();
      if (analyser || context.state !== 'running') return;
      const meter = context.createAnalyser();
      meter.fftSize = 1024;
      meter.smoothingTimeConstant = .78;
      const source = context.createMediaElementSource(audio);
      source.connect(context.destination);
      source.connect(meter);
      analyser = meter;
    } catch {
      // 无 Web Audio 支持时保留浏览器原生播放。
    }
  }
  window.addEventListener('pointerup', unlock);
  window.addEventListener('keydown', unlock);
  const bins = new Uint8Array(512);
  return () => {
    if (!analyser || audio.paused || audio.muted || context?.state !== 'running') return null;
    analyser.getByteFrequencyData(bins);
    return bins;
  };
}
