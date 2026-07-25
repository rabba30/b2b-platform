import { IsString, MinLength, MaxLength, IsOptional } from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreatePermissionDto {
  @ApiProperty({ example: 'products.view' })
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiProperty({ example: 'products' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  module: string;

  @ApiProperty({ example: 'view' })
  @IsString()
  @MinLength(2)
  @MaxLength(50)
  action: string;

  @ApiPropertyOptional({ example: 'View products' })
  @IsOptional()
  @IsString()
  @MaxLength(255)
  description?: string;
}
