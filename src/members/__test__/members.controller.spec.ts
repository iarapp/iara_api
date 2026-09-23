import { Test, TestingModule } from '@nestjs/testing';
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MembersController } from '../members.controller';
import { MembersService } from '../members.service';

describe('MembersController', () => {
  let controller: MembersController;

  const membersServiceMock = {
    findAll: vi.fn(),
    findOne: vi.fn(),
    create: vi.fn(),
    update: vi.fn(),
    delete: vi.fn(),
  };

  beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
          controllers: [MembersController],
          providers: [
              {
                  provide: MembersService,
                  useValue: membersServiceMock,
              },
          ],
      }).compile();

      controller = module.get<MembersController>(MembersController);
  });

  it('should return all members', async () => {
    const members = [
      { 
        id: 1, 
        name: "John Doe",       
        role: "Coordenador",
        linkedin: "https://linkedin.com/in/johnsmith",
        lattes: "http://lattes.cnpq.br/987654321"
      },
      { 
        id: 2, 
        name: "Jane Doe",
        role: "Coordenador",
        linkedin: "https://linkedin.com/in/johnsmith",
        lattes: "http://lattes.cnpq.br/987654321",
      }
    ];

    membersServiceMock.findAll.mockResolvedValue(members);

    const result = await controller.findAll();

    expect(result).toEqual(members);

    expect(membersServiceMock.findAll)
      .toHaveBeenCalledTimes(1);

    expect(membersServiceMock.findAll)
      .toHaveBeenCalledWith();
  });

  it("should return one member by id", async () => {
    const member = { 
      id: 1, 
      name: "John Doe",
      role: "Coordenador",
      linkedin: "https://linkedin.com/in/johnsmith",
      lattes: "http://lattes.cnpq.br/987654321",
    };

    membersServiceMock.findOne.mockResolvedValue(member);
    
    const result = await controller.findOne(String(1));

    expect(result).toEqual(member);

    expect(membersServiceMock.findOne)
      .toHaveBeenCalledTimes(1);

    expect(membersServiceMock.findOne)
      .toHaveBeenCalledWith(1); 
  });

  it("should create a new member", async () => {
    const newMember = {
      name: "John Doe",
      role: "Pesquisador",
      linkedin: "https://linkedin.com/in/johndoe",
      lattes: "http://lattes.cnpq.br/123456789",
    };

    const createdMember = {
      id: 1,
      ...newMember,
    };

    membersServiceMock.create.mockResolvedValue(createdMember);

    const result = await controller.create(newMember);

    expect(result).toEqual(createdMember);

    expect(membersServiceMock.create)
      .toHaveBeenCalledTimes(1);

    expect(membersServiceMock.create)
      .toHaveBeenCalledWith(newMember);
  });

  it("should update a member", async () => {
    const updatedData = {
      name: "John Smith",
      role: "Coordenador",
      linkedin: "https://linkedin.com/in/johnsmith",
      lattes: "http://lattes.cnpq.br/987654321",
    };

    const updatedMember = {
      id: 1,
      ...updatedData,
    };

    membersServiceMock.update.mockResolvedValue(updatedMember);

    const result = await controller.update(String(1), updatedData);

    expect(result).toEqual(updatedMember);

    expect(membersServiceMock.update)
      .toHaveBeenCalledTimes(1);

    expect(membersServiceMock.update)
      .toHaveBeenCalledWith(1, updatedData);
  });

  it("should delete a member", async () => {
    const deletedMember = { 
      id: 1, 
      name: "John Doe",       
      role: "Coordenador",
      linkedin: "https://linkedin.com/in/johnsmith",
      lattes: "http://lattes.cnpq.br/987654321", 
    };

    membersServiceMock.delete.mockResolvedValue(deletedMember);

    const result = await controller.delete(String(1));

    expect(result).toEqual(deletedMember);

    expect(membersServiceMock.delete)
      .toHaveBeenCalledTimes(1);

    expect(membersServiceMock.delete)
      .toHaveBeenCalledWith(1);
  });
});
