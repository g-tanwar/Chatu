import { IsOptional, IsString } from 'class-validator';

export class UpdateMessageDto {
  @IsOptional()
  @IsString()
  text?: string;

  @IsOptional()
  images?: string[] | null;
}
