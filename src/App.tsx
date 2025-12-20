import React, { useState, useEffect, useCallback } from 'react';
import GameLobby from './components/GameLobby';
import GameBoard from './components/GameBoard';
import chessSocket from './services/chessSocket';
import './App.css';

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

interface Player {
  name: string;
  color: string;
}

function App() {
  const [gameState, setGameState] = useState<GameState | null>(null);
  const [playerColor, setPlayerColor] = useState<string | null>(null);
  const [players, setPlayers] = useState<Player[]>([]);
  const [availableRooms, setAvailableRooms] = useState<string[]>([]);
  const [gameStatus, setGameStatus] = useState<'lobby' | 'waiting' | 'playing' | 'finished'>('lobby');
  const [gameResult, setGameResult] = useState<{ reason: string; winner: string | null } | undefined>(undefined);
  const [messages, setMessages] = useState<Array<{ playerName: string; text: string; timestamp: number }>>([]);

  // Підключення до серверу
  useEffect(() => {
    chessSocket.connect();

    return () => {
      chessSocket.disconnect();
    };
  }, []);

  // Слухачі подій
  useEffect(() => {
    const handleGameStarted = (data: { players: Player[]; gameState: GameState }) => {
      setPlayers(data.players);
      setGameState(data.gameState);
      setGameStatus('playing');
      setGameResult(undefined);
    };

    const handleMoveMade = (data: { from: string; to: string; gameState: GameState }) => {
      setGameState(data.gameState);
    };

    const handleGameOver = (data: { reason: string; winner: string | null }) => {
      setGameResult(data);
      setGameStatus('finished');
    };

    const handleNewGameStarted = (data: { gameState: GameState }) => {
      setGameState(data.gameState);
      setGameStatus('playing');
      setGameResult(undefined);
      setMessages([]);
    };

    const handleRoomsUpdated = (roomIds: string[]) => {
      setAvailableRooms(roomIds);
    };

    const handleMessage = (data: { playerName: string; text: string; timestamp: number }) => {
      setMessages(prev => [...prev, data]);
    };

    chessSocket.on('game_started', handleGameStarted);
    chessSocket.on('move_made', handleMoveMade);
    chessSocket.on('game_over', handleGameOver);
    chessSocket.on('new_game_started', handleNewGameStarted);
    chessSocket.on('rooms_updated', handleRoomsUpdated);
    chessSocket.on('message', handleMessage);

    return () => {
      chessSocket.off('game_started', handleGameStarted);
      chessSocket.off('move_made', handleMoveMade);
      chessSocket.off('game_over', handleGameOver);
      chessSocket.off('new_game_started', handleNewGameStarted);
      chessSocket.off('rooms_updated', handleRoomsUpdated);
      chessSocket.off('message', handleMessage);
    };
  }, []);

  const handleCreateRoom = useCallback(async (playerName: string) => {
    try {
      const response: any = await chessSocket.createRoom(playerName);
      setPlayerColor(response.playerColor);
      setGameState(response.gameState);
      setGameStatus('waiting');
    } catch (error) {
      console.error('Помилка при створенні кімнати:', error);
    }
  }, []);

  const handleJoinRoom = useCallback(async (roomId: string, playerName: string) => {
    try {
      const response: any = await chessSocket.joinRoom(roomId, playerName);
      setPlayerColor(response.playerColor);
      setGameState(response.gameState);
      setPlayers(response.players);
      setGameStatus('waiting');
    } catch (error) {
      console.error('Помилка при приєднанні до кімнати:', error);
    }
  }, []);

  const handleMovePiece = useCallback(async (from: string, to: string) => {
    try {
      await chessSocket.makeMove(from, to);
    } catch (error) {
      console.error('Помилка при ході:', error);
    }
  }, []);

  const handleNewGame = useCallback(async () => {
    try {
      await chessSocket.requestNewGame();
    } catch (error) {
      console.error('Помилка при запиті на нову гру:', error);
    }
  }, []);

  const handleSendMessage = useCallback((message: string) => {
    chessSocket.sendMessage(message);
  }, []);

  if (gameStatus === 'lobby') {
    return (
      <GameLobby
        onCreateRoom={handleCreateRoom}
        onJoinRoom={handleJoinRoom}
        availableRooms={availableRooms}
      />
    );
  }

  if (!gameState || !playerColor) {
    return <div className="loading">Завантаження...</div>;
  }

  return (
    <GameBoard
      gameState={gameState}
      playerColor={playerColor}
      players={players}
      onMovePiece={handleMovePiece}
      gameStatus={gameStatus === 'waiting' ? 'waiting' : 'playing'}
      gameResult={gameResult}
      onNewGame={handleNewGame}
      messages={messages}
      onSendMessage={handleSendMessage}
    />
  );
}

export default App;
