module.exports = {
  get: async () => { throw new Error('Mock Redis Offline'); },
  setex: async () => { throw new Error('Mock Redis Offline'); },
  del: async () => { throw new Error('Mock Redis Offline'); },
  on: (event, cb) => { if (event === 'error') cb(new Error('Mocking offline state')); }
};
