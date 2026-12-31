
import { useEffect, useState, useRef } from 'react'
import './App.css'

const API_URL = 'http://localhost:5000/api/games'
const SIZE = 8

const SHAPES = [
  [[1]],
  [[1, 1]],
  [[1], [1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [[1, 1], [1, 1]],
  [[1, 0], [1, 1]],
  [[0, 1], [1, 1]],
  [[1, 1, 1], [0, 1, 0]],
  [[1, 0], [1, 0], [1, 1]],
  [[0, 1], [0, 1], [1, 1]],
  [[1, 1, 1], [1, 0, 0]],
]

const COLORS = [
  '#9B7BFF',
  '#FFB45E',
  '#51D6C5',
  '#FF729D',
  '#6EA8FF',
  '#F5D76E',
]

function emptyBoard() {
  return Array.from({ length: SIZE }, () =>
    Array(SIZE).fill(null)
  )
}

function newPieces() {
  return Array.from({ length: 3 }, () => ({
    id: Math.random().toString(36).slice(2),
    shape: SHAPES[Math.floor(Math.random() * SHAPES.length)],
    color: COLORS[Math.floor(Math.random() * COLORS.length)],
  }))
}

function canPlace(board, piece, row, col) {
  if (!piece) return false

  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (!piece.shape[r][c]) continue

      const y = row + r
      const x = col + c

      if (
        y < 0 ||
        y >= SIZE ||
        x < 0 ||
        x >= SIZE ||
        board[y][x] !== null
      ) {
        return false
      }
    }
  }

  return true
}

function hasMove(board, pieces) {
  return pieces.some(piece => {
    if (!piece) return false

    for (let r = 0; r < SIZE; r++) {
      for (let c = 0; c < SIZE; c++) {
        if (canPlace(board, piece, r, c)) {
          return true
        }
      }
    }

    return false
  })
}

