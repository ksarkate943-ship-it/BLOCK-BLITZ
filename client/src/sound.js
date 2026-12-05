
let audioContext

function getAudio() {
  if (!audioContext) {
    audioContext = new (
      window.AudioContext || window.webkitAudioContext
    )()
  }

  if (audioContext.state === 'suspended') {
    audioContext.resume()
  }

  return audioContext
}

export function playSound(type = 'click') {
  try {
    const audio = getAudio()

    const sounds = {
      click: [500, 0.07],
      select: [650, 0.10],
      place: [350, 0.13],
      clear: [800, 0.20],
      combo: [1000, 0.25],
      gameover: [180, 0.35]
    }

    const [frequency, duration] =
      sounds[type] || sounds.click

    const oscillator = audio.createOscillator()
    const gain = audio.createGain()

    oscillator.type = 'sine'
    oscillator.frequency.setValueAtTime(
      frequency,
      audio.currentTime
    )

    gain.gain.setValueAtTime(
      0.12,
      audio.currentTime
    )

    gain.gain.exponentialRampToValueAtTime(
      0.001,
      audio.currentTime + duration
    )

    oscillator.connect(gain)
    gain.connect(audio.destination)

    oscillator.start()
    oscillator.stop(audio.currentTime + duration)

  } catch (error) {
    console.log('Audio unavailable:', error)
  }
}
