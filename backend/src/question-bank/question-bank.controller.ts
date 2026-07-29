import { Body, Controller, Delete, Get, Param, Post, Put } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { QuestionBankService } from './question-bank.service';

@Controller('question-bank')
@ApiTags('question-bank')
export class QuestionBankController {
  constructor(private readonly service: QuestionBankService) {}

  @Get('subjects')
  @ApiOperation({ summary: 'List subjects' })
  listSubjects() {
    return this.service.listSubjects();
  }

  @Post('subjects')
  @ApiOperation({ summary: 'Create subject' })
  createSubject(@Body() body: any) {
    return this.service.createSubject(body);
  }

  @Put('subjects/:id')
  updateSubject(@Param('id') id: string, @Body() body: any) {
    return this.service.updateSubject(id, body);
  }

  @Delete('subjects/:id')
  deleteSubject(@Param('id') id: string) {
    return this.service.deleteSubject(id);
  }

  @Get('modules')
  listModules() {
    return this.service.listModules();
  }

  @Post('modules')
  createModule(@Body() body: any) {
    return this.service.createModule(body);
  }

  @Post('lessons')
  createLesson(@Body() body: any) {
    return this.service.createLesson(body);
  }

  @Post('questions')
  createQuestion(@Body() body: any) {
    return this.service.createQuestion(body);
  }

  @Post('alternatives')
  createAlternative(@Body() body: any) {
    return this.service.createAlternative(body);
  }

  @Get('questions')
  listQuestions() {
    return this.service.listQuestions();
  }
}
