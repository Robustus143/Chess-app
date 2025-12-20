import io, { Socket } from 'socket.io-client';

type EventCallback = (data?: any) => void;

class ChessSocket {
  socket: Socket | null = null;
  listeners: { [key: string]: EventCallback[] } = {};

  connect(): void {
    this.socket = io('http://localhost:4000', {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionAttempts: 10
    });

    this.socket.on('connect', () => {
      console.log('Підключено до сервера');
      this.emit('connected');
    });

    this.socket.on('disconnect', () => {
      console.log('Відключено від сервера');
      this.emit('disconnected');
    });

    this.socket.on('game_started', (data: any) => {
      this.emit('game_started', data);
    });

    this.socket.on('move_made', (data: any) => {
      this.emit('move_made', data);
    });

    this.socket.on('game_over', (data: any) => {
      this.emit('game_over', data);
    });

    this.socket.on('new_game_started', (data: any) => {
      this.emit('new_game_started', data);
    });

    this.socket.on('player_disconnected', (data: any) => {
      this.emit('player_disconnected', data);
    });

    this.socket.on('message', (data: any) => {
      this.emit('message', data);
    });

    this.socket.on('rooms_updated', (data: any) => {
      this.emit('rooms_updated', data);
    });
  }

  disconnect(): void {
    if (this.socket) {
      this.socket.disconnect();
    }
  }

  emit(event: string, data?: any): void {
    if (this.listeners[event]) {
      this.listeners[event].forEach((callback: EventCallback) => callback(data));
    }
  }

  on(event: string, callback: EventCallback): void {
    if (!this.listeners[event]) {
      this.listeners[event] = [];
    }
    this.listeners[event].push(callback);
  }

  off(event: string, callback: EventCallback): void {
    if (this.listeners[event]) {
      this.listeners[event] = this.listeners[event].filter((cb: EventCallback) => cb !== callback);
    }
  }

  createRoom(playerName: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.socket?.emit('create_room', playerName, (response: any) => {
        if (response.success) {
          resolve(response);
        } else {
          reject(response.error);
        }
      });
    });
  }

  joinRoom(roomId: string, playerName: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.socket?.emit('join_room', roomId, playerName, (response: any) => {
        if (response.success) {
          resolve(response);
        } else {
          reject(response.error);
        }
      });
    });
  }

  makeMove(from: string, to: string, promotion?: string): Promise<any> {
    return new Promise((resolve, reject) => {
      this.socket?.emit('make_move', { from, to, promotion }, (response: any) => {
        if (response.success) {
          resolve(response);
        } else {
          reject(response.error);
        }
      });
    });
  }

  requestNewGame(): Promise<any> {
    return new Promise((resolve, reject) => {
      this.socket?.emit('request_new_game', (response: any) => {
        if (response.success) {
          resolve(response);
        } else {
          reject(response.error);
        }
      });
    });
  }

  sendMessage(message: string): void {
    this.socket?.emit('send_message', message);
  }
}

const chessSocket = new ChessSocket();
export default chessSocket;
