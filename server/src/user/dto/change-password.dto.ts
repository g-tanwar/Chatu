import { IsString, MaxLength, MinLength } from 'class-validator';

export class ChangePasswordDto {
  @IsString()
  @MinLength(5)
  @MaxLength(20)
  currentPassword: string;

  @IsString()
  @MinLength(5)
  @MaxLength(20)
  newPassword: string;
}
