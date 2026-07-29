import { QuestionBankService } from './question-bank.service';

describe('QuestionBankService', () => {
  it('creates a question and records analytics metadata for later retrieval', async () => {
    const prisma = {
      question: {
        create: jest.fn().mockResolvedValue({ id: 'q1', questionText: 'What is 2+2?', status: 'PUBLISHED' }),
      },
      questionStat: {
        upsert: jest.fn().mockResolvedValue({ questionId: 'q1', totalAttempts: 0 }),
      },
      questionVersion: {
        create: jest.fn().mockResolvedValue({ id: 'v1' }),
      },
    };

    const service = new QuestionBankService(prisma as any);
    const result = await service.createQuestion({
      questionText: 'What is 2+2?',
      questionType: 'SINGLE_CHOICE',
      explanation: 'It is 4',
      difficulty: 2,
    });

    expect(prisma.question.create).toHaveBeenCalled();
    expect(prisma.questionStat.upsert).toHaveBeenCalled();
    expect(prisma.questionVersion.create).toHaveBeenCalled();
    expect(result).toMatchObject({ id: 'q1', questionText: 'What is 2+2?' });
  });
});
