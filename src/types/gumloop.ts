export interface GumloopEmail {
  id: string;
  from: string;
  to: string[];
  subject: string;
  body: string;
  receivedAt: Date;
  isRead: boolean;
  attachments?: GumloopAttachment[];
}

export interface GumloopEvent {
  id: string;
  subject: string;
  start: Date;
  end: Date;
  location?: string;
  body?: string;
  attendees: string[];
  isOnlineMeeting: boolean;
}

export interface GumloopAttachment {
  id: string;
  name: string;
  contentType: string;
  size: number;
}
