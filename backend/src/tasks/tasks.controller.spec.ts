import { Test, TestingModule } from '@nestjs/testing';
import { AdminGuard } from '../common/guards/admin.guard';
import { IdentifiedUserGuard } from '../common/guards/identified-user.guard';
import { TasksController } from './tasks.controller';
import { TasksService } from './tasks.service';
import { UsersService } from '../users/users.service';

describe('TasksController', () => {
  let controller: TasksController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [TasksController],
      providers: [
        {
          provide: TasksService,
          useValue: {},
        },
        {
          provide: UsersService,
          useValue: {},
        },
        {
          provide: AdminGuard,
          useValue: { canActivate: jest.fn(() => true) },
        },
        {
          provide: IdentifiedUserGuard,
          useValue: { canActivate: jest.fn(() => true) },
        },
      ],
    }).compile();

    controller = module.get<TasksController>(TasksController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
