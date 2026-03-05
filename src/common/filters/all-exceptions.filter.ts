import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { HttpAdapterHost } from '@nestjs/core';
import { QueryFailedError } from 'typeorm';

@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger(AllExceptionsFilter.name);

  constructor(private readonly httpAdapterHost: HttpAdapterHost) {}

  catch(exception: unknown, host: ArgumentsHost): void {
    const { httpAdapter } = this.httpAdapterHost;
    const ctx = host.switchToHttp();

    let httpStatus =
      exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR;

    let errorResponse: Record<string, unknown> | string =
      exception instanceof HttpException
        ? (exception.getResponse() as Record<string, unknown> | string)
        : 'Internal server error';

    if (exception instanceof QueryFailedError) {
      const err = exception as unknown as {
        code?: string;
        driverError?: { code?: string };
      };
      if (
        err.code === '23505' ||
        err.driverError?.code === '23505' ||
        exception.message.includes('duplicate key value')
      ) {
        httpStatus = HttpStatus.CONFLICT;
        errorResponse = {
          message: 'Duplicate key value violates unique constraint',
          error: 'Conflict',
          statusCode: HttpStatus.CONFLICT,
        };
      }
    }

    const responseBody = {
      statusCode: httpStatus,
      timestamp: new Date().toISOString(),
      path: String(httpAdapter.getRequestUrl(ctx.getRequest<Request>())),
      ...(typeof errorResponse === 'object' && errorResponse !== null
        ? errorResponse
        : { message: errorResponse }),
    };

    if (httpStatus === (HttpStatus.INTERNAL_SERVER_ERROR as number)) {
      this.logger.error(
        exception instanceof Error ? exception.message : 'Unknown exception',
        exception instanceof Error ? exception.stack : undefined,
        {
          context: 'AllExceptionsFilter',
          path: responseBody.path,
          method: ctx.getRequest<Request>().method,
          statusCode: httpStatus,
          error: exception,
        },
      );
    }

    httpAdapter.reply(ctx.getResponse(), responseBody, httpStatus);
  }
}
