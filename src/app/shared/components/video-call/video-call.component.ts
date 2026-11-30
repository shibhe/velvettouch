import {
  Component,
  ElementRef,
  EventEmitter,
  Input,
  OnDestroy,
  OnInit,
  Output,
  ViewChild,
} from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  InteractiveService,
  PremiumService,
  RealtimeService,
  VideoCallSessionItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-video-call',
  templateUrl: './video-call.component.html',
})
export class VideoCallComponent implements OnInit, OnDestroy {
  @Input() session!: VideoCallSessionItem;
  @Input() isCaller = true;
  @Output() closed = new EventEmitter<void>();

  @ViewChild('localVideo') localVideoRef?: ElementRef<HTMLVideoElement>;
  @ViewChild('remoteVideo') remoteVideoRef?: ElementRef<HTMLVideoElement>;

  private destroy$ = new Subject<void>();
  private pc: RTCPeerConnection | null = null;
  private localStream: MediaStream | null = null;
  private secondsTimer: any;
  private billingTimer: any;

  elapsedSeconds = 0;
  mutedAudio = false;
  cameraOff = false;
  connectionStatus = 'Initializing secure WebRTC session...';
  tipFeedback = '';

  constructor(
    private interactiveService: InteractiveService,
    private realtimeService: RealtimeService,
    private premiumService: PremiumService
  ) {}

  ngOnInit(): void {
    this.listenSignals();
    this.setupMediaAndPeer();

    this.secondsTimer = setInterval(() => {
      if (this.session?.status === 'ACTIVE') {
        this.elapsedSeconds++;
      }
    }, 1000);

    // Caller meters 1 minute every 60s on non-VIBE_CHECK active calls
    if (this.isCaller && this.session?.callType !== 'VIBE_CHECK') {
      this.billingTimer = setInterval(() => {
        if (this.session?.status === 'ACTIVE') {
          this.interactiveService
            .meterCallMinute(this.session.callSessionId)
            .pipe(takeUntil(this.destroy$))
            .subscribe({
              next: (res) => {
                if (res?.response) this.session = res.response;
                if (!res?.success) {
                  this.connectionStatus = res?.message || 'Call ended (insufficient credits).';
                  this.hangUp();
                }
              },
              error: () => {
                this.connectionStatus = 'Billing stopped — ending call.';
                this.hangUp();
              },
            });
        }
      }, 60000);
    }
  }

  get formattedElapsed(): string {
    const mins = Math.floor(this.elapsedSeconds / 60).toString().padStart(2, '0');
    const secs = (this.elapsedSeconds % 60).toString().padStart(2, '0');
    return `${mins}:${secs}`;
  }

  private async setupMediaAndPeer(): Promise<void> {
    if (typeof RTCPeerConnection === 'undefined') {
      this.connectionStatus = 'WebRTC not supported by this browser.';
      return;
    }

    try {
      const wantsVideo = this.session?.callType !== 'VOICE';
      if (navigator.mediaDevices?.getUserMedia) {
        this.localStream = await navigator.mediaDevices.getUserMedia({
          audio: true,
          video: wantsVideo,
        });
        if (this.localVideoRef?.nativeElement) {
          this.localVideoRef.nativeElement.srcObject = this.localStream;
        }
      }

      this.pc = new RTCPeerConnection({
        iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
      });

      this.localStream?.getTracks().forEach((track) => {
        this.pc?.addTrack(track, this.localStream!);
      });

      this.pc.ontrack = (event) => {
        if (this.remoteVideoRef?.nativeElement && event.streams[0]) {
          this.remoteVideoRef.nativeElement.srcObject = event.streams[0];
          this.connectionStatus = 'Encrypted Peer-to-Peer Stream Live';
        }
      };

      this.pc.onicecandidate = (event) => {
        if (event.candidate && this.session) {
          this.interactiveService
            .sendSignal(this.session.callSessionId, 'ice-candidate', JSON.stringify(event.candidate))
            .pipe(takeUntil(this.destroy$))
            .subscribe();
        }
      };

      if (this.isCaller) {
        this.connectionStatus =
          this.session.status === 'ACTIVE' ? 'Negotiating encrypted stream...' : 'Ringing companion...';
        if (this.session.status === 'ACTIVE') {
          await this.createAndSendOffer();
        }
      } else {
        this.connectionStatus = 'Waiting for caller offer...';
      }
    } catch {
      this.connectionStatus = 'Camera/microphone permission unavailable (audio-only or preview mode).';
    }
  }

