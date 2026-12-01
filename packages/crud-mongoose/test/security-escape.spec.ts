import { BadRequestException } from '@nestjs/common';
import { MongooseCrudService } from '../src/mongoose-crud.service';

describe('#mongoose › text operators escape regex input', () => {
  const service: any = new MongooseCrudService({} as any);

  it('escapes metacharacters for cont', () => {
    const q: any = service.mapFilter({ field: 'name', operator: 'cont', value: 'a.*(b' });
    expect(q.name.$regex.source).toBe('a\\.\\*\\(b');
  });

  it('anchors and escapes for starts', () => {
    const q: any = service.mapFilter({ field: 'name', operator: 'starts', value: '(x' });
    expect(q.name.$regex.source).toBe('^\\(x');
  });

  it('rejects non-string values for text operators', () => {
    expect(() =>
      service.mapFilter({ field: 'name', operator: 'cont', value: { $gt: '' } }),
    ).toThrow(BadRequestException);
  });
});
