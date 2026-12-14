// Single source of truth for React Query cache keys.
//
// React Query invalidates by prefix: invalidating ['contests'] also invalidates
// ['contests', 'all'] and ['contests', page, size, tag]. Keep keys that must
// stay in sync under the same prefix and always invalidate via these helpers so
// a query and its invalidation can never drift apart.

export const queryKeys = {
  // Users / auth
  user: email => ['user', email],
  // Pass an email to target one user's cached role; pass nothing to get the
  // ['role'] prefix, useful for invalidating the current user's cached role
  // after an admin changes it (prefix invalidation hits ['role', <email>]).
  role: email => (email ? ['role', email] : ['role']),
  users: () => ['users'],
  winRate: email => ['winRate', email],

  // Contests
  contests: {
    // Prefix key: invalidating this refreshes every contests.list (public
    // grids) and contests.all (admin list) — used after approve/delete/add.
    root: ['contests'],
    // Admin "all statuses" management list.
    all: ['contests', 'all'],
    // Public accepted listing, paginated by tag.
    list: (page = 0, size = 10, tag = '') => ['contests', page, size, tag],
    // Filtered public browse; params is the full server query object.
    browse: params => ['contests', 'browse', params],
    details: id => ['contestDetails', id],
    edit: id => ['editContest', id],
    myCreated: email => ['myContest', email],
  },

  // Home sections
  popularContests: () => ['popularContests'],
  topCreators: () => ['topCreators'],
  latestWinner: () => ['latestWinner'],
  leaderBoard: () => ['leaderBoard'],
  homeSearch: value => ['search', value],

  // Payments / entries / submissions
  // 'payments' is the prefix: ['payments', email] is the per-user entry list.
  payments: email => (email ? ['payments', email] : ['payments']),
  submittedTasks: () => ['submittedTask'],
  contestSubmissions: id => ['contestSubmissions', id],
  winningContests: email => ['winningContest', email],
  payouts: status => ['payouts', status || 'all'],
  notifications: (email, scope = 'recent') => ['notifications', email, scope],
}