export default function App() {
  const [board, setBoard] = useState(emptyBoard)
  const [pieces, setPieces] = useState(newPieces)
  const [selected, setSelected] = useState(null)
  const [hover, setHover] = useState(null)

  const [score, setScore] = useState(0)
  const [best, setBest] = useState(
    () => Number(localStorage.getItem('blockBlitzBest') || 0)
  )

  const [combo, setCombo] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [soundOn, setSoundOn] = useState(true)

  const [clearingCells, setClearingCells] = useState([])
  const [isClearing, setIsClearing] = useState(false)

  const [gameId, setGameId] = useState(null)
  const [gameHistory, setGameHistory] = useState([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState('')

  const gameStarted = useRef(false)
  const completedGameId = useRef(null)
  const clearTimer = useRef(null)

  useEffect(() => {
    localStorage.setItem('blockBlitzBest', String(best))
  }, [best])

  useEffect(() => {
    return () => {
      if (clearTimer.current) {
        clearTimeout(clearTimer.current)
      }
    }
  }, [])

  // Load Game History
  async function loadGameHistory() {
    try {
      setHistoryLoading(true)
      setHistoryError('')

      const response = await fetch(`${API_URL}/history`)
      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to load history')
      }

      setGameHistory(Array.isArray(data.games) ? data.games : [])
    } catch (error) {
      console.error('History Error:', error)
      setHistoryError('Unable to load game history.')
    } finally {
      setHistoryLoading(false)
    }
  }

  useEffect(() => {
    loadGameHistory()
  }, [])

  // Start Game API
  async function startGame() {
    try {
      setGameId(null)
      completedGameId.current = null

      const response = await fetch(`${API_URL}/start`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({}),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Unable to start game')
      }

      setGameId(data.game._id)
      console.log('Game Started:', data.game._id)
    } catch (error) {
      console.error('Start Game Error:', error)
    }
  }

  useEffect(() => {
    if (gameStarted.current) return

    gameStarted.current = true
    startGame()
  }, [])

  // Complete Game API
  useEffect(() => {
    if (!gameOver || !gameId) return
    if (completedGameId.current === gameId) return

    completedGameId.current = gameId

    async function completeGame() {
      try {
        const response = await fetch(`${API_URL}/complete`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            gameId,
            score,
          }),
        })

        const data = await response.json()

        if (!response.ok || !data.success) {
          throw new Error(data.message || 'Unable to save game')
        }

        console.log('Game Score Saved:', data.game)
        await loadGameHistory()
      } catch (error) {
        console.error('Complete Game Error:', error)
      }
    }

    completeGame()
  }, [gameOver, gameId, score])

  // Sound
  function playTone(type) {
    if (!soundOn) return

    try {
      const AudioContextClass =
        window.AudioContext || window.webkitAudioContext

      if (!AudioContextClass) return

      const audio = new AudioContextClass()
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()

      const frequencies = {
        select: 650,
        place: 350,
        clear: 800,
        combo: 1000,
        click: 500,
        gameover: 180,
      }

      const duration = type === 'gameover' ? 0.35 : 0.15

      oscillator.type = 'sine'
      oscillator.frequency.value = frequencies[type] || 500

      gain.gain.setValueAtTime(0.12, audio.currentTime)
      gain.gain.exponentialRampToValueAtTime(
        0.001,
        audio.currentTime + duration
      )

      oscillator.connect(gain)
      gain.connect(audio.destination)

      oscillator.start()
      oscillator.stop(audio.currentTime + duration)
      oscillator.onended = () => audio.close()
    } catch (error) {
      console.log('Audio unavailable:', error)
    }
  }

  // Select Block
  function selectPiece(index) {
    if (gameOver || isClearing || !pieces[index]) return

    setSelected(index)
    setHover(null)
    playTone('select')
  }

  // Preview
  function getPreview(row, col) {
    if (
      selected === null ||
      !hover ||
      !pieces[selected] ||
      isClearing
    ) {
      return null
    }

    const piece = pieces[selected]
    const valid = canPlace(board, piece, hover.row, hover.col)

    for (let r = 0; r < piece.shape.length; r++) {
      for (let c = 0; c < piece.shape[r].length; c++) {
        if (
          piece.shape[r][c] &&
          hover.row + r === row &&
          hover.col + c === col
        ) {
          return valid ? 'valid' : 'invalid'
        }
      }
    }

    return null
  }

  // Place Block and Calculate Score
  function placePiece(row, col, pieceIndex = selected) {
    if (
      gameOver ||
      isClearing ||
      pieceIndex === null ||
      pieceIndex === undefined
    ) {
      return
    }

    const piece = pieces[pieceIndex]
    if (!piece) return

    if (!canPlace(board, piece, row, col)) {
      playTone('click')
      return
    }

    const nextBoard = board.map(line => [...line])
    let blockCount = 0

    piece.shape.forEach((line, r) => {
      line.forEach((cell, c) => {
        if (cell) {
          nextBoard[row + r][col + c] = piece.color
          blockCount++
        }
      })
    })

    // Find complete rows
    const fullRows = []

    for (let r = 0; r < SIZE; r++) {
      if (nextBoard[r].every(cell => cell !== null)) {
        fullRows.push(r)
      }
    }

    // Find complete columns
    const fullCols = []

    for (let c = 0; c < SIZE; c++) {
      if (nextBoard.every(line => line[c] !== null)) {
        fullCols.push(c)
      }
    }

    const cleared = fullRows.length + fullCols.length

    const remaining = pieces.filter(
      (_, index) => index !== pieceIndex
    )

    const nextPieces = remaining.length === 0
      ? newPieces()
      : remaining

    // Score: points for each block placed and each cleared line
    const points = blockCount + cleared * 10
    const nextScore = score + points

    setScore(nextScore)

    if (nextScore > best) {
      setBest(nextScore)
    }

    if (cleared > 0) {
      setCombo(value => value + 1)
      playTone(cleared > 1 ? 'combo' : 'clear')
    } else {
      setCombo(0)
      playTone('place')
    }

    setPieces(nextPieces)
    setSelected(null)
    setHover(null)

    // No line to clear
    if (cleared === 0) {
      setBoard(nextBoard)

      if (!hasMove(nextBoard, nextPieces)) {
        setGameOver(true)
        playTone('gameover')
      }

      return
    }

    // Mark cells for animation
    const cellsToClear = []

    fullRows.forEach(r => {
      for (let c = 0; c < SIZE; c++) {
        cellsToClear.push(`${r}-${c}`)
      }
    })

    fullCols.forEach(c => {
      for (let r = 0; r < SIZE; r++) {
        cellsToClear.push(`${r}-${c}`)
      }
    })

    setBoard(nextBoard)
    setClearingCells([...new Set(cellsToClear)])
    setIsClearing(true)

    clearTimer.current = setTimeout(() => {
      const finalBoard = nextBoard.map(line => [...line])

      fullRows.forEach(r => {
        for (let c = 0; c < SIZE; c++) {
          finalBoard[r][c] = null
        }
      })

      fullCols.forEach(c => {
        for (let r = 0; r < SIZE; r++) {
          finalBoard[r][c] = null
        }
      })

      setBoard(finalBoard)
      setClearingCells([])
      setIsClearing(false)

      if (!hasMove(finalBoard, nextPieces)) {
        setGameOver(true)
        playTone('gameover')
      }
    }, 350)
  }

  // Restart
  function restartGame() {
    if (clearTimer.current) {
      clearTimeout(clearTimer.current)
      clearTimer.current = null
    }

    setBoard(emptyBoard())
    setPieces(newPieces())
    setSelected(null)
    setHover(null)
    setScore(0)
    setCombo(0)
    setClearingCells([])
    setIsClearing(false)
    setGameOver(false)

    startGame()
    playTone('click')
  }

  // Drag and Drop
  function handleDrop(event, row, col) {
    event.preventDefault()

    const index = Number(event.dataTransfer.getData('pieceIndex'))

    if (Number.isInteger(index) && index >= 0 && index < pieces.length) {
      placePiece(row, col, index)
    }
  }

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <div className="brand-icon">✦</div>
          <div>
            <h1>BLOCK BLITZ</h1>
            <p>PUZZLE YOUR WAY TO THE TOP</p>
          </div>
        </div>

        <button
          className="sound-button"
          onClick={() => setSoundOn(value => !value)}
        >
          {soundOn ? '🔊 Sound On' : '🔇 Sound Off'}
        </button>
      </header>

      <main className="game-container">
        <section className="game-heading">
          <div>
            <p className="eyebrow">WELCOME TO</p>
            <h1>Block Blitz</h1>
            <p className="subtitle">
              Place blocks, clear lines and beat your best score!
            </p>
          </div>

          <button className="restart-button" onClick={restartGame}>
            ↻ Restart
          </button>
        </section>

        <section className="stats">
          <div className="stat-card">
            <p>YOUR SCORE</p>
            <h2>{score}</h2>
          </div>

          <div className="stat-card">
            <p>BEST SCORE</p>
            <h2>{best}</h2>
          </div>

          <div className="stat-card">
            <p>COMBO</p>
            <h2>{combo} 🔥</h2>
          </div>
        </section>

        <section className="game-layout">
          <div className="board-section">
            <div className="section-heading">
              <h3>Game Board</h3>
              <span>8 × 8</span>
            </div>

            <div
              className="board"
              onMouseLeave={() => setHover(null)}
            >
              {board.map((line, row) =>
                line.map((cell, col) => {
                  const preview = getPreview(row, col)

                  const isClearingCell = clearingCells.includes(
                    `${row}-${col}`
                  )

                  let background = cell || '#302842'

                  if (preview === 'valid') {
                    background = '#39d99a'
                  }

                  if (preview === 'invalid') {
                    background = '#ff526b'
                  }

                  return (
                    <div
                      key={`${row}-${col}`}
                      className={[
                        'board-cell',
                        cell ? 'filled' : '',
                        preview ? `preview-${preview}` : '',
                        isClearingCell ? 'clearing' : '',
                      ].join(' ')}
                      style={{ backgroundColor: background }}
                      onMouseEnter={() => setHover({ row, col })}
                      onClick={() => placePiece(row, col)}
                      onDragOver={event => event.preventDefault()}
                      onDrop={event => handleDrop(event, row, col)}
                    />
                  )
                })
              )}
            </div>

            <p className="board-hint">
              Select a block below, then click an empty position on the board.
              You can also drag and drop blocks.
            </p>
          </div>

          <aside className="pieces-section">
            <div className="section-heading">
              <h3>Your Blocks</h3>
              <span>{pieces.length} LEFT</span>
            </div>

            <div className="pieces-list">
              {pieces.map((piece, index) => (
                <button
                  key={piece.id}
                  type="button"
                  className={`piece-card ${
                    selected === index ? 'selected' : ''
                  }`}
                  onClick={() => selectPiece(index)}
                  draggable={!isClearing && !gameOver}
                  onDragStart={event => {
                    if (isClearing || gameOver) {
                      event.preventDefault()
                      return
                    }

                    setSelected(index)

                    event.dataTransfer.setData(
                      'pieceIndex',
                      String(index)
                    )
                  }}
                >
                  <div
                    className="piece-grid"
                    style={{
                      gridTemplateColumns: `repeat(${piece.shape[0].length}, 1fr)`,
                    }}
                  >
                    {piece.shape.map((line, r) =>
                      line.map((cell, c) => (
                        <div
                          key={`${r}-${c}`}
                          className="piece-cell"
                          style={{
                            backgroundColor: cell
                              ? piece.color
                              : 'transparent',
                            boxShadow: cell
                              ? '0 2px 5px rgba(0,0,0,0.25)'
                              : 'none',
                          }}
                        />
                      ))
                    )}
                  </div>
                </button>
              ))}
            </div>

            <div className="instructions">
              <h3>How to Play</h3>
              <p>1. Select any available block.</p>
              <p>2. Click an empty position on the board.</p>
              <p>3. Complete rows or columns to clear them.</p>
              <p>4. Keep playing and beat your best score!</p>
            </div>
          </aside>
        </section>

        {/* GAME HISTORY */}
        <section
          className="game-history-section"
          style={{
            marginTop: '28px',
            padding: '22px',
            borderRadius: '18px',
            background: 'rgba(35, 27, 51, 0.72)',
            border: '1px solid rgba(255, 255, 255, 0.10)',
          }}
        >
          <div className="section-heading">
            <h3>Game History</h3>

            <button
              type="button"
              className="sound-button"
              onClick={loadGameHistory}
            >
              ↻ Refresh
            </button>
          </div>

          {historyLoading ? (
            <p style={{ color: '#c9bfd8' }}>
              Loading game history...
            </p>
          ) : historyError ? (
            <p style={{ color: '#ff8b9c' }}>
              {historyError}
            </p>
          ) : gameHistory.length === 0 ? (
            <p style={{ color: '#c9bfd8' }}>
              No completed games yet. Finish a game to see your history here.
            </p>
          ) : (
            <div style={{ display: 'grid', gap: '10px' }}>
              {gameHistory.map((game, index) => (
                <div
                  key={game._id || index}
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px',
                    padding: '14px 16px',
                    borderRadius: '12px',
                    background: 'rgba(255, 255, 255, 0.06)',
                    border: '1px solid rgba(255, 255, 255, 0.08)',
                  }}
                >
                  <div>
                    <strong style={{ display: 'block', color: '#ffffff' }}>
                      Game #{gameHistory.length - index}
                    </strong>

                    <span style={{ color: '#b9aecb', fontSize: '13px' }}>
                      {game.completedAt
                        ? new Date(game.completedAt).toLocaleString()
                        : 'Completion date unavailable'}
                    </span>
                  </div>

                  <div style={{ textAlign: 'right' }}>
                    <strong
                      style={{
                        color: '#51D6C5',
                        fontSize: '18px',
                      }}
                    >
                      {Number(game.score || 0)} pts
                    </strong>

                    <span
                      style={{
                        display: 'block',
                        color: '#9be7c9',
                        fontSize: '12px',
                        textTransform: 'capitalize',
                      }}
                    >
                      {game.status || 'completed'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* GAME OVER */}
      {gameOver && (
        <div className="game-over-overlay">
          <div className="game-over-card">
            <div className="game-over-icon">✦</div>
            <p className="eyebrow">NICE TRY!</p>
            <h2>Game Over</h2>
            <p>No more valid moves available.</p>

            <div className="final-score">
              <p>FINAL SCORE</p>
              <strong>{score}</strong>
            </div>

            <button
              className="restart-button"
              onClick={restartGame}
            >
              ↻ Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