  private async createAndSendOffer(): Promise<void> {
    if (!this.pc || !this.session) return;
    const offer = await this.pc.createOffer();
    await this.pc.setLocalDescription(offer);
    this.interactiveService
      .sendSignal(this.session.callSessionId, 'offer', JSON.stringify(offer))
      .pipe(takeUntil(this.destroy$))
      .subscribe();
  }

  private listenSignals(): void {
    this.realtimeService.events$
      .pipe(takeUntil(this.destroy$))
      .subscribe(async (ev) => {
        if (!this.session) return;
        if (ev.eventType === 'VIDEO_CALL_ACCEPTED' && ev.data?.callSessionId === this.session.callSessionId) {
          this.session = { ...this.session, ...ev.data, status: 'ACTIVE' };
          this.connectionStatus = 'Connected! Starting WebRTC handshake...';
          if (this.isCaller) {
            await this.createAndSendOffer();
          }
        } else if (
          (ev.eventType === 'VIDEO_CALL_ENDED' || ev.eventType === 'VIDEO_CALL_DECLINED') &&
          ev.data?.callSessionId === this.session.callSessionId
        ) {
          this.connectionStatus = ev.message || 'Call ended.';
          this.cleanupMedia();
          this.closed.emit();
        } else if (ev.eventType === 'WEBRTC_SIGNAL' && ev.data?.callSessionId === this.session.callSessionId && this.pc) {
          try {
            const payload = JSON.parse(ev.data.payloadJson);
            if (ev.data.signalType === 'offer') {
              await this.pc.setRemoteDescription(new RTCSessionDescription(payload));
              const answer = await this.pc.createAnswer();
              await this.pc.setLocalDescription(answer);
              this.interactiveService
                .sendSignal(this.session.callSessionId, 'answer', JSON.stringify(answer))
                .pipe(takeUntil(this.destroy$))
                .subscribe();
            } else if (ev.data.signalType === 'answer') {
              await this.pc.setRemoteDescription(new RTCSessionDescription(payload));
            } else if (ev.data.signalType === 'ice-candidate') {
              await this.pc.addIceCandidate(new RTCIceCandidate(payload));
            }
          } catch {
            // ignore out-of-order signaling frame
          }
        }
      });
  }

  toggleAudio(): void {
    this.mutedAudio = !this.mutedAudio;
    this.localStream?.getAudioTracks().forEach((t) => (t.enabled = !this.mutedAudio));
  }

  toggleVideo(): void {
    this.cameraOff = !this.cameraOff;
    this.localStream?.getVideoTracks().forEach((t) => (t.enabled = !this.cameraOff));
  }

  sendQuickGift(giftType: 'ROSE' | 'CHAMPAGNE' | 'DIAMOND'): void {
    if (!this.session) return;
    this.premiumService
      .sendGift({
        recipientUserId: this.session.escortUserId,
        giftType,
        message: `Live tip during call ${this.session.roomCode}`,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.tipFeedback = res?.message || `Sent ${giftType}!`;
          setTimeout(() => (this.tipFeedback = ''), 4000);
        },
        error: (err) => {
          this.tipFeedback = err?.error?.message || 'Unable to send tip.';
        },
      });
  }

  hangUp(): void {
    if (this.session) {
      this.interactiveService
        .endCall(this.session.callSessionId)
        .pipe(takeUntil(this.destroy$))
        .subscribe({ complete: () => this.closed.emit(), error: () => this.closed.emit() });
    } else {
      this.closed.emit();
    }
    this.cleanupMedia();
  }

  private cleanupMedia(): void {
    if (this.secondsTimer) clearInterval(this.secondsTimer);
    if (this.billingTimer) clearInterval(this.billingTimer);
    this.localStream?.getTracks().forEach((t) => t.stop());
    this.localStream = null;
    this.pc?.close();
    this.pc = null;
  }

  ngOnDestroy(): void {
    this.cleanupMedia();
    this.destroy$.next();
    this.destroy$.complete();
  }
}
