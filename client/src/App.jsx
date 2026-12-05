
import { useEffect, useState } from 'react'
import './App.css'
import { playSound } from './sound'

const BOARD_SIZE = 8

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

function createEmptyBoard() {
  return Array.from(
    { length: BOARD_SIZE },
    () => Array(BOARD_SIZE).fill(null)
  )
}

function createPieces() {
  return Array.from({ length: 3 }, () => {
    const shape = SHAPES[
      Math.floor(Math.random() * SHAPES.length)
    ]

    return {
      shape,
      color: COLORS[
        Math.floor(Math.random() * COLORS.length)
      ],
      id: Math.random().toString(36).slice(2),
    }
  })
}

function canPlace(board, piece, row, col) {
  if (!piece) return false

  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c]) {
        const newRow = row + r
        const newCol = col + c

        if (
          newRow < 0 ||
          newRow >= BOARD_SIZE ||
          newCol < 0 ||
          newCol >= BOARD_SIZE ||
          board[newRow][newCol] !== null
        ) {
          return false
        }
      }
    }
  }

  return true
}

function hasAnyMove(board, pieces) {
  return pieces.some(piece => {
    if (!piece) return false

    for (let row = 0; row < BOARD_SIZE; row++) {
      for (let col = 0; col < BOARD_SIZE; col++) {
        if (canPlace(board, piece, row, col)) {
          return true
        }
      }
    }

    return false
  })
}

