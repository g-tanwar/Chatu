import { IsBoolean, IsUUID } from 'class-validator';

export class RelationDto {
  @IsUUID('all')
  otherId: string;

  @IsBoolean()
  status: boolean;
}
