export interface SentEmailMessage {
  id: string;
  dealId: string;
  counterparty: string;
  recipient: string;
  subject: string;
  bodyPreview: string;
  sentTimestamp: string;
  status: 'SENT' | 'DELIVERED' | 'BOUNCED' | 'FAILED';
  providerMessageId: string;
  followUpAction: string;
  technicalDetails: {
    sendGridResponseCode: number;
    tlsVersion: string;
    ipAddress: string;
    authEventId: string;
  };
}

export interface InboundEmailMessage {
  id: string;
  dealId: string | null; // null if unmatched
  sender: string;
  company: string;
  receivedTimestamp: string;
  subject: string;
  bodyPreview: string;
  isUnread: boolean;
  aiClassification: 'POSITIVE' | 'NEUTRAL' | 'NEGATIVE' | 'NEEDS_INFO';
  aiSummary: string;
  providerThreadId: string;
}

export class DealEmailCenterService {
  private static sentMessages: SentEmailMessage[] = [
    {
      id: 'SENT-101',
      dealId: 'ACT-2026-001',
      counterparty: 'Bavarian Precision AG',
      recipient: 'procurement@bavarian-precision.de',
      subject: 'Verified Sourcing Fulfillment — CNC Milling Spares (Ref: CNC-992)',
      bodyPreview: 'Dear Procurement Team, NEXGEN has verified matching inventory ready for immediate dispatch for your 12 CNC Milling Spares requirement...',
      sentTimestamp: '2026-08-18 10:30 UTC',
      status: 'DELIVERED',
      providerMessageId: 'sg_msg_99482103948',
      followUpAction: 'Await counterparty confirmation on Incoterms and dispatch schedule.',
      technicalDetails: {
        sendGridResponseCode: 202,
        tlsVersion: 'TLSv1.3',
        ipAddress: '198.51.100.42',
        authEventId: 'auth_evt_001928'
      }
    },
    {
      id: 'SENT-102',
      dealId: 'ACT-2026-002',
      counterparty: 'Mekong Organic Trade Co.',
      recipient: 'import@mekongorganic.vn',
      subject: 'Escrow-Backed Supply Confirmation — Organic Cashew Kernels (W320)',
      bodyPreview: 'Dear Mekong Organic Team, NEXGEN has prepared the verified escrow trade channel for your 50 Metric Ton Organic Cashew requirement...',
      sentTimestamp: '2026-08-18 08:15 UTC',
      status: 'SENT',
      providerMessageId: 'sg_msg_88372190481',
      followUpAction: 'Send commercial contract template upon initial acknowledgement.',
      technicalDetails: {
        sendGridResponseCode: 202,
        tlsVersion: 'TLSv1.3',
        ipAddress: '198.51.100.42',
        authEventId: 'auth_evt_001929'
      }
    }
  ];

  private static inboundMessages: InboundEmailMessage[] = [
    {
      id: 'INB-301',
      dealId: 'ACT-2026-001',
      sender: 'hans.weber@bavarian-precision.de',
      company: 'Bavarian Precision AG',
      receivedTimestamp: '2026-08-18 11:15 UTC',
      subject: 'Re: Verified Sourcing Fulfillment — CNC Milling Spares (Ref: CNC-992)',
      bodyPreview: 'Hello team, we have reviewed your compliance documentation and verified inventory. Please confirm freight insurance terms for delivery to Munich.',
      isUnread: true,
      aiClassification: 'POSITIVE',
      aiSummary: 'Counterparty verified inventory and compliance docs. Requesting freight insurance terms for Munich delivery.',
      providerThreadId: 'thr_bavarian_992'
    },
    {
      id: 'INB-302',
      dealId: 'ACT-2026-003',
      sender: 'logistics@dubaisolar.ae',
      company: 'Dubai Solar Logistics',
      receivedTimestamp: '2026-08-18 07:40 UTC',
      subject: 'Inquiry regarding 500x Inverter Units (50kW commercial grade)',
      bodyPreview: 'Can you provide certification documents for the 50kW commercial inverters and confirm FOB Jebel Ali loading lead time?',
      isUnread: false,
      aiClassification: 'NEEDS_INFO',
      aiSummary: 'Requesting technical certification documents and FOB Jebel Ali lead time.',
      providerThreadId: 'thr_dubai_500'
    },
    {
      id: 'INB-303',
      dealId: null, // Unmatched
      sender: 'unknown.trader@globalmarketals.org',
      company: 'Unknown Global Trader',
      receivedTimestamp: '2026-08-18 06:10 UTC',
      subject: 'General Partnership Inquiry',
      bodyPreview: 'We would like to explore bulk commodity distribution opportunities across your network.',
      isUnread: true,
      aiClassification: 'NEUTRAL',
      aiSummary: 'General partnership inquiry from unlinked sender.',
      providerThreadId: 'thr_unknown_001'
    }
  ];

  public static getSentMessages(): SentEmailMessage[] {
    return this.sentMessages;
  }

  public static getInboundMessages(): InboundEmailMessage[] {
    return this.inboundMessages;
  }

  public static getMatchedInbox(): InboundEmailMessage[] {
    return this.inboundMessages.filter(m => m.dealId !== null);
  }

  public static getUnmatchedInbox(): InboundEmailMessage[] {
    return this.inboundMessages.filter(m => m.dealId === null);
  }

  public static linkUnmatchedEmail(messageId: string, dealId: string): void {
    const msg = this.inboundMessages.find(m => m.id === messageId);
    if (msg) {
      msg.dealId = dealId;
    }
  }

  public static markAsRead(messageId: string): void {
    const msg = this.inboundMessages.find(m => m.id === messageId);
    if (msg) {
      msg.isUnread = false;
    }
  }

  public static addSentMessage(msg: SentEmailMessage): void {
    this.sentMessages.unshift(msg);
  }
}
