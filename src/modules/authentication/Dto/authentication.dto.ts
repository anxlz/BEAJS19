import {
  IsEmail,
  IsMobilePhone,
  IsStrongPassword,
  Length,
  Matches,
  Validate,
} from 'class-validator';
import { MatchBetweenFields } from '../../../common/decorator/match-between-fields.decorator.js';

export class LoginDto {
  @IsEmail()
  email: string;

  @IsStrongPassword()
  password: string;
}

export class SignupDto extends LoginDto {
  // First And Last
  @Length(2, 52)
  @Matches(/^\S+ \S+$/, { message: 'username must be first and last name' })
  username: string;

  @IsMobilePhone('ar-EG')
  phone: string;

  @Validate(MatchBetweenFields, ['password'])
  confirmPassword: string;
}
