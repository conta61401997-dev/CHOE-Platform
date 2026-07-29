import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma.service';

interface CreateQuestionInput {
  lessonId?: string;
  subjectId?: string;
  moduleId?: string;
  contestId?: string;
  examId?: string;
  questionText: string;
  questionType?: string;
  status?: string;
  validationStatus?: string;
  origin?: string;
  confidence?: number;
  explanation?: string;
  officialAnswer?: string;
  difficulty?: number;
  difficultyScore?: number;
  calculatedDifficulty?: number;
  easeIndex?: number;
  discriminationIndex?: number;
  errorRate?: number;
  averageResolutionMs?: number;
  source?: string;
  year?: number;
  keywords?: string;
  legalReferences?: string;
  internalComments?: string;
  imageUrls?: string;
  attachmentUrls?: string;
  metadata?: any;
  alternatives?: Array<{ text: string; isCorrect?: boolean; order?: number; comment?: string; errorRate?: number; metadata?: any }>;
  explanations?: Array<{ explanationText: string; order?: number }>;
  legalReferenceList?: Array<{ citation: string; url?: string }>;
}

@Injectable()
export class QuestionBankService {
  constructor(private readonly prisma: PrismaService) {}

  async listSubjects() {
    return this.prisma.subject.findMany({ where: { deletedAt: null }, include: { modules: true } });
  }

  async createSubject(input: { title: string; slug: string; description?: string; ownerId?: string }) {
    return this.prisma.subject.create({ data: { ...input, status: 'ACTIVE' } });
  }

  async updateSubject(id: string, input: any) {
    return this.prisma.subject.update({ where: { id }, data: input });
  }

  async deleteSubject(id: string) {
    return this.prisma.subject.update({ where: { id }, data: { deletedAt: new Date() } });
  }

  async listModules() {
    return this.prisma.module.findMany({ where: { deletedAt: null }, include: { lessons: true } });
  }

  async createModule(input: { subjectId: string; title: string; slug: string; description?: string }) {
    return this.prisma.module.create({ data: { ...input, status: 'ACTIVE' } });
  }

  async createLesson(input: { moduleId: string; title: string; slug: string; content?: string; lessonType?: string }) {
    return this.prisma.lesson.create({ data: { ...input, lessonType: (input.lessonType as any) || 'TEXT' } });
  }

  async createQuestion(input: CreateQuestionInput) {
    const question = await this.prisma.question.create({
      data: {
        questionText: input.questionText,
        questionType: (input.questionType as any) || 'SINGLE_CHOICE',
        status: (input.status as any) || 'ACTIVE',
        validationStatus: (input.validationStatus as any) || 'APPROVED',
        origin: (input.origin as any) || 'MANUAL',
        confidence: input.confidence ?? 100,
        explanation: input.explanation,
        officialAnswer: input.officialAnswer,
        difficulty: input.difficulty ?? 1,
        difficultyScore: input.difficultyScore ?? 0,
        calculatedDifficulty: input.calculatedDifficulty ?? 0,
        easeIndex: input.easeIndex ?? 0,
        discriminationIndex: input.discriminationIndex ?? 0,
        errorRate: input.errorRate ?? 0,
        averageResolutionMs: input.averageResolutionMs ?? 0,
        source: input.source,
        year: input.year,
        keywords: input.keywords,
        legalReferences: input.legalReferences,
        internalComments: input.internalComments,
        imageUrls: input.imageUrls,
        attachmentUrls: input.attachmentUrls,
        metadata: input.metadata ?? {},
        lessonId: input.lessonId,
        subjectId: input.subjectId,
        moduleId: input.moduleId,
        contestId: input.contestId,
        examId: input.examId,
      },
    });

    if (input.alternatives && input.alternatives.length > 0) {
      await this.prisma.alternative.createMany({
        data: input.alternatives.map((alt, index) => ({
          questionId: question.id,
          text: alt.text,
          isCorrect: alt.isCorrect ?? false,
          order: alt.order ?? index,
          comment: alt.comment,
          errorRate: alt.errorRate ?? 0,
          metadata: alt.metadata ?? {},
        })),
      });
    }

    if (input.explanations && input.explanations.length > 0) {
      await this.prisma.questionExplanation.createMany({
        data: input.explanations.map((item, index) => ({
          questionId: question.id,
          explanationText: item.explanationText,
          order: item.order ?? index,
        })),
      });
    }

    if (input.legalReferenceList && input.legalReferenceList.length > 0) {
      await this.prisma.questionLegalReference.createMany({
        data: input.legalReferenceList.map((item) => ({
          questionId: question.id,
          citation: item.citation,
          url: item.url,
        })),
      });
    }

    await this.prisma.questionStat.upsert({
      where: { questionId: question.id },
      update: {},
      create: { questionId: question.id },
    });

    await this.prisma.questionVersion.create({
      data: {
        questionId: question.id,
        changeType: 'CREATED',
        summary: 'Initial version',
        content: { questionText: question.questionText, metadata: input.metadata ?? {} },
      },
    });

    await this.prisma.questionAuditLog.create({
      data: {
        questionId: question.id,
        action: 'CREATE',
        details: 'Question created',
        metadata: { origin: input.origin ?? 'MANUAL' },
      },
    });

    return question;
  }

  async createAlternative(input: { questionId: string; text: string; isCorrect?: boolean; order?: number }) {
    return this.prisma.alternative.create({ data: input });
  }

  async listQuestions() {
    return this.prisma.question.findMany({ where: { deletedAt: null }, include: { alternatives: true } });
  }
}
