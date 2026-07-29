import { Test, TestingModule } from '@nestjs/testing';
import { QuestionBankController } from './question-bank.controller';
import { QuestionBankService } from './question-bank.service';

describe('QuestionBankController', () => {
  let controller: QuestionBankController;
  const service = {
    listQuestions: jest.fn(),
    getQuestionById: jest.fn(),
    createQuestion: jest.fn(),
    updateQuestion: jest.fn(),
    deleteQuestion: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [QuestionBankController],
      providers: [{ provide: QuestionBankService, useValue: service }],
    }).compile();

    controller = module.get<QuestionBankController>(QuestionBankController);
    jest.clearAllMocks();
  });

  it('delegates question creation to the service', async () => {
    service.createQuestion.mockResolvedValue({ id: 'q1' });
    const result = await controller.createQuestion({ questionText: 'Test', difficulty: 1 } as any);
    expect(service.createQuestion).toHaveBeenCalled();
    expect(result).toEqual({ id: 'q1' });
  });
});
