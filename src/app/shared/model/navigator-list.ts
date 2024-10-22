export const Routes = [
  {
    path: 'home',
    url: '/home',
  },
  {
    path: 'services',
    url: '/services',
    children: [
      {
        path: ':id',
      },
    ],
  },
  {
    path: 'locations',
    url: '/locations',
    children: [
      {
        path: ':id',
      },
    ],
  },
  {
    path: 'categories',
    url: '/categories',
    children: [
      {
        path: ':id',
      },
    ],
  },
];
