# 🎮 BLOCK BLITZ

**BLOCK BLITZ** is a browser-based block puzzle game developed using React.js and Java Spring Boot.

The game allows players to place different blocks on an 8×8 board, clear complete rows and columns, and achieve higher scores.

## 🚀 Features

- 8×8 Game Board
- Interactive Block Placement
- Score System
- Best Score Tracking
- Combo Counter
- Row and Column Clearing
- Game Over Detection
- Restart Game
- Game History
- Backend API Integration

## 🛠️ Technologies Used

### Frontend
- React.js
- JavaScript
- HTML5
- CSS3
- Vite

### Backend
- Java
- Spring Boot
- REST API

## 📁 Project Structure

- `client/` – React frontend
- `server/` – Node.js backend (additional backend files)
- `README.md` – Project documentation

## 💻 Run Frontend Locally

1. Clone the repository.
2. Open the project folder.
3. Navigate to the client folder:

```bash
cd client
```

4. Install dependencies:

```bash
npm install
```

5. Start the frontend:

```bash
npm run dev
```

Frontend runs at `http://localhost:5173`.

## ⚙️ Backend API

The Spring Boot backend runs locally on port `8080`.

Available endpoints:

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/games/test` | Test backend |
| POST | `/api/games/start` | Start a new game |
| POST | `/api/games/complete` | Complete and save score |
| GET | `/api/games/history` | Get game history |

**Note:** Game history currently uses temporary in-memory storage and resets when the backend restarts.

## 👩‍💻 Developer

**Kiran Sarkate**

Full Stack Development Intern
