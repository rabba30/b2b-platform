import { IsString, MinLength, MaxLength, IsOptional } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdatePermissionDto {
  @ApiPropertyOptional({ example: 'products.view' })
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name?: string;

  @ApiPropertyOptional({ example: 'products' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  module?: string;

  @ApiPropertyOptional({ example: 'view' })
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  action?: string;

  @ApiPropertyOptional({ example: 'View products' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}
