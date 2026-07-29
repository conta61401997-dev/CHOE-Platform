import { Module } from '@nestjs/common';
import { AuthModule } from './auth/auth.module';
import { QuestionBankModule } from './question-bank/question-bank.module';

@Module({
  imports: [AuthModule, QuestionBankModule],
})
export class AppModule {}
