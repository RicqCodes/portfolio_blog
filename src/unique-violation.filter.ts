import { ArgumentsHost, Catch, ConflictException, ExceptionFilter } from '@nestjs/common';
import { BaseExceptionFilter } from '@nestjs/core';
import { QueryFailedError } from 'typeorm';

const UNIQUE_VIOLATION = '23505';

/** Turns a duplicate title or slug into a 409 the admin can show, instead of a bare 500. */
@Catch(QueryFailedError)
export class UniqueViolationFilter extends BaseExceptionFilter implements ExceptionFilter {
  catch(error: QueryFailedError, host: ArgumentsHost): void {
    const code = (error.driverError as { code?: string } | undefined)?.code;
    if (code !== UNIQUE_VIOLATION) return super.catch(error, host);
    const detail = (error.driverError as { detail?: string }).detail ?? '';
    const field = /\((\w+)\)=/.exec(detail)?.[1];
    super.catch(
      new ConflictException(field ? `That ${field} is already used.` : 'That value is already used.'),
      host,
    );
  }
}
