import { Injectable, NgZone, OnDestroy } from '@angular/core';
import { Observable, Subject } from 'rxjs';
import { environment } from 'src/environment/environment';

export interface RealtimeEventPayload {
  eventType: string;
  title: string;
  message: string;
  timestampUtc: string;
  data?: any;
}

@Injectable({
  providedIn: 'root',
})
export class RealtimeService implements OnDestroy {
  private eventSource: EventSource | null = null;
  private eventsSubject = new Subject<RealtimeEventPayload>();
  private connectedToken: string | null = null;

  public readonly events$: Observable<RealtimeEventPayload> = this.eventsSubject.asObservable();

  constructor(private ngZone: NgZone) {}

  connect(jwtToken: string | null | undefined): void {
    const token = (jwtToken || '').trim();
    if (!token || typeof EventSource === 'undefined') {
      this.disconnect();
      return;
    }

    if (this.eventSource && this.connectedToken === token) {
      return;
    }

    this.disconnect();
    this.connectedToken = token;

    const baseUrl = environment.apiUrl.endsWith('/') ? environment.apiUrl : `${environment.apiUrl}/`;
    const url = `${baseUrl}realtime/stream?access_token=${encodeURIComponent(token)}`;

    this.ngZone.runOutsideAngular(() => {
      try {
        const es = new EventSource(url);
        es.addEventListener('velvet', (ev: MessageEvent) => {
          try {
            const payload: RealtimeEventPayload = JSON.parse(ev.data);
            this.ngZone.run(() => this.eventsSubject.next(payload));
          } catch {
            // ignore malformed event frames
          }
        });
        es.onerror = () => {
          // EventSource auto-reconnects when network returns; close if closed state reached
          if (es.readyState === EventSource.CLOSED) {
            this.connectedToken = null;
          }
        };
        this.eventSource = es;
      } catch {
        this.connectedToken = null;
      }
    });
  }

  disconnect(): void {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
    this.connectedToken = null;
  }

  ngOnDestroy(): void {
    this.disconnect();
    this.eventsSubject.complete();
  }
}
