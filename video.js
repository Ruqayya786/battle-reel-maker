// Writes picture and sound into one MP4 file, inside the browser.
async function exportReel(reel, canvas, onProgress, stop) {
  if (typeof VideoEncoder === 'undefined') throw Error('This browser cannot export video. Use an up-to-date Chrome or Edge.');
  let vc; for (const [codec, mux] of [['avc1.640028', 'avc'], ['avc1.4d0028', 'avc'], ['avc1.42e028', 'avc'], ['vp09.00.40.08', 'vp9']]) { const cfg = { codec, width: W, height: H, bitrate: reel.bitrate || 12e6, framerate: FPS }; try { if ((await VideoEncoder.isConfigSupported(cfg)).supported) { vc = [cfg, mux]; break } } catch {} }
  if (!vc) throw Error('No video encoder was found. Update Chrome or Edge and try again.');
  let ac; if (typeof AudioEncoder !== 'undefined') for (const [codec, mux] of [['mp4a.40.2', 'aac'], ['opus', 'opus']]) { const cfg = { codec, sampleRate: 48000, numberOfChannels: 2, bitrate: 192000 }; try { if ((await AudioEncoder.isConfigSupported(cfg)).supported) { ac = [cfg, mux]; break } } catch {} }
  const target = new Mp4Muxer.ArrayBufferTarget(), mux = new Mp4Muxer.Muxer({ target, fastStart: 'in-memory', video: { codec: vc[1], width: W, height: H, frameRate: FPS }, ...(ac ? { audio: { codec: ac[1], sampleRate: 48000, numberOfChannels: 2 } } : {}) });
  let err; const ve = new VideoEncoder({ output: (c, m) => mux.addVideoChunk(c, m), error: e => err = e }); ve.configure(vc[0]);
  const x = canvas.getContext('2d', { alpha: false }), N = Math.round(reel.total * FPS), ch = new MessageChannel(), t0 = performance.now(); let wake; ch.port1.onmessage = () => wake(); const breathe = () => new Promise(r => { wake = r; ch.port2.postMessage(0) });
  try {
    for (let i = 0; i < N; i++) { if (stop()) throw Error('Stopped.'); if (err) throw err; reel.render(x, i / FPS); const f = new VideoFrame(canvas, { timestamp: Math.round(i * 1e6 / FPS), duration: Math.round(1e6 / FPS) }); ve.encode(f, { keyFrame: i % 60 === 0 }); f.close(); while (ve.encodeQueueSize > 6) await new Promise(r => { ve.addEventListener('dequeue', r, { once: true }); setTimeout(r, 60) }); await breathe(); const el = (performance.now() - t0) / 1000; onProgress((i + 1) / N, i < 8 ? null : el / (i + 1) * (N - i - 1)) }
    await ve.flush();
    if (ac) { const buf = await makeAudio(reel), ae = new AudioEncoder({ output: (c, m) => mux.addAudioChunk(c, m), error: e => err = e }); ae.configure(ac[0]); const L = buf.getChannelData(0), Rr = buf.getChannelData(1); for (let o = 0; o < L.length; o += 4800) { const l = Math.min(4800, L.length - o), d = new Float32Array(l * 2); d.set(L.subarray(o, o + l), 0); d.set(Rr.subarray(o, o + l), l); const ad = new AudioData({ format: 'f32-planar', sampleRate: 48000, numberOfFrames: l, numberOfChannels: 2, timestamp: Math.round(o / 48000 * 1e6), data: d }); ae.encode(ad); ad.close() } await ae.flush(); ae.close() }
    if (err) throw err; mux.finalize();
  } finally { if (ve.state !== 'closed') ve.close() }
  return new Blob([target.buffer], { type: 'video/mp4' });
}
