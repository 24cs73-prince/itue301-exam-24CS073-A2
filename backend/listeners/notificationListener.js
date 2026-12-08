const parcelEvents = require('../events/parcelEvents');

// Simulates an SMS with a 2s delay. Wrapped in try/catch so it never crashes the app.
parcelEvents.on('parcel-booked', ({ trackingId, destinationCity, email }) => {
  try {
    console.log(`[NOTIFY] start ${new Date().toISOString()} trackingId=${trackingId} to=${email}`);
    setTimeout(() => {
      try {
        console.log(
          `[NOTIFY] done ${new Date().toISOString()} SMS to ${email}: parcel ${trackingId} booked for ${destinationCity}`
        );
      } catch (err) {
        console.error('[NOTIFY] error', err.message);
      }
    }, 2000);
  } catch (err) {
    console.error('[NOTIFY] error', err.message);
  }
});
