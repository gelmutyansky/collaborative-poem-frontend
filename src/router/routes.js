const routes = [
  {
    path:     '/',
    redirect: '/player',
  },

  {
    path:     '/player',
    component: () => import('@/layouts/GamerLayout.vue'),
    children: [
      { path: '', component: () => import('@/pages/Gamers/GamerPage.vue') },
    ],
  },

  {
    path:     '/tv',
    component: () => import('@/layouts/TVLayout.vue'),
    children: [
      {
        path: '',
        component: () => import('@/pages/TV/TVPage.vue')
      },
    ],
  },

  // Always leave this as last one,
  // but you can also remove it
  {
    path:      '/:catchAll(.*)*',
    component: () => import('@/pages/ErrorNotFound.vue'),
  }
]

export default routes
