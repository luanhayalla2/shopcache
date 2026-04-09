module.exports = {
  query: async () => { throw new Error('Mock DB Offline'); }
};
