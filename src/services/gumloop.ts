import { GumloopEmail, GumloopEvent, GumloopAttachment } from '../types';

const GUMLOOP_API_URL = 'https://api.gumloop.com/api/v1';
const GUMLOOP_API_KEY = import.meta.env.VITE_GUMLOOP_API_KEY;

// Outlook Email Integration
export const gumloop = {
  // Email operations
  async getInbox(_limit: number = 10): Promise<GumloopEmail[]> {
    const response = await fetch(`${GUMLOOP_API_URL}/outlook/emails`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch inbox: ${response.statusText}`);
    }

    const data = await response.json();
    return data.emails || [];
  },

  async getEmail(emailId: string): Promise<GumloopEmail> {
    const response = await fetch(`${GUMLOOP_API_URL}/outlook/emails/${emailId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch email: ${response.statusText}`);
    }

    return response.json();
  },

  async createDraft(email: {
    to: string[];
    cc?: string[];
    bcc?: string[];
    subject: string;
    body: string;
    attachments?: GumloopAttachment[];
  }): Promise<{ draftId: string }> {
    const response = await fetch(`${GUMLOOP_API_URL}/outlook/drafts`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(email),
    });

    if (!response.ok) {
      throw new Error(`Failed to create draft: ${response.statusText}`);
    }

    return response.json();
  },

  async sendEmail(email: {
    to: string[];
    cc?: string[];
    bcc?: string[];
    subject: string;
    body: string;
    attachments?: GumloopAttachment[];
  }): Promise<{ messageId: string }> {
    const response = await fetch(`${GUMLOOP_API_URL}/outlook/send`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(email),
    });

    if (!response.ok) {
      throw new Error(`Failed to send email: ${response.statusText}`);
    }

    return response.json();
  },

  async markAsRead(emailId: string): Promise<void> {
    const response = await fetch(`${GUMLOOP_API_URL}/outlook/emails/${emailId}/read`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to mark email as read: ${response.statusText}`);
    }
  },

  // Calendar operations
  async getEvents(startDate: Date, endDate: Date): Promise<GumloopEvent[]> {
    const startISO = startDate.toISOString();
    const endISO = endDate.toISOString();
    const response = await fetch(
      `${GUMLOOP_API_URL}/outlook/calendar/events?start=${startISO}&end=${endISO}`,
      {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    if (!response.ok) {
      throw new Error(`Failed to fetch calendar events: ${response.statusText}`);
    }

    const data = await response.json();
    return data.events || [];
  },

  async createEvent(event: {
    subject: string;
    body?: string;
    start: Date;
    end: Date;
    location?: string;
    attendees?: string[];
    isAllDay?: boolean;
  }): Promise<{ eventId: string }> {
    const response = await fetch(`${GUMLOOP_API_URL}/outlook/calendar/events`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...event,
        start: event.start.toISOString(),
        end: event.end.toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to create calendar event: ${response.statusText}`);
    }

    return response.json();
  },

  async updateEvent(
    eventId: string,
    updates: {
      subject?: string;
      body?: string;
      start?: Date;
      end?: Date;
      location?: string;
      attendees?: string[];
    }
  ): Promise<void> {
    const response = await fetch(`${GUMLOOP_API_URL}/outlook/calendar/events/${eventId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        ...updates,
        start: updates.start?.toISOString(),
        end: updates.end?.toISOString(),
      }),
    });

    if (!response.ok) {
      throw new Error(`Failed to update calendar event: ${response.statusText}`);
    }
  },

  async deleteEvent(eventId: string): Promise<void> {
    const response = await fetch(`${GUMLOOP_API_URL}/outlook/calendar/events/${eventId}`, {
      method: 'DELETE',
      headers: {
        'Authorization': `Bearer ${GUMLOOP_API_KEY}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`Failed to delete calendar event: ${response.statusText}`);
    }
  },
};
