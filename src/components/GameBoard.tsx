import React, { useState } from 'react';
import { Chessboard as ChessboardComponent } from 'react-chessboard';
import './GameBoard.css';

interface GameState {
  board: any[];
  fen: string;
  turn: string;
  moves: any[];
  inCheck: boolean;
  inCheckmate: boolean;
  inDraw: boolean;
  inStalemate: boolean;
  lastMove?: { from: string; to: string };
}

interface GameBoardProps {
  gameState: GameState;
  playerColor: string;
  players: Array<{ name: string; color: string }>;
  onMovePiece: (from: string, to: string) => void;
  gameStatus: 'waiting' | 'playing' | 'finished';
  gameResult?: { reason: string; winner: string | null };
  onNewGame: () => void;
  messages: Array<{ playerName: string; text: string; timestamp: number }>;
  onSendMessage: (message: string) => void;
}

const GameBoard: React.FC<GameBoardProps> = ({
  gameState,
  playerColor,
  players,
  onMovePiece,
  gameStatus,
  gameResult,
  onNewGame,
  messages,
  onSendMessage
}) => {
  const [messageInput, setMessageInput] = useState('');

  const handlePieceDrop = (sourceSquare: string, targetSquare: string) => {
    if (gameStatus !== 'playing' || gameState.turn !== playerColor) {
      return false;
    }

    onMovePiece(sourceSquare, targetSquare);
    return true;
  };

  const handleSendMessage = () => {
    if (messageInput.trim()) {
      onSendMessage(messageInput);
      setMessageInput('');
    }
  };

  const getStatusText = () => {
    if (gameStatus === 'waiting') {
      return 'Чекаємо другого гравця...';
    }

    if (gameResult) {
      if (gameResult.reason === 'checkmate') {
        const winner = gameResult.winner === playerColor ? 'Ви' : 'Супротивник';
        return `${winner} виграли матом!`;
      } else if (gameResult.reason === 'stalemate') {
        return 'Патова позиція. Нічия!';
      } else if (gameResult.reason === 'draw') {
        return 'Нічия!';
      }
    }

    if (gameState.inCheckmate) {
      return 'Мат!';
    }
    if (gameState.inCheck) {
      return 'Шах!';
    }
    if (gameState.inStalemate) {
      return 'Пат!';
    }

    const currentPlayer = players.find(p => p.color === gameState.turn);
    return `Хід: ${currentPlayer?.name || (gameState.turn === 'w' ? 'Білі' : 'Чорні')}`;
  };

  return (
    <div className="game-board-container">
      <div className="board-section">
        <div className="board-wrapper">
          <div className="status-bar">
            <div className="status-text">{getStatusText()}</div>
            {gameResult && (
              <button className="btn-new-game" onClick={onNewGame}>
                Нова гра
              </button>
            )}
          </div>

          <div className="chessboard-wrapper">
            <ChessboardComponent
              boardPosition={gameState.fen}
              onPieceDrop={handlePieceDrop}
              boardOrientation={playerColor === 'w' ? 'white' : 'black'}
              areArrowsAllowed={false}
              arePiecesDraggable={gameStatus === 'playing' && gameState.turn === playerColor}
              customBoardStyle={{
                borderRadius: '4px',
                boxShadow: '0 5px 15px rgba(0, 0, 0, 0.2)'
              }}
            />
          </div>

          <div className="players-info">
            {players.map(player => (
              <div 
                key={player.color}
                className={`player-info ${gameState.turn === player.color ? 'active' : ''}`}
              >
                <span className="color-indicator" 
                      style={{ backgroundColor: player.color === 'w' ? '#ffffff' : '#000000' }}>
                </span>
                <span className="player-name">{player.name}</span>
                {gameState.turn === player.color && <span className="turn-indicator">▶</span>}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="chat-section">
        <div className="chat-header">
          <h3>Чат</h3>
        </div>
        <div className="messages-container">
          {messages.map((msg, idx) => (
            <div key={idx} className="message">
              <strong>{msg.playerName}:</strong>
              <span>{msg.text}</span>
            </div>
          ))}
        </div>
        <div className="message-input-group">
          <input
            type="text"
            value={messageInput}
            onChange={(e) => setMessageInput(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
            placeholder="Напишіть повідомлення..."
            maxLength={100}
          />
          <button onClick={handleSendMessage}>Відправити</button>
        </div>
      </div>
    </div>
  );
};

export default GameBoard;
