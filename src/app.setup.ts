import { BadRequestException, INestApplication, ValidationPipe } from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { ValidationError } from 'class-validator';
import { UniqueViolationFilter } from './unique-violation.filter';

/** Shared by main.ts and the integration tests, so tests run the same pipes and filters as production. */
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api');
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      exceptionFactory: (errors: ValidationError[]) => {
        type ValidationDetail = {
          path: string;
          constraints: Record<string, string> | undefined;
          value?: unknown;
          type?: string;
        };

        const flatten = (
          errorList: ValidationError[],
          parentPath = '',
        ): ValidationDetail[] => {
          return errorList.flatMap((error) => {
            const path = parentPath
              ? `${parentPath}.${error.property}`
              : error.property;
            const details: ValidationDetail[] = [
              {
                path,
                constraints: error.constraints,
                type:
                  typeof error.value === 'object' &&
                  error.value &&
                  'type' in (error.value as Record<string, unknown>)
                    ? String(
                        (error.value as Record<string, unknown>).type ?? '',
                      )
                    : undefined,
              },
            ];
            if (error.children?.length) {
              return [...details, ...flatten(error.children, path)];
            }
            return details;
          });
        };

        const details = flatten(errors).filter(
          (detail) => detail.constraints && Object.keys(detail.constraints).length,
        );

        return new BadRequestException({
          message: details.flatMap((detail) =>
            Object.values(detail.constraints || {}).map(
              (constraint) =>
                `${detail.path}${detail.type ? `(${detail.type})` : ''}: ${constraint}`,
            ),
          ),
          errors: details,
        });
      },
    }),
  );

  app.useGlobalFilters(new UniqueViolationFilter(app.get(HttpAdapterHost).httpAdapter));
}
