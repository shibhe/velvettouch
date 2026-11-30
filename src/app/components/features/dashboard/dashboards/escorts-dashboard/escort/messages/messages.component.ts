import { Component, OnDestroy, OnInit } from '@angular/core';
import { Subject, takeUntil } from 'rxjs';
import {
  DirectMessageItem,
  EnhancedMessageItem,
  EscortQuickReplyItem,
  EscortToolsService,
  InteractiveService,
  MessageThreadSummary,
  PlatformExtrasService,
  RoleFeaturesService,
  UserBlockItem,
} from 'src/app/shared/services';

@Component({
  selector: 'oln-messages',
  templateUrl: './messages.component.html',
  styleUrls: ['./messages.component.scss'],
})
export class MessagesComponent implements OnInit, OnDestroy {
  private destroy$ = new Subject<void>();
  threads: MessageThreadSummary[] = [];
  selectedThread: MessageThreadSummary | null = null;
  messages: DirectMessageItem[] = [];
  quickReplies: string[] = [];
  proQuickReplies: EscortQuickReplyItem[] = [];
  autoAwayMessage = '';
  newTemplate = '';
  blocklist: UserBlockItem[] = [];
  screeningNote = '';
  showSettingsPanel = false;

  loadingThreads = false;
  loadingMessages = false;
  sending = false;
  replyBody = '';
  feedbackMessage = '';
  enhancedMessages: EnhancedMessageItem[] = [];
  attachmentData = '';
  attachmentType: 'IMAGE' | 'AUDIO' = 'IMAGE';
  sendAsViewOnce = false;
  ppvAttachCredits: number | null = null;
  openedViewOnceData = '';

  constructor(
    private platformExtras: PlatformExtrasService,
    private roleFeaturesService: RoleFeaturesService,
    private interactiveService: InteractiveService,
    private escortTools: EscortToolsService
  ) {}

  ngOnInit(): void {
    this.loadThreads();
    this.loadQuickRepliesAndBlocklist();
  }

