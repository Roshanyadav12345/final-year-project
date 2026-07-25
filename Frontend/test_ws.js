import { Client } from '@stomp/stompjs';
import WebSocket from 'ws';

Object.assign(global, { WebSocket });

const client = new Client({
  brokerURL: 'ws://localhost:8080/ws-chat',
  connectHeaders: {
    Authorization: 'Bearer invalid_token_just_to_test_connection'
  },
  onConnect: () => {
    console.log('Connected');
    client.deactivate();
  },
  onStompError: (frame) => {
    console.log('Broker reported error: ' + frame.headers['message']);
    console.log('Additional details: ' + frame.body);
  },
  onWebSocketError: (e) => {
    console.log('WebSocket error', e);
  }
});

client.activate();
