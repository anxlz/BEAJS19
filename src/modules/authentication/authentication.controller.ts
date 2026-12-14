import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import { AuthenticationService } from './authentication.service.js';
import { LoginDto, SignupDto } from './Dto/authentication.dto.js';

// Class Level Pipe
@UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true }))
@Controller('auth')
export class AuthenticationController {
  constructor(private readonly authenticationService: AuthenticationService) {}

  @Post('signup')
  async signup(@Body() body: SignupDto) {
    const data = await this.authenticationService.signup(body);
    return { message: 'signup', data };
  }

  @HttpCode(HttpStatus.OK)
  @Post('login')
  async login(@Body() body: LoginDto) {
    const data = await this.authenticationService.login(body);
    return { message: 'login', data };
  }
}