  loadQuickRepliesAndBlocklist(): void {
    this.roleFeaturesService
      .getQuickReplies()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        if (res?.response) {
          this.quickReplies = res.response.templates || [];
          this.autoAwayMessage = res.response.autoAwayMessage || '';
        }
      });

    this.roleFeaturesService
      .getMyBlocklist()
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.blocklist = res?.response || [];
      });

    this.escortTools
      .getQuickReplies()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.proQuickReplies = res?.response || [];
        },
        error: () => {},
      });
  }

  loadThreads(): void {
    this.loadingThreads = true;
    this.platformExtras
      .getMyThreads()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loadingThreads = false;
          this.threads = res?.response || [];
          if (!this.selectedThread && this.threads.length > 0) {
            this.selectThread(this.threads[0]);
          }
        },
        error: () => {
          this.loadingThreads = false;
        },
      });
  }

  selectThread(thread: MessageThreadSummary): void {
    this.selectedThread = thread;
    this.loadingMessages = true;
    this.interactiveService
      .getEnhancedThread(thread.otherUserId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (r) => {
          this.enhancedMessages = r?.response || [];
        },
        error: () => {},
      });
    this.platformExtras
      .getThreadMessages(thread.otherUserId)
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.loadingMessages = false;
          this.messages = res?.response || [];
          if (thread.unreadCount > 0) {
            this.platformExtras
              .markThreadRead(thread.otherUserId)
              .pipe(takeUntil(this.destroy$))
              .subscribe(() => {
                thread.unreadCount = 0;
              });
          }
        },
        error: () => {
          this.loadingMessages = false;
        },
      });
  }

  useQuickReply(template: string): void {
    this.replyBody = template;
  }

  addQuickReplyTemplate(): void {
    if (!this.newTemplate.trim()) return;
    this.quickReplies = [...this.quickReplies, this.newTemplate.trim()];
    this.newTemplate = '';
    this.saveQuickReplies();
  }

  removeQuickReplyTemplate(index: number): void {
    this.quickReplies = this.quickReplies.filter((_, i) => i !== index);
    this.saveQuickReplies();
  }

  saveQuickReplies(): void {
    this.roleFeaturesService
      .saveQuickReplies({
        templates: this.quickReplies,
        autoAwayMessage: this.autoAwayMessage.trim() || undefined,
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.feedbackMessage = res?.message || 'Quick replies saved.';
      });
  }

  blockSelectedClient(): void {
    if (!this.selectedThread) return;
    this.roleFeaturesService
      .blockUser(this.selectedThread.otherUserId, this.screeningNote.trim() || undefined)
      .pipe(takeUntil(this.destroy$))
      .subscribe((res) => {
        this.feedbackMessage = res?.message || 'Client blocked.';
        this.screeningNote = '';
        this.loadQuickRepliesAndBlocklist();
      });
  }

  unblockClient(blockedUserId: number): void {
    this.roleFeaturesService
      .unblockUser(blockedUserId)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.blocklist = this.blocklist.filter(
          (b) => b.blockedUserId !== blockedUserId
        );
      });
  }

  onChatAttachmentSelected(event: Event): void {
    const file = (event.target as HTMLInputElement)?.files?.[0];
    if (!file) return;
    this.attachmentType = file.type.startsWith('audio') ? 'AUDIO' : 'IMAGE';
    const reader = new FileReader();
    reader.onload = () => {
      this.attachmentData = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  }

  openViewOnce(msg: EnhancedMessageItem): void {
    this.interactiveService.openViewOnce(msg.messageId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        if (res?.success && res.response?.attachmentData) {
          this.openedViewOnceData = res.response.attachmentData;
          msg.isConsumed = true;
          msg.hasLockedAttachment = false;
        } else {
          this.feedbackMessage = res?.message || 'View-once media already expired.';
        }
      },
      error: (err) => {
        this.feedbackMessage = err?.error?.message || 'Unable to open view-once media.';
      },
    });
  }

  unlockChatPpv(msg: EnhancedMessageItem): void {
    this.interactiveService.unlockChatPpv(msg.messageId).pipe(takeUntil(this.destroy$)).subscribe({
      next: (res) => {
        this.feedbackMessage = res?.message || 'Attachment unlocked!';
        if (res?.success && res.response) {
          msg.isPpvUnlocked = true;
          msg.hasLockedAttachment = false;
          msg.attachmentData = res.response.attachmentData;
        }
      },
      error: (err) => {
        this.feedbackMessage = err?.error?.message || 'Insufficient credits to unlock.';
      },
    });
  }

  sendReply(): void {
    if (!this.selectedThread || (!this.replyBody.trim() && !this.attachmentData)) return;
    this.sending = true;
    this.feedbackMessage = '';
    if (this.attachmentData || this.sendAsViewOnce || (this.ppvAttachCredits && this.ppvAttachCredits > 0)) {
      this.interactiveService
        .sendEnhancedMessage({
          recipientUserId: this.selectedThread.otherUserId,
          body: this.replyBody.trim() || 'Sent media attachment',
          attachmentData: this.attachmentData || undefined,
          attachmentType: this.attachmentData ? this.attachmentType : undefined,
          isViewOnce: this.sendAsViewOnce,
          ppvPriceCredits: this.ppvAttachCredits || undefined,
        })
        .pipe(takeUntil(this.destroy$))
        .subscribe({
          next: (res) => {
            this.sending = false;
            this.feedbackMessage = res?.message || '';
            if (res?.success && res.response) {
              this.enhancedMessages = [...this.enhancedMessages, res.response];
              this.replyBody = '';
              this.attachmentData = '';
              this.sendAsViewOnce = false;
              this.ppvAttachCredits = null;
              this.selectThread(this.selectedThread!);
            }
          },
          error: (err) => {
            this.sending = false;
            this.feedbackMessage = err?.error?.message || 'Failed to send enhanced message.';
          },
        });
      return;
    }
    this.platformExtras
      .sendMessage({
        recipientUserId: this.selectedThread.otherUserId,
        body: this.replyBody.trim(),
      })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (res) => {
          this.sending = false;
          if (res?.success && res.response) {
            this.messages = [...this.messages, res.response];
            this.selectedThread!.lastMessage = res.response.body;
            this.selectedThread!.lastMessageAt = res.response.createdAt;
            this.replyBody = '';
          } else {
            this.feedbackMessage = res?.message || 'Could not send message.';
          }
        },
        error: (err) => {
          this.sending = false;
          this.feedbackMessage = err?.error?.message || 'Failed to send reply.';
        },
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }
}
