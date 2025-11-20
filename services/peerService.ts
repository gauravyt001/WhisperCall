/**
 * Service to handle WebRTC connections.
 * Uses PeerJS (loaded via CDN in index.html) to abstract the complex signaling handshake.
 * 
 * Host creates a Peer with ID: "whisper-room-{roomId}"
 * Guest connects to Peer ID: "whisper-room-{roomId}"
 */

export class PeerService {
  private peer: any = null;
  private call: any = null;
  private localStream: MediaStream | null = null;
  private remoteStreamCallback: ((stream: MediaStream) => void) | null = null;
  private closeCallback: (() => void) | null = null;
  private errorCallback: ((err: string) => void) | null = null;
  
  // Retry logic state
  private retryCount = 0;
  private maxRetries = 5;
  private targetRoomId: string | null = null;
  private cleanupBound: () => void;

  constructor() {
    this.cleanupBound = this.cleanup.bind(this);
  }

  /**
   * Start the service as a Host (Create Room)
   */
  async startAsHost(roomId: string, onRemoteStream: (stream: MediaStream) => void, onError: (err: string) => void, onClose: () => void) {
    this.remoteStreamCallback = onRemoteStream;
    this.errorCallback = onError;
    this.closeCallback = onClose;

    // Clean up on tab close to free the Room ID
    window.addEventListener('beforeunload', this.cleanupBound);

    try {
      this.localStream = await this.getUserMedia();
    } catch (e) {
      if (this.errorCallback) this.errorCallback("Microphone access denied.");
      return;
    }

    // Host uses a predictable ID so Guest can find them
    const peerId = `whisper-room-${roomId}`;
    
    // Destroy any existing peer with this ID first (rare edge case in SPA)
    if (window.Peer && this.peer) this.peer.destroy();

    this.peer = new window.Peer(peerId, {
      debug: 1,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' }, // Google's public STUN
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
    });

    this.peer.on('open', (id: string) => {
      console.log('Host Peer Opened:', id);
    });

    // Wait for incoming call
    this.peer.on('call', (incomingCall: any) => {
      console.log('Received incoming call');
      this.call = incomingCall;
      // Answer the call with our local stream
      this.call.answer(this.localStream);
      this.setupCallEvents(this.call);
    });

    this.peer.on('error', (err: any) => {
      console.error('Peer Error:', err);
      let msg = "Connection error.";
      if (err.type === 'unavailable-id') msg = "Room is already active or taken.";
      if (err.type === 'network') msg = "Network connection lost.";
      if (this.errorCallback) this.errorCallback(msg);
    });
  }

  /**
   * Start the service as a Guest (Join Room)
   */
  async startAsGuest(roomId: string, onRemoteStream: (stream: MediaStream) => void, onError: (err: string) => void, onClose: () => void) {
    this.remoteStreamCallback = onRemoteStream;
    this.errorCallback = onError;
    this.closeCallback = onClose;
    this.targetRoomId = roomId;
    this.retryCount = 0;

    window.addEventListener('beforeunload', this.cleanupBound);

    try {
      this.localStream = await this.getUserMedia();
    } catch (e) {
      if (this.errorCallback) this.errorCallback("Microphone access denied.");
      return;
    }

    // Guest uses random ID
    this.peer = new window.Peer(undefined, {
      debug: 1,
      config: {
        iceServers: [
          { urls: 'stun:stun.l.google.com:19302' },
          { urls: 'stun:stun1.l.google.com:19302' }
        ]
      }
    });

    this.peer.on('open', (id: string) => {
      console.log('Guest Peer Opened:', id);
      this.connectToHost();
    });

    this.peer.on('error', (err: any) => {
      console.error('Peer Error:', err);
      
      // Handle "Peer Unavailable" with Retry Logic
      if (err.type === 'peer-unavailable') {
        if (this.retryCount < this.maxRetries) {
          this.retryCount++;
          console.log(`Target peer not found. Retrying... (${this.retryCount}/${this.maxRetries})`);
          
          setTimeout(() => {
            if (this.peer && !this.peer.destroyed) {
              this.connectToHost();
            }
          }, 1500); // Wait 1.5s before retry
          return;
        } else {
          if (this.errorCallback) this.errorCallback("Room not found. Is the host waiting?");
          return;
        }
      }

      let msg = "Connection error.";
      if (err.type === 'network') msg = "Network error. Check connection.";
      if (this.errorCallback) this.errorCallback(msg);
    });
  }

  private connectToHost() {
    if (!this.targetRoomId || !this.peer || !this.localStream) return;
    
    const hostId = `whisper-room-${this.targetRoomId}`;
    console.log(`Calling ${hostId}...`);
    
    // Close existing call attempt if any
    if (this.call) {
      this.call.close();
    }

    try {
      this.call = this.peer.call(hostId, this.localStream);
      this.setupCallEvents(this.call);
    } catch (e) {
      console.error("Call creation failed", e);
    }
  }

  private async getUserMedia(): Promise<MediaStream> {
    return navigator.mediaDevices.getUserMedia({ audio: true, video: false });
  }

  private setupCallEvents(callInstance: any) {
    if (!callInstance) return;

    callInstance.on('stream', (remoteStream: MediaStream) => {
      console.log('Stream received');
      if (this.remoteStreamCallback) this.remoteStreamCallback(remoteStream);
    });

    callInstance.on('close', () => {
      console.log('Call closed');
      this.cleanup();
    });
    
    callInstance.on('error', (e: any) => {
        console.error("Call error", e);
        // We don't immediately cleanup on error, might be transient
    })
  }

  toggleMute(isMuted: boolean) {
    if (this.localStream) {
      this.localStream.getAudioTracks().forEach(track => {
        track.enabled = !isMuted;
      });
    }
  }

  cleanup() {
    window.removeEventListener('beforeunload', this.cleanupBound);
    
    if (this.closeCallback) this.closeCallback();
    
    if (this.call) {
      this.call.close();
    }
    if (this.peer) {
      this.peer.destroy();
    }
    if (this.localStream) {
      this.localStream.getTracks().forEach(track => track.stop());
    }

    this.peer = null;
    this.call = null;
    this.localStream = null;
    this.targetRoomId = null;
  }
}