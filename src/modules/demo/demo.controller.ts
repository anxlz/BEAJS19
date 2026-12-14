import {
  Body,
  Controller,
  Get,
  Headers,
  Param,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseInterceptors,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { delay, of } from 'rxjs';
import { LoggingInterceptor } from '../../common/interceptor/logging.interceptor.js';
import {
  ContactDto,
  QueryDto,
  UpdateProfileDto,
} from './dto/validation.dto.js';

@UseInterceptors(LoggingInterceptor)
@Controller('demo')
export class DemoController {
  // Request Data
  @Post('echo/:id')
  echo(
    @Param('id') id: string,
    @Query() query: Record<string, string>,
    @Body() body: unknown,
    @Headers('user-agent') userAgent: string,
  ) {
    return { param: id, query, body, userAgent };
  }

  // Express Req Res
  @Get('express')
  express(@Req() req: Request, @Res() res: Response) {
    res.status(200).json({
      platform: 'express',
      method: req.method,
      url: req.originalUrl,
    });
  }

  // Slow Response
  @Get('slow')
  slow() {
    return of({ message: 'Done' }).pipe(delay(2000));
  }

  // Param Level Pipe
  @Post('pipe/param')
  pipeParam(
    @Body(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
    body: ContactDto,
  ) {
    return { message: 'Param pipe', body };
  }

  // Method Level Pipe
  @UsePipes(new ValidationPipe({ transform: true }))
  @Get('pipe/method')
  pipeMethod(@Query() query: QueryDto) {
    return {
      message: 'Method pipe',
      flag: query.flag,
      type: typeof query.flag,
    };
  }

  // Global Level Pipe
  @Patch('pipe/global')
  pipeGlobal(@Body() body: UpdateProfileDto) {
    return { message: 'Global pipe', body };
  }
}
