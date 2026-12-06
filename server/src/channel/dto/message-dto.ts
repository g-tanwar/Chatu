import { IsOptional, IsString, IsUUID } from 'class-validator';

export class MessageDto {
  @IsOptional()
  @IsUUID('all')
  userId?: string;

  @IsOptional()
  @IsString()
  text?: string;

  @IsOptional()
  images?: string[] | null;

  @IsUUID('all')
  channelId: string;
}
