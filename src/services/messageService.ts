import type { AnonymousQuestion } from '../types/secretSanta';

const STORAGE_KEY = 'secret_santa_anonymous_messages_v1';

export interface IMessageService {
  getSentQuestions(eventId: string, threadKey: string): Promise<AnonymousQuestion[]>;
  getReceivedQuestions(eventId: string, receiverId: string): Promise<AnonymousQuestion[]>;
  askQuestion(
    eventId: string,
    receiverId: string,
    threadKey: string,
    questionText: string
  ): Promise<AnonymousQuestion>;
  answerQuestion(questionId: string, answerText: string): Promise<void>;
}

class LocalStorageMessageService implements IMessageService {
  private readAll(): AnonymousQuestion[] {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as AnonymousQuestion[]) : [];
    } catch {
      return [];
    }
  }

  private writeAll(items: AnonymousQuestion[]): void {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new Event('secret-santa-messages-updated'));
  }

  async getSentQuestions(eventId: string, threadKey: string): Promise<AnonymousQuestion[]> {
    return this.readAll()
      .filter((q) => q.eventId === eventId && q.threadKey === threadKey)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async getReceivedQuestions(eventId: string, receiverId: string): Promise<AnonymousQuestion[]> {
    return this.readAll()
      .filter((q) => q.eventId === eventId && q.receiverId === receiverId)
      .sort((a, b) => a.orderIndex - b.orderIndex);
  }

  async askQuestion(
    eventId: string,
    receiverId: string,
    threadKey: string,
    questionText: string
  ): Promise<AnonymousQuestion> {
    const all = this.readAll();
    const existingForReceiver = all.filter(
      (q) => q.eventId === eventId && q.receiverId === receiverId
    );

    const newQuestion: AnonymousQuestion = {
      id: crypto.randomUUID(),
      eventId,
      receiverId,
      threadKey,
      questionText: questionText.trim(),
      status: 'pending',
      orderIndex: existingForReceiver.length + 1,
    };

    all.push(newQuestion);
    this.writeAll(all);
    return newQuestion;
  }

  async answerQuestion(questionId: string, answerText: string): Promise<void> {
    const all = this.readAll();
    const idx = all.findIndex((q) => q.id === questionId);
    if (idx !== -1) {
      all[idx] = {
        ...all[idx],
        answerText: answerText.trim(),
        status: 'answered',
      };
      this.writeAll(all);
    }
  }
}

export const messageService: IMessageService = new LocalStorageMessageService();