import { routes } from './app-routing';

describe('App Routing Integrity', () => {
  it('should redirect /oln empty child to relative home (not broken /home)', () => {
    const oln = routes.find((r) => r.path === 'oln');
    expect(oln).toBeTruthy();
    const emptyChild = oln?.children?.find((c) => c.path === '');
    expect(emptyChild?.redirectTo).toBe('home');
    expect(emptyChild?.pathMatch).toBe('full');
  });

  it('should order escorts-details/:id before :id and provide a default escorts redirect', () => {
    const oln = routes.find((r) => r.path === 'oln');
    const escorts = oln?.children?.find((c) => c.path === 'escorts');
    expect(escorts?.children?.length).toBeGreaterThanOrEqual(3);
    const defaultChild = escorts?.children?.find((c) => c.path === '');
    expect(defaultChild?.redirectTo).toBe('all');

    const detailsIdx = escorts!.children!.findIndex(
      (c) => c.path === 'escorts-details/:id'
    );
    const slugIdx = escorts!.children!.findIndex((c) => c.path === ':id');
    expect(detailsIdx).toBeGreaterThan(-1);
    expect(slugIdx).toBeGreaterThan(detailsIdx);
  });

  it('should define top-rated, reviews, vanity slug, and /user default redirect', () => {
    const oln = routes.find((r) => r.path === 'oln');
    const olnPaths = (oln?.children || []).map((c) => c.path);
    expect(olnPaths).toContain('top-rated');
    expect(olnPaths).toContain('reviews');
    expect(olnPaths).toContain('p/:slug');

    const user = routes.find((r) => r.path === 'user');
    const userDefault = user?.children?.find((c) => c.path === '');
    expect(userDefault?.redirectTo).toBe('escort');
  });
});
