import { IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateMessageDto {
  @IsUUID('all')
  channelId: string;

  @IsOptional()
  @IsUUID('all')
  userId?: string;

  @IsOptional()
  @IsString()
  text?: string;

  @IsOptional()
  images?: string[] | null;
}