function App() {
  const [board, setBoard] = useState(createEmptyBoard)
  const [pieces, setPieces] = useState(createPieces)
  const [selectedPiece, setSelectedPiece] = useState(null)
  const [score, setScore] = useState(0)
  const [bestScore, setBestScore] = useState(
    () => Number(localStorage.getItem('blockBlitzBest')) || 0
  )
  const [combo, setCombo] = useState(0)
  const [gameOver, setGameOver] = useState(false)
  const [soundOn, setSoundOn] = useState(true)

  useEffect(() => {
    localStorage.setItem('blockBlitzBest', String(bestScore))
  }, [bestScore])

  function play(type) {
    if (soundOn) playSound(type)
  }

  function selectPiece(index) {
    if (gameOver || !pieces[index]) return

    setSelectedPiece(index)
    play('select')
  }

  function placeBlock(row, col, pieceIndex = selectedPiece) {
    if (
      gameOver ||
      pieceIndex === null ||
      pieceIndex === undefined
    ) return

    const piece = pieces[pieceIndex]

    if (!piece) return

    if (!canPlace(board, piece, row, col)) {
      play('click')
      return
    }

    const newBoard = board.map(line => [...line])

    let blockCount = 0

    piece.shape.forEach((line, r) => {
      line.forEach((cell, c) => {
        if (cell) {
          newBoard[row + r][col + c] = piece.color
          blockCount++
        }
      })
    })

    play('place')

    const fullRows = []
    const fullCols = []

    for (let r = 0; r < BOARD_SIZE; r++) {
      if (newBoard[r].every(cell => cell !== null)) {
        fullRows.push(r)
      }
    }

    for (let c = 0; c < BOARD_SIZE; c++) {
      let full = true

      for (let r = 0; r < BOARD_SIZE; r++) {
        if (newBoard[r][c] === null) {
          full = false
          break
        }
      }

      if (full) fullCols.push(c)
    }

    const totalCleared = fullRows.length + fullCols.length

    if (totalCleared > 0) {
      for (const r of fullRows) {
        for (let c = 0; c < BOARD_SIZE; c++) {
          newBoard[r][c] = null
        }
      }

      for (const c of fullCols) {
        for (let r = 0; r < BOARD_SIZE; r++) {
          newBoard[r][c] = null
        }
      }

      play(totalCleared > 1 ? 'combo' : 'clear')
      setCombo(previous => previous + 1)
    } else {
      setCombo(0)
    }

    const earnedPoints = blockCount + totalCleared * 10

    const newScore = score + earnedPoints

    setBoard(newBoard)
    setScore(newScore)

    if (newScore > bestScore) {
      setBestScore(newScore)
    }

    const updatedPieces = pieces.map((item, index) =>
      index === pieceIndex ? null : item
    )

    const remainingPieces = updatedPieces.filter(Boolean)

    if (remainingPieces.length === 0) {
      setPieces(createPieces())
      setSelectedPiece(null)
      return
    }

    setPieces(updatedPieces)
    setSelectedPiece(null)

    if (!hasAnyMove(newBoard, remainingPieces)) {
      setGameOver(true)
      play('gameover')
    }
  }

  function restartGame() {
    setBoard(createEmptyBoard())
    setPieces(createPieces())
    setSelectedPiece(null)
    setScore(0)
    setCombo(0)
    setGameOver(false)
    play('click')
  }

  function handleDragStart(event, index) {
    if (!pieces[index] || gameOver) {
      event.preventDefault()
      return
    }

    event.dataTransfer.setData('pieceIndex', String(index))
    setSelectedPiece(index)
  }

  function handleDrop(event, row, col) {
    event.preventDefault()

    const index = Number(
      event.dataTransfer.getData('pieceIndex')
    )

    if (Number.isInteger(index)) {
      placeBlock(row, col, index)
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
            <h2>Block Blitz</h2>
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
            <span>YOUR SCORE</span>
            <strong>{score}</strong>
          </div>

          <div className="stat-card">
            <span>BEST SCORE</span>
            <strong>{bestScore}</strong>
          </div>

          <div className="stat-card">
            <span>COMBO</span>
            <strong>{combo} 🔥</strong>
          </div>
        </section>

        <section className="game-layout">
          <div className="board-section">
            <div className="section-heading">
              <h3>Game Board</h3>
              <span>8 × 8</span>
            </div>

            <div className="board">
              {board.map((row, rowIndex) =>
                row.map((cell, colIndex) => (
                  <div
                    key={`${rowIndex}-${colIndex}`}
                    className={`board-cell ${cell ? 'filled' : ''}`}
                    style={{
                      backgroundColor: cell || undefined,
                    }}
                    onClick={() => placeBlock(rowIndex, colIndex)}
                    onDragOver={event => event.preventDefault()}
                    onDrop={event =>
                      handleDrop(event, rowIndex, colIndex)
                    }
                  />
                ))
              )}
            </div>

            <p className="board-hint">
              Select a block and tap a board cell to place it.
            </p>
          </div>

          <aside className="pieces-section">
            <div className="section-heading">
              <h3>Your Blocks</h3>
              <span>{pieces.filter(Boolean).length} LEFT</span>
            </div>

            <div className="pieces-list">
              {pieces.map((piece, index) => (
                <button
                  key={piece?.id || `empty-${index}`}
                  className={`piece-card ${
                    selectedPiece === index ? 'selected' : ''
                  } ${!piece ? 'used' : ''}`}
                  onClick={() => selectPiece(index)}
                  draggable={Boolean(piece)}
                  onDragStart={event =>
                    handleDragStart(event, index)
                  }
                  disabled={!piece || gameOver}
                >
                  {piece ? (
                    <div className="piece-grid">
                      {piece.shape.map((row, r) =>
                        row.map((cell, c) => (
                          <div
                            key={`${r}-${c}`}
                            className="piece-cell"
                            style={{
                              backgroundColor: cell
                                ? piece.color
                                : 'transparent',
                            }}
                          />
                        ))
                      )}
                    </div>
                  ) : (
                    <span className="used-label">USED</span>
                  )}
                </button>
              ))}
            </div>

            <div className="instructions">
              <h3>How to Play</h3>
              <p>1. Select any available block.</p>
              <p>2. Place it on the game board.</p>
              <p>3. Complete rows or columns to clear them.</p>
              <p>4. Keep playing and beat your best score!</p>
            </div>
          </aside>
        </section>
      </main>

      {gameOver && (
        <div className="game-over-overlay">
          <div className="game-over-card">
            <div className="game-over-icon">✦</div>
            <p className="eyebrow">NICE TRY!</p>
            <h2>Game Over</h2>
            <p>No more valid moves available.</p>

            <div className="final-score">
              <span>FINAL SCORE</span>
              <strong>{score}</strong>
            </div>

            <button className="restart-button" onClick={restartGame}>
              ↻ Play Again
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default App
