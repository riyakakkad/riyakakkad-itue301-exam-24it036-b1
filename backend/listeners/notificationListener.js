const parcelEvents = require('../events/parcelEvents');
parcelEvents.on('parcel-booked', async ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} ${trackingId}`);
    await new Promise((resolve) => setTimeout(resolve, 2000));
    console.log(`[NOTIFY] done ${new Date().toISOString()} SMS for ${email}, to ${destinationCity}`);
  } catch (err) {
    console.error('[NOTIFY] error', err.message);
  }
});
