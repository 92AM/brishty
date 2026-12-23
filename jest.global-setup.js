// Runs once before the test workers start, so they all use the same time zone whatever machine the tests run on.
// Set TEST_TZ to check another one, e.g. TEST_TZ=Asia/Tokyo npm test
module.exports = async () => {
    process.env.TZ = process.env.TEST_TZ || 'Europe/London';
};
