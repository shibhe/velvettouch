import { of } from 'rxjs';
import { IsLoggedInDirective } from './is-logged-in.directive';

describe('IsLoggedInDirective', () => {
  it('should create an instance', () => {
    const directive = new IsLoggedInDirective({ isLoggedIn: of(false) } as any, {} as any, { createEmbeddedView: () => {}, clear: () => {} } as any);
    expect(directive).toBeTruthy();
  });
});
