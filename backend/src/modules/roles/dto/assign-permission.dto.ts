import { IsString, IsUUID } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class AssignPermissionDto {
  @ApiProperty()
  @IsString()
  @IsUUID()
  roleId: string;

  @ApiProperty()
  @IsString()
  @IsUUID()
  permissionId: string;
}
