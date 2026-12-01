export interface EventConfig {
  id: string;
  name: string;
  budget: string;
  currency: string;
  date: string;
  location: string;
  rules: string;
}

export interface Participant {
  id: string;
  name: string;
  contact?: string;
  wishes: string[];
}

export interface ExclusionRule {
  giverId: string;
  excludedReceiverId: string;
}

export interface DrawAssignment {
  giverId: string;
  receiverId: string;
}

export interface AnonymousQuestion {
  id: string;
  eventId: string;
  receiverId: string;
  threadKey: string;
  questionText: string;
  answerText?: string;
  status: 'pending' | 'answered';
  orderIndex: number;
}

export interface TokenPayload {
  event: EventConfig;
  me: Participant;
  myReceiver: Participant;
  receiverInboxKey: string;
  giverThreadKey: string;
}