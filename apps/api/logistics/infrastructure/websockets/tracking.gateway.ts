import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';

@WebSocketGateway({
  cors: { origin: '*' },
})
export class TrackingGateway {
  @WebSocketServer()
  server: Server;

  @SubscribeMessage('track-driver')
  handleTrackDriver(
    @MessageBody() data: { driverId: string },
    @ConnectedSocket() client: Socket,
  ) {
    client.join(`driver-${data.driverId}`);
    console.log(`Cliente siguiendo al conductor ${data.driverId}`);
    return { event: 'tracking-started', driverId: data.driverId };
  }

  emitDriverLocation(driverId: string, lat: number, lng: number) {
    this.server.to(`driver-${driverId}`).emit('driver-moved', {
      driverId,
      lat,
      lng,
      timestamp: new Date(),
    });
  }

  handleDisconnect(client: Socket) {
    console.log(`Cliente desconectado: ${client.id}`);
  }
}
