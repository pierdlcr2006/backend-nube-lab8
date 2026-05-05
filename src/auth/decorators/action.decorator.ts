import { SetMetadata } from '@nestjs/common';

export enum Action {
  Read = 'read',
  Create = 'create',
  Update = 'update',
  Delete = 'delete',
}

export const ACTION_KEY = 'action';
export const RequiredAction = (action: Action) => SetMetadata(ACTION_KEY, action);
