export class Analytics {
  constructor(backendUrl = null) {
    this.backendUrl = backendUrl || this.detectBackend();
    this.sessionId = null;
    this.queue = [];
    this.flushInterval = null;
  }

  detectBackend() {
    // If served from FastAPI (port 8000), use same origin
    // If served from python http.server (port 8080), try localhost:8000
    const port = window.location.port;
    if (port === '8000') return '';  // same origin
    return 'http://localhost:8000';  // dev mode
  }

  async startSession(accountTag, industryTag) {
    try {
      const resp = await fetch(`${this.backendUrl}/api/session`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          user_agent: navigator.userAgent,
          referrer: document.referrer,
          account_tag: accountTag || null,
          industry_tag: industryTag || null,
        }),
      });
      const data = await resp.json();
      this.sessionId = data.session_id;

      // Start periodic flush
      this.flushInterval = setInterval(() => this.flush(), 10000);

      return this.sessionId;
    } catch (e) {
      console.warn('Analytics: backend not available, running offline', e.message);
      this.sessionId = 'offline-' + Date.now();
      return this.sessionId;
    }
  }

  trackEvent(type, data = {}) {
    this.queue.push({ event_type: type, event_data: data, timestamp: Date.now() });
  }

  async flush() {
    if (!this.sessionId || this.sessionId.startsWith('offline') || this.queue.length === 0) return;

    const events = [...this.queue];
    this.queue = [];

    for (const event of events) {
      try {
        await fetch(`${this.backendUrl}/api/event`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            session_id: this.sessionId,
            event_type: event.event_type,
            event_data: event.event_data,
          }),
        });
      } catch (e) {
        // Re-queue on failure
        this.queue.push(event);
        break;
      }
    }
  }

  async updateEngagement(data) {
    if (!this.sessionId || this.sessionId.startsWith('offline')) return;

    try {
      await fetch(`${this.backendUrl}/api/engagement`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id: this.sessionId,
          ...data,
        }),
      });
    } catch (e) {
      console.warn('Analytics: failed to update engagement', e.message);
    }
  }

  destroy() {
    if (this.flushInterval) clearInterval(this.flushInterval);
    this.flushInterval = null;
    this.flush();  // final flush while sessionId still valid
    this.sessionId = null;
  }
}
