const routes = [
  {
    path:     '/',
    redirect: '/gamer',
  },

  {
    path:      '/gamer',
    component: () => import('@/layouts/GamerLayout.vue'),
    children:  [
      {
        path:      '',
        name:      'GamerPage',
        component: () => import('@/pages/Gamers/GamerPage.vue')
      },
      {
        path:      'choose',
        name:      'GamerChoose',
        component: () => import('@/pages/Gamers/GamerChoose.vue')
      },
      {
        path:      'progress',
        name:      'GamerProgress',
        component: () => import('@/pages/Gamers/GamerProgress.vue')
      },
      {
        path:      'finish',
        name:      'GamerFinish',
        component: () => import('@/pages/Gamers/GamerFinish.vue')
      },
      {
        path:      'prepare',
        name:      'GamerPrepare',
        component: () => import('@/pages/Gamers/GamerPrepare.vue')
      },
      {
        path:      'inactive',
        name:      'GamerInactive',
        component: () => import('@/pages/Gamers/GamerInactive.vue'),
      }
    ],
  },

  {
    path:      '/tv',
    component: () => import('@/layouts/TVLayout.vue'),
    children:  [
      {
        path:      '',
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
