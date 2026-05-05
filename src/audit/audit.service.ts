import { Injectable, Logger } from '@nestjs/common';

@Injectable()
export class AuditService {
  private readonly logger = new Logger(AuditService.name);

  log(userId: number, action: string, resource: string, resourceId?: string, success: boolean = true, details?: string) {
    const status = success ? 'SUCCESS' : 'DENIED';
    const msg = `[Audit] User:${userId} | Action:${action} | Resource:${resource}${resourceId ? `(${resourceId})` : ''} | Status:${status} | Details:${details || 'N/A'}`;
    
    if (success) {
      this.logger.log(msg);
    } else {
      this.logger.warn(msg);
    }
    
    // Aquí se podría persistir en una base de datos o sistema de logs externo.
  }
}
