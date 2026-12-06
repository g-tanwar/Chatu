import { IsArray, IsOptional, IsString, IsUUID, MaxLength } from 'class-validator';

export class ChannelDto {
  @IsArray()
  @IsUUID('all', { each: true })
  participants: string[];

  @IsOptional()
  @IsArray()
  @IsUUID('all', { each: true })
  admins?: string[];

  @IsOptional()
  @IsString()
  @MaxLength(2048)
  image?: string;

  @IsOptional()
  @IsString()
  @MaxLength(50)
  name?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  description?: string;
}
