import React, { useState } from 'react';
import './GameLobby.css';

interface GameLobbyProps {
  onCreateRoom: (playerName: string) => void;
  onJoinRoom: (roomId: string, playerName: string) => void;
  availableRooms: string[];
}

const GameLobby: React.FC<GameLobbyProps> = ({ onCreateRoom, onJoinRoom, availableRooms }) => {
  const [playerName, setPlayerName] = useState('');
  const [selectedRoomId, setSelectedRoomId] = useState('');
  const [gameMode, setGameMode] = useState<'create' | 'join' | null>(null);

  const handleCreateRoom = () => {
    if (playerName.trim()) {
      onCreateRoom(playerName);
    }
  };

  const handleJoinRoom = () => {
    if (playerName.trim() && selectedRoomId) {
      onJoinRoom(selectedRoomId, playerName);
    }
  };

  return (
    <div className="game-lobby">
      <div className="lobby-container">
        <h1>♟️ Шахи Онлайн ♟️</h1>
        
        <div className="player-name-input">
          <input
            type="text"
            value={playerName}
            onChange={(e) => setPlayerName(e.target.value)}
            placeholder="Введіть ваше ім'я"
            maxLength={20}
          />
        </div>

        {!gameMode ? (
          <div className="mode-selection">
            <button 
              className="btn btn-primary"
              onClick={() => setGameMode('create')}
            >
              Створити кімнату
            </button>
            <button 
              className="btn btn-secondary"
              onClick={() => setGameMode('join')}
            >
              Приєднатися до кімнати
            </button>
          </div>
        ) : gameMode === 'create' ? (
          <div className="create-room-section">
            <p>Ви створюєте нову кімнату</p>
            <button 
              className="btn btn-success"
              onClick={handleCreateRoom}
              disabled={!playerName.trim()}
            >
              Створити кімнату
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => setGameMode(null)}
            >
              Назад
            </button>
          </div>
        ) : (
          <div className="join-room-section">
            <div className="rooms-list">
              <h3>Доступні кімнати:</h3>
              {availableRooms.length === 0 ? (
                <p className="no-rooms">Нема доступних кімнат</p>
              ) : (
                <div className="room-buttons">
                  {availableRooms.map((roomId) => (
                    <button
                      key={roomId}
                      className={`room-btn ${selectedRoomId === roomId ? 'selected' : ''}`}
                      onClick={() => setSelectedRoomId(roomId)}
                    >
                      {roomId}
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button 
              className="btn btn-success"
              onClick={handleJoinRoom}
              disabled={!playerName.trim() || !selectedRoomId}
            >
              Приєднатися
            </button>
            <button 
              className="btn btn-outline"
              onClick={() => {
                setGameMode(null);
                setSelectedRoomId('');
              }}
            >
              Назад
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default GameLobby;
